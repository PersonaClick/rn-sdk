import { hasText } from './storySupport'
import { storyCountdown } from './storyViewerState'

/**
 * Поведение плеера сторис v3 из темы блока (DEV-4951, `stories-player` JS SDK): видео на медленной сети
 * (`slow_network_video`) и порядок просмотренных кампаний (`viewed_order`). Направление свайпа закрытия
 * (`close_swipe`) — в `storyGestureOutcome`. Без React — её гоняют тесты.
 */

/** Данные видео не приходят столько — видео заменяется постером, и следующие тоже, мс. */
export const STORY_VIDEO_WAIT_MS = 3000

/** Данные идут, но видео не начало играть за столько — постером заменяется только этот слайд, мс. */
export const STORY_VIDEO_MAX_WAIT_MS = 10000

/** Видео-слайд можно показать постером: тема разрешает (`poster`) и постер (`preview`) задан. */
export function canUseStoryPoster(slide, slowNetworkVideo) {
  return slowNetworkVideo === 'poster' && !!slide && slide.type === 'video' && hasText(slide.preview)
}

/** Ключ слайда кампании для постеров: `{story}:{slide}`. */
export const storySlideKey = (story, slide) => `${story && story.id}:${slide && slide.id}`

/**
 * Видео-слайд постером: картинка `preview`, время по `duration` слайда, кнопки звука нет. Id, элементы
 * и прочее — как у слайда.
 */
export const storyPosterSlide = (slide) => ({ ...slide, type: 'image', background: slide.preview, poster: true })

/**
 * Сторис, в которых видео-слайды, для которых `usePoster(story, slide)`, заменены постерами
 * (`storyPosterSlide`). Сторис и слайды без замен остаются теми же объектами.
 */
export function storiesWithPosters(stories, usePoster) {
  if (!Array.isArray(stories)) return []
  return stories.map((story) => {
    const slides = story && Array.isArray(story.slides) ? story.slides : null
    if (!slides) return story
    let changed = false
    const next = slides.map((slide) => {
      if (!slide || slide.type !== 'video' || !usePoster(story, slide)) return slide
      changed = true
      return storyPosterSlide(slide)
    })
    return changed ? { ...story, slides: next } : story
  })
}

/**
 * Наблюдение за стартом видео-слайда (`watchVideoStart` JS SDK). Данные видео (`data()` — первые
 * байты или прогресс загрузки) не приходят `STORY_VIDEO_WAIT_MS` — `onGiveUp(true)`: сеть не тянет;
 * данные идут, но видео не началось за `STORY_VIDEO_MAX_WAIT_MS` — `onGiveUp(false)`: тяжёлый ролик.
 * Видео началось — `stop()`. Срабатывает один раз. `pause()` / `resume()` — сроки стоят (приложение в
 * фоне) и идут с остатка.
 *
 * @param {(noData: boolean) => void} onGiveUp
 * @param {{ now?: () => number, setTimeout?: Function, clearTimeout?: Function }} [timers]
 */
export function createStoryVideoWatch(onGiveUp, timers = {}) {
  let done = false
  let paused = false
  let dataCountdown = null
  let maxCountdown = null
  const giveUp = (noData) => () => {
    if (done) return
    stop()
    onGiveUp(noData)
  }
  const arm = (countdown) => {
    if (!paused) countdown.resume()
    return countdown
  }
  function stop() {
    done = true
    if (dataCountdown) dataCountdown.cancel()
    if (maxCountdown) maxCountdown.cancel()
  }
  return {
    start() {
      if (done || maxCountdown) return
      dataCountdown = arm(storyCountdown(STORY_VIDEO_WAIT_MS, giveUp(true), timers))
      maxCountdown = arm(storyCountdown(STORY_VIDEO_MAX_WAIT_MS, giveUp(false), timers))
    },
    /** Пришли данные видео: срок «нет данных» — заново. */
    data() {
      if (done || !dataCountdown) return
      dataCountdown.cancel()
      dataCountdown = arm(storyCountdown(STORY_VIDEO_WAIT_MS, giveUp(true), timers))
    },
    stop,
    pause() {
      paused = true
      if (dataCountdown) dataCountdown.pause()
      if (maxCountdown) maxCountdown.pause()
    },
    resume() {
      paused = false
      if (done) return
      if (dataCountdown) dataCountdown.resume()
      if (maxCountdown) maxCountdown.resume()
    },
  }
}

/** Id просмотренных кампаний (`isViewed`). */
export const viewedStoryIds = (stories, isViewed) =>
  (Array.isArray(stories) ? stories : []).filter((story) => isViewed(story)).map((story) => String(story.id))

/**
 * Порядок ленты при `viewed_order: end` (`orderViewed` JS SDK): закреплённые (`pinned`) первыми в своём
 * порядке, затем непросмотренные, затем просмотренные; просмотренные после прошлой перестановки (их нет
 * в `viewedBefore`) — в самом конце. Внутри групп порядок сохраняется. `keep` — тот же массив.
 *
 * @param {object[]} stories
 * @param {'keep'|'end'} viewedOrder
 * @param {(story: object) => boolean} isViewed
 * @param {string[]|null} [viewedBefore] id просмотренных при прошлой перестановке; нет — все просмотренные «старые»
 */
export function orderViewedStories(stories, viewedOrder, isViewed, viewedBefore = null) {
  if (viewedOrder !== 'end' || !Array.isArray(stories)) return stories
  const before = viewedBefore ? new Set(viewedBefore.map(String)) : null
  const rank = (story) => {
    if (story.pinned) return 0
    if (!isViewed(story)) return 1
    return !before || before.has(String(story.id)) ? 2 : 3
  }
  const ordered = stories
    .map((story, index) => ({ story, index, rank: rank(story) }))
    .sort((a, b) => a.rank - b.rank || a.index - b.index)
    .map((item) => item.story)
  return ordered.every((story, index) => story === stories[index]) ? stories : ordered
}
