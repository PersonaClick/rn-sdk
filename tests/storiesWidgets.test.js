import axios from 'axios'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { loadStoryPollAnswers, resetStoryPollAnswers, STORY_POLL_ANSWER_TTL_MS } from '../components/design-system/storyPollSupport'
import {
  STORY_WIDGET_GOTO_DELAY_MS,
  STORY_WIDGET_GOTO_RESULTS_DELAY_MS,
  createStoryWidgetController,
  parseStoryWidget,
  storySkippedSlides,
  storyWidgetEventParams,
  storyWidgetGotoDelay,
  storyWidgetGotoSlide,
  storyWidgetPreviousAnswer,
  storyWidgetStorageKey,
  storyWidgetStorageKeys,
} from '../components/design-system/storyWidgetSupport'
import { registerStoryWidgetRenderer, storyWidgetRendererFor } from '../components/design-system/StoryWidget'
import { STORY_VIEWER_CLOSED, storyJumps, storyViewerReducer } from '../components/design-system/storyViewerState'
import {
  createStoriesWidgetsApi,
  storiesV3EventsSettled,
  storiesV3WidgetAnswerBody,
  storiesV3WidgetAnswersUrl,
  storiesV3WidgetPayload,
} from '../components/widgets/storiesApiV3'

jest.mock('axios', () => jest.fn())

// Интерактивные виджеты слайда сторис v3 (DEV-4962, `stories-widget` JS SDK; контракт widgets.md):
// элемент `widget`, реестр видов, контроллер ответа (409, пауза, кеш в элементе), переход по
// `goto_slide_id` в плеере (пропущенные слайды, «назад»), API ответа и событие `widget_answer`. Карточка
// и плеер целиком — app/__tests__/storiesWidgets.test.tsx.

const VOTE = {
  type: 'widget',
  widget_type: 'vote',
  uniqid: 'w1a2b3c4d5e6',
  frame: { x: 4, y: 40, w: 92 },
  question: 'Coffee or tea?',
  allow_reanswer: false,
  show_results: true,
  options: [
    { id: 'a', label: 'Coffee', goto_slide_id: 102 },
    { id: 'b', label: 'Tea' },
  ],
  range: { min: 1, max: 5, step: 1 },
  labels: { reanswer: 'Again' },
  settings: {},
  answer: null,
  results: null,
}
const vote = (extra = {}) => parseStoryWidget({ ...VOTE, ...extra })

describe('element', () => {
  test('the model of the feed element', () => {
    const widget = vote()
    expect(widget).toMatchObject({
      type: 'vote',
      id: 'w1a2b3c4d5e6',
      question: 'Coffee or tea?',
      allowReanswer: false,
      showResults: true,
      options: [
        { id: 'a', label: 'Coffee', gotoSlideId: 102 },
        { id: 'b', label: 'Tea', gotoSlideId: null },
      ],
      range: { min: 1, max: 5, step: 1 },
      labels: { reanswer: 'Again' },
      settings: {},
      answer: null,
      results: null,
    })
    expect(widget.element.uniqid).toBe('w1a2b3c4d5e6')
    expect(Object.keys(widget)).not.toContain('element')
  })

  test('the previous answer and the shares', () => {
    const widget = vote({ answer: { option_ids: ['b'], value: null, text: null, score: 0 }, results: { total: 4, options: [{ id: 'a', count: 1, percent: 25 }, { id: 'b', count: 3, percent: 75 }] } })
    expect(widget.answer).toEqual({ option_ids: ['b'], value: null, text: null, score: 0 })
    expect(widget.results).toEqual({ total: 4, options: [{ id: 'a', count: 1, percent: 25 }, { id: 'b', count: 3, percent: 75 }] })
  })

  test('not a widget, without a type or uniqid — nothing', () => {
    expect(parseStoryWidget({ ...VOTE, type: 'poll' })).toBeNull()
    expect(parseStoryWidget({ ...VOTE, widget_type: '' })).toBeNull()
    expect(parseStoryWidget({ ...VOTE, uniqid: undefined })).toBeNull()
    expect(parseStoryWidget(null)).toBeNull()
  })
})

describe('registry of renderers', () => {
  test('vote is known; an unknown type or a vote without two options is not drawn', () => {
    expect(storyWidgetRendererFor(vote())).toBeTruthy()
    expect(storyWidgetRendererFor(vote({ widget_type: 'quiz' }))).toBeNull()
    expect(storyWidgetRendererFor(vote({ options: [{ id: 'a', label: 'One' }] }))).toBeNull()
    expect(storyWidgetRendererFor(null)).toBeNull()
  })

  test('a type is added by registration', () => {
    const renderer = { form: () => [], answered: () => [] }
    registerStoryWidgetRenderer('slider_test', renderer)
    expect(storyWidgetRendererFor(vote({ widget_type: 'slider_test' }))).toBe(renderer)
  })
})

describe('controller', () => {
  const setup = (widget, send) => {
    const states = []
    const holds = []
    const answers = []
    const controller = createStoryWidgetController({
      widget,
      send,
      onChange: (state) => states.push(state),
      onHold: (on) => holds.push(on),
      onAnswer: (payload, params) => answers.push([payload, params]),
    })
    return { controller, states, holds, answers }
  }

  test('the answer: highlighted at once, the slide stands while it is sent, the shares after it', async () => {
    const payload = { answer: { option_ids: ['a'], score: 1 }, score: 1, results: { total: 2, options: [{ id: 'a', count: 1, percent: 50 }, { id: 'b', count: 1, percent: 50 }] } }
    const send = jest.fn(async () => payload)
    const { controller, states, holds, answers } = setup(vote(), send)
    expect(controller.state()).toMatchObject({ mode: 'form', selected: [], canReanswer: false })
    const done = controller.choose('a')
    expect(send).toHaveBeenCalledWith({ option_ids: ['a'] })
    expect(states[0]).toMatchObject({ sending: true, selected: ['a'] })
    expect(holds).toEqual([true])
    await expect(done).resolves.toBe(true)
    expect(holds).toEqual([true, false])
    expect(controller.state()).toMatchObject({ mode: 'answered', selected: ['a'], results: payload.results })
    expect(answers).toEqual([[payload, { option_ids: ['a'] }]])
  })

  test('the answer is kept in the feed element until the feed is reloaded', async () => {
    const element = { ...VOTE }
    const widget = parseStoryWidget(element)
    const { controller } = setup(widget, async () => ({ answer: { option_ids: ['b'] }, results: { total: 1, options: [] } }))
    await controller.choose('b')
    expect(element.answer).toEqual({ option_ids: ['b'] })
    expect(element.results).toEqual({ total: 1, options: [] })
    // Слайд, показанный снова, разбирает тот же элемент — виджет уже отвечен.
    expect(createStoryWidgetController({ widget: parseStoryWidget(element), send: jest.fn() }).state()).toMatchObject({ mode: 'answered', selected: ['b'] })
  })

  test('without answer in the reply — the sent one', async () => {
    const { controller } = setup(vote(), async () => ({}))
    await controller.choose('b')
    expect(controller.state()).toMatchObject({ mode: 'answered', selected: ['b'], results: null })
  })

  test('409 with the previous answer: it is shown, no event', async () => {
    const previous = { answer: { option_ids: ['b'] }, results: { total: 3, options: [{ id: 'a', percent: 33 }, { id: 'b', percent: 67 }] } }
    const { controller, answers } = setup(vote(), async () => {
      throw Object.assign(new Error('already answered'), { code: 409, payload: previous })
    })
    await expect(controller.choose('a')).resolves.toBe(true)
    expect(controller.state()).toMatchObject({ mode: 'answered', selected: ['b'], error: false })
    expect(answers).toEqual([[previous, null]])
  })

  test('other errors (and 409 of a stopped block): the error, the choice back, can answer again', async () => {
    let fail = true
    const send = jest.fn(async () => {
      if (fail) throw Object.assign(new Error('stopped'), { code: 409, payload: null })
      return { answer: { option_ids: ['a'] } }
    })
    const { controller, answers, holds } = setup(vote(), send)
    await expect(controller.choose('a')).resolves.toBe(false)
    expect(controller.state()).toMatchObject({ mode: 'form', error: true, selected: [] })
    expect(holds).toEqual([true, false])
    expect(answers).toEqual([])
    fail = false
    await expect(controller.choose('a')).resolves.toBe(true)
    expect(controller.state()).toMatchObject({ mode: 'answered', error: false })
  })

  test('no second answer while one is sent', async () => {
    let resolve
    const send = jest.fn(() => new Promise((done) => (resolve = done)))
    const { controller } = setup(vote(), send)
    controller.choose('a')
    await expect(controller.choose('b')).resolves.toBe(false)
    expect(send).toHaveBeenCalledTimes(1)
    resolve({})
  })

  test('answer again only with allow_reanswer: the form with the previous answer highlighted', async () => {
    const answered = { answer: { option_ids: ['b'] } }
    const locked = setup(vote(answered), jest.fn()).controller
    expect(locked.state()).toMatchObject({ mode: 'answered', canReanswer: false })
    locked.reanswer()
    expect(locked.state().mode).toBe('answered')

    const send = jest.fn(async () => ({ answer: { option_ids: ['a'] } }))
    const { controller } = setup(vote({ ...answered, allow_reanswer: true }), send)
    expect(controller.state()).toMatchObject({ mode: 'answered', canReanswer: true, selected: ['b'] })
    controller.reanswer()
    expect(controller.state()).toMatchObject({ mode: 'form', selected: ['b'] })
    await controller.choose('a')
    expect(controller.state()).toMatchObject({ mode: 'answered', selected: ['a'] })
  })

  test('shares only with show_results', async () => {
    const { controller } = setup(vote({ show_results: false }), async () => ({ answer: { option_ids: ['a'] }, results: { total: 1, options: [] } }))
    await controller.choose('a')
    expect(controller.state().results).toBeNull()
  })

  test('the finger on the card holds the slide', () => {
    const { controller, holds } = setup(vote(), jest.fn())
    controller.press(true)
    controller.press(false)
    expect(holds).toEqual([true, false])
  })

  test('texts: English defaults < host < labels', () => {
    const { controller } = setup(vote(), jest.fn())
    expect(controller.texts).toEqual({ reanswer: 'Again', error: 'Failed to send the answer. Please try again', submit: 'Send' })
    const host = createStoryWidgetController({ widget: vote({ labels: {} }), send: jest.fn(), texts: { error: 'Oops' } })
    expect(host.texts).toMatchObject({ reanswer: 'Answer again', error: 'Oops' })
  })
})

describe('transition', () => {
  test('goto_slide_id of the server, else of the first chosen option', () => {
    const widget = vote()
    expect(storyWidgetGotoSlide(widget, { goto_slide_id: 105, answer: { option_ids: ['a'] } })).toBe(105)
    expect(storyWidgetGotoSlide(widget, { answer: { option_ids: ['a'] } })).toBe(102)
    expect(storyWidgetGotoSlide(widget, { answer: { option_ids: ['b'] } })).toBeNull()
    expect(storyWidgetGotoSlide(widget, {})).toBeNull()
  })

  test('0.4 s, with the shares shown — 1.5 s', () => {
    expect(STORY_WIDGET_GOTO_DELAY_MS).toBe(400)
    expect(STORY_WIDGET_GOTO_RESULTS_DELAY_MS).toBe(1500)
    expect(storyWidgetGotoDelay(vote(), { results: { total: 1, options: [] } })).toBe(1500)
    expect(storyWidgetGotoDelay(vote(), {})).toBe(400)
    expect(storyWidgetGotoDelay(vote({ show_results: false }), { results: { total: 1, options: [] } })).toBe(400)
  })

  test('slides jumped over', () => {
    expect([...storySkippedSlides([{ from: 0, to: 3 }, { from: 4, to: 6 }])]).toEqual([1, 2, 5])
    expect([...storySkippedSlides([{ from: 3, to: 1 }])]).toEqual([])
    expect([...storySkippedSlides(undefined)]).toEqual([])
  })

  test('409 previous answer only with the answer in payload', () => {
    expect(storyWidgetPreviousAnswer({ code: 409, payload: { answer: { option_ids: ['a'] } } })).toEqual({ answer: { option_ids: ['a'] } })
    expect(storyWidgetPreviousAnswer({ code: 409, payload: {} })).toBeNull()
    expect(storyWidgetPreviousAnswer({ code: 400, payload: { answer: {} } })).toBeNull()
    expect(storyWidgetPreviousAnswer(null)).toBeNull()
  })

  test('the widget_answer event fields', () => {
    expect(storyWidgetEventParams(vote(), { answer: { option_ids: ['a'], value: null, text: null }, score: 1 }, { option_ids: ['a'] })).toEqual({
      widget_type: 'vote',
      widget_id: 'w1a2b3c4d5e6',
      option_ids: ['a'],
      value: null,
      text: null,
      score: 1,
    })
    expect(storyWidgetEventParams(vote(), {}, { option_ids: ['b'] })).toMatchObject({ option_ids: ['b'], score: undefined })
  })
})

describe('player: goToSlide', () => {
  const slides = (ids) => ids.map((id) => ({ id, type: 'image', background: 'https://cdn/x.png', duration: 5, elements: [] }))
  const stories = [
    { id: 1, slides: slides([100, 101, 102, 103]) },
    { id: 2, slides: slides([200]) },
  ]
  const act = (state, action) => storyViewerReducer(state, { ...action, stories, v3: true, canPlayVideo: true })
  const open = () => act(STORY_VIEWER_CLOSED, { type: 'open', index: 0 })

  test('the slide opens by its id; the slides jumped over are skipped in the progress', () => {
    const shown = open()
    const jumped = act(shown, { type: 'goto', slideId: 103 })
    expect(jumped).toMatchObject({ story: 0, slide: 3, entry: shown.entry + 1 })
    expect(storyJumps(jumped, stories[0])).toEqual([{ from: 0, to: 3 }])
    expect([...storySkippedSlides(storyJumps(jumped, stories[0]))]).toEqual([1, 2])
  })

  test('unknown slide or the shown one — nothing', () => {
    const shown = open()
    expect(act(shown, { type: 'goto', slideId: 999 })).toBe(shown)
    expect(act(shown, { type: 'goto', slideId: '100' })).toBe(shown)
  })

  test('"back" returns to the slide of the widget, then as usual', () => {
    const jumped = act(act(open(), { type: 'next' }), { type: 'goto', slideId: '103' })
    expect(jumped.slide).toBe(3)
    const back = act(jumped, { type: 'previous' })
    expect(back.slide).toBe(1)
    expect(storyJumps(back, stories[0])).toEqual([])
    expect(act(back, { type: 'previous' }).slide).toBe(0)
  })

  test('jumps outlive the closed player and are forgotten when the campaign is watched to the end', () => {
    const jumped = act(open(), { type: 'goto', slideId: 102 })
    const reopened = act(act(jumped, { type: 'close' }), { type: 'open', index: 0, slide: 2 })
    expect(storyJumps(reopened, stories[0])).toEqual([{ from: 0, to: 2 }])
    const done = act(act(reopened, { type: 'next' }), { type: 'next' })
    expect(done.story).toBe(1)
    expect(storyJumps(done, stories[0])).toEqual([])
  })

  test('a swipe to the next campaign keeps the jumps', () => {
    const jumped = act(open(), { type: 'goto', slideId: 102 })
    const swiped = act(jumped, { type: 'swipe', direction: 'next' })
    expect(swiped.story).toBe(1)
    expect(storyJumps(swiped, stories[0])).toEqual([{ from: 0, to: 2 }])
  })
})

describe('saved answers (as the polls and the JS SDK)', () => {
  const STORAGE = { shopId: 'shop', did: 'device-1' }
  const KEY = '@PersonaClick_shop_stories_widget_device-1_5_w1a2b3c4d5e6'
  const record = (extra = {}) => JSON.stringify({ answer: { option_ids: ['b'] }, results: { total: 2, options: [{ id: 'b', count: 2, percent: 100 }] }, saved_at: Date.now(), ...extra })
  const mount = (widget, extra = {}) => {
    const states = []
    const controller = createStoryWidgetController({ widget, send: jest.fn(async () => ({})), storyId: 5, storage: STORAGE, onChange: (state) => states.push(state), ...extra })
    return { controller, states, state: () => controller.state() }
  }
  const tick = () => new Promise((resolve) => setTimeout(resolve, 0))

  beforeEach(async () => {
    resetStoryPollAnswers()
    await AsyncStorage.clearAll()
  })

  test('the key: the shop as the other stores of the SDK, the device, the story and the uniqid; without a device — none', () => {
    expect(storyWidgetStorageKey(STORAGE, 5, 'w1a2b3c4d5e6')).toBe(KEY)
    expect(storyWidgetStorageKey({ shopId: 'shop', did: '' }, 5, 'w1')).toBeNull()
    expect(storyWidgetStorageKey({ shopId: '', did: 'device-1' }, 5, 'w1')).toBeNull()
    expect(storyWidgetStorageKey(null, 5, 'w1')).toBeNull()
  })

  test('the accepted answer and the previous one of 409 go to the device', async () => {
    const { controller } = mount(vote(), { send: async () => ({ answer: { option_ids: ['a'] }, results: null }) })
    await controller.choose('a')
    const saved = JSON.parse(await AsyncStorage.getItem(KEY))
    expect({ answer: saved.answer, results: saved.results }).toEqual({ answer: { option_ids: ['a'] }, results: null })
    expect(typeof saved.saved_at).toBe('number')

    resetStoryPollAnswers()
    await AsyncStorage.clearAll()
    const previous = { answer: { option_ids: ['b'] }, results: null }
    const conflict = mount(vote(), {
      send: async () => {
        throw Object.assign(new Error('already'), { code: 409, payload: previous })
      },
    })
    await conflict.controller.choose('a')
    expect(JSON.parse(await AsyncStorage.getItem(KEY)).answer).toEqual({ option_ids: ['b'] })
  })

  test('read with the feed: the saved answer is shown answered; the feed answer wins; another story or device — the form', async () => {
    await AsyncStorage.setItem(KEY, record())
    await loadStoryPollAnswers(storyWidgetStorageKeys(STORAGE, [{ id: 5, slides: [{ id: 101, elements: [VOTE] }] }]))
    expect(mount(vote()).state()).toMatchObject({ mode: 'answered', selected: ['b'], results: { total: 2 } })
    expect(mount(vote({ answer: { option_ids: ['a'] } })).state()).toMatchObject({ mode: 'answered', selected: ['a'] })
    expect(mount(vote(), { storyId: 6 }).state().mode).toBe('form')
    expect(mount(vote(), { storage: { shopId: 'shop', did: 'device-2' } }).state().mode).toBe('form')
    expect(mount(vote(), { storage: null }).state().mode).toBe('form')
    // Виджет с ответом ленты не читается с устройства.
    expect(storyWidgetStorageKeys(STORAGE, [{ id: 5, slides: [{ id: 101, elements: [{ ...VOTE, answer: { option_ids: ['a'] } }] }] }])).toEqual([])
  })

  test('a saved answer none of whose options is in the widget any more is not shown', async () => {
    await AsyncStorage.setItem(KEY, record({ answer: { option_ids: ['gone'] } }))
    await loadStoryPollAnswers([KEY])
    expect(mount(vote()).state().mode).toBe('form')
  })

  test('a card shown before the read shows the saved answer once it is read, unless it was answered', async () => {
    await AsyncStorage.setItem(KEY, record())
    const late = mount(vote())
    expect(late.state().mode).toBe('form')
    await tick()
    expect(late.state()).toMatchObject({ mode: 'answered', selected: ['b'] })

    resetStoryPollAnswers()
    let release
    const answering = mount(vote(), { send: () => new Promise((resolve) => (release = resolve)) })
    answering.controller.choose('a')
    await tick()
    release({ answer: { option_ids: ['a'] } })
    await tick()
    expect(answering.state()).toMatchObject({ mode: 'answered', selected: ['a'] })
  })

  test('an expired record is not shown and is removed', async () => {
    await AsyncStorage.setItem(KEY, record({ saved_at: Date.now() - STORY_POLL_ANSWER_TTL_MS - 1000 }))
    await loadStoryPollAnswers([KEY])
    expect(mount(vote()).state().mode).toBe('form')
    expect(await AsyncStorage.getItem(KEY)).toBeNull()
  })
})

describe('API', () => {
  const sdk = { shop_id: 'shop', push: (callback) => callback(), getDeviceId: () => 'did1', userSeance: 'sid1', segments: { getAbGroup: () => 'B' } }
  beforeEach(() => axios.mockReset())

  test('POST …/widget_answers with the identity, story, slide, widget and the answer', async () => {
    axios.mockResolvedValue({ status: 200, data: { status: 'success', payload: { answer: { option_ids: ['a'] }, score: 1, goto_slide_id: 102 } } })
    const api = createStoriesWidgetsApi(sdk, 'block 1', 'api.test')
    const payload = await api.answerWidget(5, 10, 'w1', { option_ids: ['a'] })
    expect(payload).toEqual({ answer: { option_ids: ['a'] }, score: 1, goto_slide_id: 102 })
    const request = axios.mock.calls[0][0]
    expect(request).toMatchObject({ method: 'POST', url: 'https://api.test/api/v3/storefront/stories/block%201/widget_answers', withCredentials: false })
    expect(request.data).toEqual({
      shop_id: 'shop',
      did: 'did1',
      sid: 'sid1',
      segment: 'B',
      stream: 'react-native',
      story_id: '5',
      slide_id: '10',
      widget_id: 'w1',
      option_ids: ['a'],
    })
    expect(storiesV3WidgetAnswersUrl('h', 'c')).toBe('https://h/api/v3/storefront/stories/c/widget_answers')
  })

  test('409 carries the previous answer; other errors and broken replies — errors', async () => {
    axios.mockResolvedValue({ status: 409, data: { status: 'error', message: 'already answered', payload: { answer: { option_ids: ['b'] } } } })
    const api = createStoriesWidgetsApi(sdk, 'block', 'api.test')
    const failure = await api.answerWidget(5, 10, 'w1', { option_ids: ['a'] }).catch((error) => error)
    expect(failure).toMatchObject({ code: 409, payload: { answer: { option_ids: ['b'] } }, message: 'already answered' })
    expect(storyWidgetPreviousAnswer(failure)).toEqual({ answer: { option_ids: ['b'] } })

    expect(() => storiesV3WidgetPayload({ code: 409, data: { status: 'error', message: 'stopped' } })).toThrow('stopped')
    expect(() => storiesV3WidgetPayload({ code: 200, data: 'not json' })).toThrow()
    expect(() => storiesV3WidgetPayload({ code: 200, data: { status: 'fail', payload: {} } })).toThrow()
    axios.mockRejectedValue(new Error('timeout'))
    await expect(api.answerWidget(5, 10, 'w1', { option_ids: ['a'] })).rejects.toMatchObject({ code: -1 })
  })

  test('the feed loaded right after the answer waits for it', async () => {
    let reply
    axios.mockImplementation(() => new Promise((resolve) => (reply = resolve)))
    const sent = createStoriesWidgetsApi(sdk, 'block', 'api.test').answerWidget(5, 10, 'w1', { option_ids: ['a'] })
    let settled = false
    storiesV3EventsSettled('block', 'api.test').then(() => (settled = true))
    for (let i = 0; i < 10 && !reply; i += 1) await Promise.resolve()
    expect(settled).toBe(false)
    reply({ status: 200, data: { status: 'success', payload: {} } })
    await sent
    await new Promise((resolve) => setImmediate(resolve))
    expect(settled).toBe(true)
  })

  test('the body: empty fields are not sent', () => {
    expect(storiesV3WidgetAnswerBody({ shop_id: 's' }, 1, '1_0', 'w', { option_ids: ['a'], value: null, text: undefined })).toEqual({
      shop_id: 's',
      story_id: '1',
      slide_id: '1_0',
      widget_id: 'w',
      option_ids: ['a'],
    })
  })
})
