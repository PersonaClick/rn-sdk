import {
  ANY_SDK_EVENT_SOURCE,
  SdkEvents,
  emitPopupEvent,
  emitSdkEvent,
  emitStoriesEvent,
  resetSdkEventListeners,
  sdkEventPayload,
  storiesEventType,
} from '../lib/sdkEvents'
import { withStoryPollAnswerEvents } from '../components/widgets/storiesPollsApi'
import { storyClickParams } from '../components/widgets/Stories'

// Слушатель событий SDK для внешней аналитики (DEV-4950): формат и имена — как `sdk-events.ts` JS SDK.

afterEach(() => resetSdkEventListeners())

describe('SDK events — format', () => {
  test('the public types of the internal stories events; the rest keep their names', () => {
    expect(storiesEventType('preview_click')).toBe('campaign_open')
    expect(storiesEventType('view')).toBe('slide_view')
    expect(storiesEventType('view_time')).toBe('slide_time')
    expect(storiesEventType('complete')).toBe('campaign_complete')
    ;['close', 'click', 'like', 'dislike', 'unlike', 'favorite', 'unfavorite', 'share', 'shared_open', 'widget_answer'].forEach(
      (event) => expect(storiesEventType(event)).toBe(event),
    )
  })

  test('empty params are dropped; block_id a string, empty ids null', () => {
    expect(
      sdkEventPayload({ source: 'stories', type: 'click', block_id: 'abc', campaign_id: 5, slide_id: '39_0', params: { url: 'u', product_id: '', x: null, y: undefined, n: 0, b: false } }),
    ).toEqual({ source: 'stories', type: 'click', block_id: 'abc', campaign_id: 5, slide_id: '39_0', params: { url: 'u', n: 0, b: false } })
    expect(sdkEventPayload({ source: 'popup', type: 'show', campaign_id: 7 })).toEqual({
      source: 'popup',
      type: 'show',
      block_id: null,
      campaign_id: 7,
      slide_id: null,
      params: {},
    })
    expect(sdkEventPayload({ source: 'stories', type: 'x', block_id: 12, campaign_id: '', slide_id: null }).block_id).toBe('12')
  })

  test('the event, its params and arrays are frozen copies: the SDK state does not change', () => {
    const ids = [1, 2]
    const received = []
    SdkEvents.on('stories', (event) => received.push(event))
    emitStoriesEvent('c', 'widget_answer', 1, 2, { option_ids: ids })
    const [event] = received
    expect(Object.isFrozen(event)).toBe(true)
    expect(Object.isFrozen(event.params)).toBe(true)
    expect(Object.isFrozen(event.params.option_ids)).toBe(true)
    expect(event.params.option_ids).not.toBe(ids)
    expect(() => {
      'use strict'
      event.params.option_ids.push(3)
    }).toThrow()
    expect(ids).toEqual([1, 2])
  })
})

describe('SDK events — subscription', () => {
  test('a listener gets the events of its source only; * gets all', () => {
    const stories = jest.fn()
    const popups = jest.fn()
    const all = jest.fn()
    SdkEvents.on('stories', stories)
    SdkEvents.on('popup', popups)
    SdkEvents.on(ANY_SDK_EVENT_SOURCE, all)
    emitStoriesEvent('c', 'view', 1, 10)
    emitPopupEvent(5, 'show')
    expect(stories.mock.calls.map(([e]) => e.type)).toEqual(['slide_view'])
    expect(popups.mock.calls.map(([e]) => e.type)).toEqual(['show'])
    expect(all.mock.calls.map(([e]) => e.source)).toEqual(['stories', 'popup'])
  })

  test('the same listener on the same source gets an event once; on another source — again', () => {
    const listener = jest.fn()
    SdkEvents.on('stories', listener)
    SdkEvents.on('stories', listener)
    emitStoriesEvent('c', 'view', 1, 10)
    expect(listener).toHaveBeenCalledTimes(1)
    SdkEvents.on('*', listener)
    emitStoriesEvent('c', 'view', 1, 10)
    expect(listener).toHaveBeenCalledTimes(3)
  })

  test('a subscription is its own: unsubscribing one leaves another subscriber with the same callback', () => {
    const listener = jest.fn()
    const offFirst = SdkEvents.on('stories', listener)
    const offSecond = SdkEvents.on('stories', listener)
    offFirst()
    emitStoriesEvent('c', 'view', 1, 10)
    expect(listener).toHaveBeenCalledTimes(1)
    offFirst()
    emitStoriesEvent('c', 'view', 1, 10)
    expect(listener).toHaveBeenCalledTimes(2)
    offSecond()
    emitStoriesEvent('c', 'view', 1, 10)
    expect(listener).toHaveBeenCalledTimes(2)
    SdkEvents.on('stories', listener)
    SdkEvents.on('stories', listener)
    SdkEvents.off('stories', listener)
    emitStoriesEvent('c', 'view', 1, 10)
    expect(listener).toHaveBeenCalledTimes(2)
  })

  test('unsubscribe: the returned function, off(source, callback), off(source) for all of it', () => {
    const a = jest.fn()
    const b = jest.fn()
    const off = SdkEvents.on('stories', a)
    SdkEvents.on('stories', b)
    off()
    emitStoriesEvent('c', 'view', 1, 10)
    expect(a).not.toHaveBeenCalled()
    expect(b).toHaveBeenCalledTimes(1)
    SdkEvents.on('stories', a)
    SdkEvents.off('stories', a)
    emitStoriesEvent('c', 'view', 1, 10)
    expect(a).not.toHaveBeenCalled()
    SdkEvents.on('stories', a)
    SdkEvents.off('stories')
    emitStoriesEvent('c', 'view', 1, 10)
    expect(a).not.toHaveBeenCalled()
    expect(b).toHaveBeenCalledTimes(2)
  })

  test('a throwing listener does not break the SDK nor the other listeners', () => {
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {})
    try {
      const after = jest.fn()
      SdkEvents.on('stories', () => {
        throw new Error('client bug')
      })
      SdkEvents.on('stories', after)
      expect(() => emitStoriesEvent('c', 'view', 1, 10)).not.toThrow()
      expect(after).toHaveBeenCalledTimes(1)
      expect(warn).toHaveBeenCalled()
    } finally {
      warn.mockRestore()
    }
  })

  test('a listener may unsubscribe while the event is handed out', () => {
    const second = jest.fn()
    const off = SdkEvents.on('stories', () => off())
    SdkEvents.on('stories', second)
    emitStoriesEvent('c', 'view', 1, 10)
    emitStoriesEvent('c', 'view', 1, 11)
    expect(second).toHaveBeenCalledTimes(2)
  })

  test('bad arguments are ignored; no listeners — nothing happens', () => {
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {})
    try {
      expect(typeof SdkEvents.on('stories', null)).toBe('function')
      expect(() => emitSdkEvent(null)).not.toThrow()
      expect(() => emitStoriesEvent('c', 'view', 1, 10)).not.toThrow()
    } finally {
      warn.mockRestore()
    }
  })

  test('the root of the package exports SdkEvents', () => {
    const root = require('../index.js')
    expect(root.SdkEvents).toBe(SdkEvents)
    expect(root.SDK_EVENT_SOURCES).toEqual(['stories', 'popup', 'game'])
  })
})

describe('SDK events — popups', () => {
  test('campaign_id is a number for a numeric id; channel only when given', () => {
    const received = []
    SdkEvents.on('popup', (event) => received.push(event))
    emitPopupEvent('512', 'subscribe', 'email')
    emitPopupEvent(512, 'close')
    emitPopupEvent('abc', 'show')
    expect(received).toEqual([
      { source: 'popup', type: 'subscribe', block_id: null, campaign_id: 512, slide_id: null, params: { channel: 'email' } },
      { source: 'popup', type: 'close', block_id: null, campaign_id: 512, slide_id: null, params: {} },
      { source: 'popup', type: 'show', block_id: null, campaign_id: 'abc', slide_id: null, params: {} },
    ])
  })
})

describe('SDK events — stories polls (widget_answer)', () => {
  const transport = () => ({
    answerMiniPoll: jest.fn(async () => ({ answer: { option_ids: [3] }, results: null })),
    review: jest.fn(async () => ({ answer: null, results: null })),
  })

  test('mini poll and scales: the answer accepted by the server, with the source of the body', async () => {
    const answers = []
    const base = transport()
    const api = withStoryPollAnswerEvents(base, (answer, body) => answers.push([answer, body.source_id, body.source_item_id]))
    const source = { source_type: 'stories', source_id: '5', source_item_id: '10' }
    await expect(api.answerMiniPoll('poll1', { option_ids: [3], ...source })).resolves.toEqual({ answer: { option_ids: [3] }, results: null })
    await api.review('nps', { channel: 'stories', category: 'cat', rate: 9, ...source })
    await api.review('csat', { channel: 'stories', campaign: 'camp', rate: 4, comment: 'ok', ...source })
    expect(base.answerMiniPoll).toHaveBeenCalledWith('poll1', { option_ids: [3], ...source })
    expect(answers).toEqual([
      [{ widget_type: 'mini_poll', widget_code: 'poll1', option_ids: [3], text: undefined }, '5', '10'],
      [{ widget_type: 'nps', widget_code: 'cat', rate: 9, comment: undefined }, '5', '10'],
      [{ widget_type: 'csat', widget_code: 'camp', rate: 4, comment: 'ok' }, '5', '10'],
    ])
  })

  test('a failed answer is not passed; a throwing callback does not lose the answer', async () => {
    const onAnswer = jest.fn(() => {
      throw new Error('bug')
    })
    const base = transport()
    base.answerMiniPoll.mockRejectedValueOnce(new Error('offline'))
    const api = withStoryPollAnswerEvents(base, onAnswer)
    await expect(api.answerMiniPoll('p', { text: 'hi' })).rejects.toThrow('offline')
    expect(onAnswer).not.toHaveBeenCalled()
    await expect(api.answerMiniPoll('p', { text: 'hi' })).resolves.toMatchObject({ answer: { option_ids: [3] } })
    expect(onAnswer).toHaveBeenCalledTimes(1)
  })
})

describe('SDK events — stories click params', () => {
  test('the url of the transition and the product id', () => {
    expect(storyClickParams({ kind: 'link', url: 'https://shop.test/a' })).toEqual({ url: 'https://shop.test/a' })
    expect(storyClickParams({ kind: 'product', product: { id: 42, url: 'https://shop.test/42' } })).toEqual({
      url: 'https://shop.test/42',
      product_id: 42,
    })
    expect(storyClickParams(null)).toEqual({})
  })
})
