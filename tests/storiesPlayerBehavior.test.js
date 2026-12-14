import {
  STORY_VIDEO_MAX_WAIT_MS,
  STORY_VIDEO_WAIT_MS,
  canUseStoryPoster,
  createStoryVideoWatch,
  orderViewedStories,
  storiesWithPosters,
  storyPosterSlide,
  viewedStoryIds,
} from '../components/design-system/storyPlayerBehavior'
import {
  STORY_PAUSE,
  STORY_V3_CLOSE_DISTANCE,
  STORY_VIEWER_CLOSED,
  storyGestureOutcome,
  storyViewerReducer,
} from '../components/design-system/storyViewerState'

// Поведение плеера из темы блока (DEV-4951, `stories-player` JS SDK): свайп закрытия, постер видео на
// медленной сети (наблюдение за стартом на фейковых часах, 2G по NetInfo), порядок просмотренных.
// Плеер и виджет целиком — app/__tests__/storiesPlayerBehavior.test.tsx.

const mockNetInfo = { listener: null, addEventListener: jest.fn() }
jest.mock(
  '@react-native-community/netinfo',
  () => ({
    __esModule: true,
    default: {
      fetch: async () => ({ isConnected: true }),
      addEventListener: (listener) => {
        mockNetInfo.addEventListener(listener)
        mockNetInfo.listener = listener
        return () => {
          mockNetInfo.listener = null
        }
      },
    },
  }),
  { virtual: true },
)

describe('close_swipe', () => {
  const swipe = (dy, closeSwipe, dx = 0) => storyGestureOutcome({ dx, dy, x: 100, width: 300, v3: true, closeSwipe })
  const far = STORY_V3_CLOSE_DISTANCE + 1

  test('any (and unknown values) — both directions; down — only down; up — only up', () => {
    expect(swipe(far, 'any')).toEqual({ type: 'close' })
    expect(swipe(-far, 'any')).toEqual({ type: 'close', up: true })
    expect(swipe(far, undefined)).toEqual({ type: 'close' })
    expect(swipe(far, 'down')).toEqual({ type: 'close' })
    expect(swipe(-far, 'down')).toBeNull()
    expect(swipe(-far, 'up')).toEqual({ type: 'close', up: true })
    expect(swipe(far, 'up')).toBeNull()
  })

  test('only a vertical swipe longer than the threshold', () => {
    expect(swipe(STORY_V3_CLOSE_DISTANCE, 'any')).toBeNull()
    expect(swipe(far, 'any', far + 10)).toMatchObject({ type: 'swipe' })
  })

  test('the old feed is not affected by the setting', () => {
    expect(storyGestureOutcome({ dx: 0, dy: 130, x: 1, width: 300, closeSwipe: 'up' })).toEqual({ type: 'close' })
  })
})

describe('slow_network_video — posters', () => {
  const video = { id: 10, type: 'video', background: 'https://v/1.mp4', preview: 'https://v/1.jpg', duration: 7, elements: [] }

  test('a poster only for a video slide with preview and the poster setting', () => {
    expect(canUseStoryPoster(video, 'poster')).toBe(true)
    expect(canUseStoryPoster(video, 'video')).toBe(false)
    expect(canUseStoryPoster(video, undefined)).toBe(false)
    expect(canUseStoryPoster({ ...video, preview: '' }, 'poster')).toBe(false)
    expect(canUseStoryPoster({ ...video, type: 'image' }, 'poster')).toBe(false)
  })

  test('the poster slide: picture of preview, same id and duration', () => {
    expect(storyPosterSlide(video)).toMatchObject({ id: 10, type: 'image', background: 'https://v/1.jpg', duration: 7, poster: true })
  })

  test('stories with posters keep the objects that do not change', () => {
    const image = { id: 11, type: 'image', background: 'x' }
    const stories = [{ id: 1, slides: [video, image] }, { id: 2, slides: [image] }]
    const result = storiesWithPosters(stories, (story, slide) => story.id === 1 && slide.id === 10)
    expect(result[0]).not.toBe(stories[0])
    expect(result[0].slides[0].type).toBe('image')
    expect(result[0].slides[1]).toBe(image)
    expect(result[1]).toBe(stories[1])
  })

  test('reload: the same slide, media and the clock again, time by duration, no new view', () => {
    const stories = [{ id: 1, slides: [video] }]
    const opened = storyViewerReducer(STORY_VIEWER_CLOSED, { type: 'open', index: 0, stories, v3: true, canPlayVideo: true })
    const posterStories = storiesWithPosters(stories, () => true)
    const reloaded = storyViewerReducer(opened, { type: 'reload', stories: posterStories, v3: true, canPlayVideo: true })
    expect(reloaded).toMatchObject({ entry: opened.entry, epoch: opened.epoch + 1, load: opened.load + 1, clock: 'timer', durationMs: 7000 })
    expect(reloaded.media).toBe('loading')
    expect(reloaded.pauses).toContain(STORY_PAUSE.LOADING)
  })
})

describe('watchVideoStart', () => {
  beforeEach(() => jest.useFakeTimers())
  afterEach(() => jest.useRealTimers())

  const watch = () => {
    const given = []
    const w = createStoryVideoWatch((noData) => given.push(noData))
    w.start()
    return { w, given }
  }

  test('no data for 3 s — give up with noData', () => {
    const { given } = watch()
    jest.advanceTimersByTime(STORY_VIDEO_WAIT_MS - 1)
    expect(given).toEqual([])
    jest.advanceTimersByTime(1)
    expect(given).toEqual([true])
    jest.advanceTimersByTime(STORY_VIDEO_MAX_WAIT_MS)
    expect(given).toEqual([true])
  })

  test('data keeps coming but no start in 10 s — give up without noData', () => {
    const { w, given } = watch()
    for (let t = 0; t < 9; t += 1) {
      jest.advanceTimersByTime(1000)
      w.data()
    }
    expect(given).toEqual([])
    jest.advanceTimersByTime(1000)
    expect(given).toEqual([false])
  })

  test('the video started — watching stops', () => {
    const { w, given } = watch()
    jest.advanceTimersByTime(2000)
    w.stop()
    jest.advanceTimersByTime(STORY_VIDEO_MAX_WAIT_MS)
    expect(given).toEqual([])
  })

  test('in the background the time stands and goes on from what is left', () => {
    const { w, given } = watch()
    jest.advanceTimersByTime(2000)
    w.pause()
    jest.advanceTimersByTime(60000)
    expect(given).toEqual([])
    w.resume()
    jest.advanceTimersByTime(999)
    expect(given).toEqual([])
    jest.advanceTimersByTime(1)
    expect(given).toEqual([true])
  })
})

describe('slow network known in advance — NetInfo', () => {
  const network = require('../lib/network')
  afterEach(() => network.resetSlowNetworkWatch())

  test('2G only; 3G, 4G, wifi and unknown are not slow', () => {
    expect(network.isSlowNetworkState({ type: 'cellular', details: { cellularGeneration: '2g' } })).toBe(true)
    expect(network.isSlowNetworkState({ type: 'cellular', details: { cellularGeneration: '3g' } })).toBe(false)
    expect(network.isSlowNetworkState({ type: 'cellular', details: { cellularGeneration: null } })).toBe(false)
    expect(network.isSlowNetworkState({ type: 'wifi', details: {} })).toBe(false)
    expect(network.isSlowNetworkState(null)).toBe(false)
  })

  test('one subscription for the process; listeners get the changes, the last state is kept', () => {
    const changes = []
    const stop = network.watchSlowNetwork((slow) => changes.push(slow))
    network.watchSlowNetwork(() => {})
    expect(mockNetInfo.addEventListener).toHaveBeenCalledTimes(1)
    mockNetInfo.listener({ type: 'cellular', details: { cellularGeneration: '2g' } })
    expect(network.slowNetworkKnown()).toBe(true)
    mockNetInfo.listener({ type: 'cellular', details: { cellularGeneration: '2g' } })
    mockNetInfo.listener({ type: 'wifi', details: {} })
    expect(changes).toEqual([true, false])
    stop()
    mockNetInfo.listener({ type: 'cellular', details: { cellularGeneration: '2g' } })
    expect(changes).toEqual([true, false])
  })
})

describe('viewed_order', () => {
  const stories = [
    { id: 1, viewed: true },
    { id: 2, viewed: false },
    { id: 3, pinned: true, viewed: true },
    { id: 4, viewed: true },
    { id: 5, viewed: false },
  ]
  const viewed = (story) => story.viewed === true
  const ids = (list) => list.map((story) => story.id)

  test('end: pinned first, then not viewed, then viewed; stable inside the groups', () => {
    expect(ids(orderViewedStories(stories, 'end', viewed))).toEqual([3, 2, 5, 1, 4])
  })

  test('keep: the same array', () => {
    expect(orderViewedStories(stories, 'keep', viewed)).toBe(stories)
  })

  test('the ones viewed after the last ordering go to the very end', () => {
    const first = orderViewedStories(stories, 'end', viewed)
    const before = viewedStoryIds(first, viewed)
    expect(before).toEqual(['3', '1', '4'])
    const now = (story) => story.viewed === true || story.id === 2
    expect(ids(orderViewedStories(first, 'end', now, before))).toEqual([3, 5, 1, 4, 2])
  })

  test('nothing to move — the same array', () => {
    const ordered = [{ id: 1 }, { id: 2, viewed: true }]
    expect(orderViewedStories(ordered, 'end', viewed)).toBe(ordered)
  })
})
