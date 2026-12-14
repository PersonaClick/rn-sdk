import axios from 'axios'
import { VIEW_TIME_MAX_MS, createStoryViewTimer } from '../components/design-system/storyViewTime'
import { storyClockPercent } from '../components/design-system/StoryViewer'
import { storyActionSlide } from '../components/widgets/Stories'
import {
  nextStoryReaction,
  storiesV3EventBody,
  storiesV3Settings,
  storyFavoriteEvent,
  storyReactionEvent,
  storyReactionOf,
  trackStoriesV3,
  unwrapStoriesV3,
} from '../components/widgets/storiesApiV3'

// События плеера сторис v3 (DEV-4921): view_time на фейковых часах, тело события, реакции и избранное
// в модели кампании, настройки темы ленты. Порядок событий виджета и просмотра — app/__tests__.

jest.mock('axios', () => jest.fn())

describe('view_time — the timer (ViewTimer of the JS SDK)', () => {
  const setup = () => {
    let time = 1000
    const sent = []
    const timer = createStoryViewTimer((timing, duration, progress) => sent.push([timing.slide.id, duration, progress]), () => time)
    return { timer, sent, advance: (ms) => (time += ms) }
  }
  const timing = (id, progress = () => 50) => ({ story: { id: 1 }, slide: { id }, progress })

  test('the next slide sends the previous one: ms on screen and the percent shown', () => {
    const { timer, sent, advance } = setup()
    timer.start(timing(10, () => 100))
    advance(5000)
    timer.start(timing(11, () => 42.6))
    advance(1234.4)
    timer.finish()
    expect(sent).toEqual([
      [10, 5000, 100],
      [11, 1234, 43],
    ])
    expect(timer.active).toBe(false)
  })

  test('limits: duration 0–3 600 000, progress 0–100, a broken progress is 0', () => {
    const { timer, sent, advance } = setup()
    timer.start(timing(1, () => 140))
    advance(VIEW_TIME_MAX_MS * 2)
    timer.start(timing(2, () => -5))
    timer.start(timing(3, () => {
      throw new Error('x')
    }))
    timer.start(timing(4, () => NaN))
    timer.stop()
    expect(sent).toEqual([
      [1, VIEW_TIME_MAX_MS, 100],
      [2, 0, 0],
      [3, 0, 0],
      [4, 0, 0],
    ])
  })

  test('background: sent at once, timed again from the return; stop forgets the slide', () => {
    const { timer, sent, advance } = setup()
    timer.start(timing(10))
    advance(700)
    timer.suspend()
    expect(sent).toEqual([[10, 700, 50]])
    advance(60000)
    timer.suspend()
    timer.resume()
    advance(300)
    timer.stop()
    expect(sent).toEqual([
      [10, 700, 50],
      [10, 300, 50],
    ])
    timer.resume()
    advance(100)
    timer.finish()
    expect(sent).toHaveLength(2)
  })

  test('a throwing sender does not break the timer', () => {
    const timer = createStoryViewTimer(() => {
      throw new Error('send')
    }, () => 0)
    timer.start(timing(1))
    expect(() => timer.start(timing(2))).not.toThrow()
    expect(timer.active).toBe(true)
  })

  test('the percent of the slide by the viewer clock: the current epoch or the one just changed', () => {
    expect(storyClockPercent({ epoch: 3, fraction: 0.25, previous: null }, 3)).toBe(25)
    expect(storyClockPercent({ epoch: 4, fraction: 0, previous: { epoch: 3, fraction: 1 } }, 3)).toBe(100)
    expect(storyClockPercent({ epoch: 5, fraction: 0.5, previous: { epoch: 4, fraction: 1 } }, 3)).toBe(0)
    expect(storyClockPercent(null, 1)).toBe(0)
  })
})

describe('events of API v3 — body', () => {
  const identity = { shop_id: 's', did: 'd', sid: '', segment: '', stream: 'react-native' }

  test('view_time carries duration and progress, integers in range; other events do not', () => {
    expect(storiesV3EventBody(identity, 'view_time', 5, 10, { duration: 1500.6, progress: 33.3 })).toEqual({
      ...identity,
      event: 'view_time',
      story_id: 5,
      slide_id: '10',
      duration: 1501,
      progress: 33,
    })
    expect(storiesV3EventBody(identity, 'view_time', 5, 10, { duration: 9e9, progress: 300 })).toMatchObject({ duration: 3600000, progress: 100 })
    expect(storiesV3EventBody(identity, 'view_time', 5, 10)).toMatchObject({ duration: 0, progress: 0 })
    expect(storiesV3EventBody(identity, 'close', '5', '39_0', { duration: 1 })).toEqual({ ...identity, event: 'close', story_id: 5, slide_id: '39_0' })
  })

  test('the new events go to POST …/events with the identity', async () => {
    axios.mockReset()
    axios.mockResolvedValue({ status: 200, data: { status: 'success' } })
    const sdk = { shop_id: 'shop', getDeviceId: async () => 'did1' }
    for (const event of ['preview_click', 'complete', 'close', 'like', 'dislike', 'unlike', 'favorite', 'unfavorite']) {
      await trackStoriesV3(sdk, 'c', event, 40, 37, 'h')
    }
    await trackStoriesV3(sdk, 'c', 'view_time', 40, 37, 'h', { duration: 2000, progress: 100 })
    const bodies = axios.mock.calls.map(([config]) => config.data)
    expect(bodies.map((body) => body.event)).toEqual(['preview_click', 'complete', 'close', 'like', 'dislike', 'unlike', 'favorite', 'unfavorite', 'view_time'])
    expect(axios.mock.calls[0][0].url).toBe('https://h/api/v3/storefront/stories/c/events')
    expect(bodies[8]).toMatchObject({ shop_id: 'shop', did: 'did1', story_id: 40, slide_id: '37', duration: 2000, progress: 100 })
  })
})

describe('reactions and favorites — the campaign model', () => {
  test('the feed: reaction like | dislike | null, favorite a bool; other values are dropped', () => {
    const feed = unwrapStoriesV3({
      status: 'success',
      payload: {
        stories: [
          { id: 1, reaction: 'like', favorite: true, slides: [] },
          { id: 2, reaction: 'dislike', favorite: false, slides: [] },
          { id: 3, reaction: 'love', favorite: 'yes', slides: [] },
          { id: 4, slides: [] },
        ],
      },
    })
    expect(feed.stories.map((story) => [story.reaction, story.favorite])).toEqual([
      ['like', true],
      ['dislike', false],
      [null, false],
      [null, false],
    ])
  })

  test('a tap: the pressed button again removes it, the other one switches; the events', () => {
    expect(nextStoryReaction(null, 'like')).toBe('like')
    expect(nextStoryReaction('like', 'like')).toBeNull()
    expect(nextStoryReaction('like', 'dislike')).toBe('dislike')
    expect(storyReactionOf('nope')).toBeNull()
    expect(storyReactionEvent('like')).toBe('like')
    expect(storyReactionEvent('dislike')).toBe('dislike')
    expect(storyReactionEvent(null)).toBe('unlike')
    expect(storyFavoriteEvent(true)).toBe('favorite')
    expect(storyFavoriteEvent(false)).toBe('unfavorite')
  })

  test('the slide of the event: on screen, else where the campaign opens', () => {
    const story = { id: 7, start_position: 1, slides: [{ id: 1 }, { id: 2 }, { id: 3 }] }
    expect(storyActionSlide(story, { story: { id: '7' }, slide: { id: 3 } }, {})).toEqual({ id: 3 })
    expect(storyActionSlide(story, { story: { id: 8 }, slide: { id: 9 } }, { 7: 2 })).toEqual({ id: 3 })
    expect(storyActionSlide(story, null, {})).toEqual({ id: 2 })
    expect(storyActionSlide({ id: 7, start_position: 9, slides: [{ id: 1 }] }, null, null)).toEqual({ id: 1 })
    expect(storyActionSlide({ id: 7, slides: [] }, null, null)).toBeNull()
  })
})

describe('settings of the feed (reactions.md, player_behavior.md)', () => {
  test('defaults without the keys: buttons hidden, any, poster, keep', () => {
    const defaults = {
      likeButton: false,
      dislikeButton: false,
      saveButton: false,
      actionColor: null,
      actionActiveColor: null,
      closeSwipe: 'any',
      slowNetworkVideo: 'poster',
      viewedOrder: 'keep',
    }
    expect(storiesV3Settings(null)).toEqual(defaults)
    expect(storiesV3Settings({})).toEqual(defaults)
    expect(storiesV3Settings({ close_swipe: 'left', slow_network_video: 1, viewed_order: 'random', like_button: true })).toEqual(defaults)
  })

  test('the values of the theme', () => {
    expect(
      storiesV3Settings({
        like_button: 'visible',
        dislike_button: 'hidden',
        save_button: 'visible',
        action_color: ' #ffffff ',
        action_active_color: '#fd7c50',
        close_swipe: 'up',
        slow_network_video: 'video',
        viewed_order: 'end',
      }),
    ).toEqual({
      likeButton: true,
      dislikeButton: false,
      saveButton: true,
      actionColor: '#ffffff',
      actionActiveColor: '#fd7c50',
      closeSwipe: 'up',
      slowNetworkVideo: 'video',
      viewedOrder: 'end',
    })
  })
})
