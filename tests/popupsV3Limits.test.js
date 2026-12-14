import listResponse from './fixtures/popups-v3/list-response.json'
import popupResponse from './fixtures/popups-v3/popup-response.json'
import { createPopupsV3Engine } from '../lib/popupsV3/engine'
import { createMemoryShowStore, createPopupFrequency, popupLocalDay } from '../lib/popupsV3/frequency'
import { parsePopupV3, popupBannerGroup, popupDesignSignature, popupFrameLayout, popupShowLimits, popupSlot } from '../lib/popupsV3/design'
import { createPopupsV3Api } from '../lib/popupsV3/api'
import { POPUP_PRELOAD_TIMEOUT, createPopupPreloader, popupImageUrls } from '../lib/popupsV3/preload'
import { popupTexts } from '../lib/popupsV3/texts'

// Попапы v3, DEV-4957: лимиты показов на устройстве (show_limits), ttl ленты из ответа, группы
// встроенных баннеров (inline) и предзагрузка картинок дизайна. Часы, хранилище, сеть и показ — подменные.

const HOUR = 60 * 60 * 1000
const base = Object.fromEntries(listResponse.payload.popups.map((popup) => [popup.id, popup]))
const tick = (ms = 0) => jest.advanceTimersByTimeAsync(ms)

const IMAGE_DESIGN = {
  rows: [{ id: 'r', columns: [100], cells: [{}], bgImageUrl: 'https://cdn.test/row.png' }],
  elements: [
    { id: 'i', type: 'image', rowId: 'r', partIndex: 0, style: { imageUrl: 'https://cdn.test/a.png' } },
    { id: 't', type: 'text', rowId: 'r', partIndex: 0, style: { message: 'Hi' } },
  ],
}

const inline = (id, extra = {}) => ({
  id,
  layout: 'inline',
  placement: 'slot',
  trigger_type: null,
  frequency: 'every_page',
  banner_group: { code: 'home_top', rotation: 'priority', interval_seconds: 5 },
  priority: 100,
  design: { rows: [{ id: 'r', columns: [100], cells: [{}] }], elements: [{ id: 't', type: 'text', rowId: 'r', partIndex: 0, style: { message: `B${id}` } }] },
  ...extra,
})

function harness({ popups = [], store = createMemoryShowStore(), preloader = null, now = () => Date.now() } = {}) {
  const state = { popups, ttl: 300, testMode: false }
  const events = []
  const open = new Map()
  const api = {
    list: jest.fn(async () => ({ ok: true, ttl: state.ttl, popups: state.popups, excluded: [] })),
    one: jest.fn(async (id) => state.popups.find((popup) => String(popup.id) === String(id)) || (String(id) === '516' ? popupResponse.payload.popup : null)),
    event: jest.fn(async (id, event) => {
      events.push([id, event])
      return true
    }),
  }
  const engine = createPopupsV3Engine({
    owner: 'shop',
    sdk: {},
    api,
    store,
    presenter: {
      canPresent: (popup) => (open.has(`shop:${popup.key}`) || Array.from(open.values()).some((entry) => popupSlot(entry.popup) === popupSlot(popup)) ? { ok: false, reason: 'taken' } : { ok: true }),
      present(entry) {
        open.set(entry.id, entry)
        entry.onShown()
        return true
      },
      dismiss: (id) => open.delete(id),
    },
    identitySid: () => 'SID',
    flag: () => true,
    initialized: () => true,
    fetchPromoCode: async () => null,
    preloader,
    texts: popupTexts('ru'),
    now,
  })
  return { engine, api, events, open, state, store }
}

async function start(h) {
  h.engine.enabled = true
  await tick(0)
}

beforeEach(() => jest.useFakeTimers())
afterEach(() => jest.useRealTimers())

describe('show_limits — parsing', () => {
  test('user_day / user_total: whole numbers above 0, null — no limit; no field — none', () => {
    expect(popupShowLimits({ user_day: 2, user_total: null })).toEqual({ userDay: 2, userTotal: null })
    expect(popupShowLimits({ user_day: '1', user_total: 3.7 })).toEqual({ userDay: 1, userTotal: 3 })
    expect(popupShowLimits({ user_day: null, user_total: 0 })).toBeNull()
    expect(popupShowLimits(undefined)).toBeNull()
    expect(parsePopupV3({ ...base[512], show_limits: { user_day: null, user_total: 1 } }).popup.showLimits).toEqual({ userDay: null, userTotal: 1 })
    expect(parsePopupV3(base[512]).popup.showLimits).toBeNull()
  })
})

describe('show_limits — on the device', () => {
  const popup = (limits, frequency = 'every_page') => parsePopupV3({ ...base[512], frequency, show_limits: limits }).popup

  test('user_total: 1 — after a show never again, without a profile and before a new list', () => {
    let time = new Date(2026, 11, 9, 12).getTime()
    const store = createMemoryShowStore()
    const frequency = createPopupFrequency({ store, testMode: () => false, sid: () => 'S', now: () => time })
    const limited = popup({ user_day: null, user_total: 1 })
    expect(frequency.canShow(limited).ok).toBe(true)
    frequency.record(limited)
    frequency.newPage()
    time += 30 * 24 * HOUR
    expect(frequency.canShow(limited)).toEqual({ ok: false, reason: 'show limit: 1 in total' })
  })

  test('user_day: 1 — again the next local day, not 24 hours later', () => {
    let time = new Date(2026, 11, 9, 23, 30).getTime()
    const frequency = createPopupFrequency({ store: createMemoryShowStore(), testMode: () => false, sid: () => 'S', now: () => time })
    const limited = popup({ user_day: 1, user_total: null })
    frequency.record(limited)
    frequency.newPage()
    expect(frequency.canShow(limited)).toEqual({ ok: false, reason: 'show limit: 1 per day' })
    time = new Date(2026, 11, 10, 0, 5).getTime()
    expect(frequency.canShow(limited).ok).toBe(true)
    expect(frequency.showCount(limited.key)).toEqual({ total: 1, today: 0 })
  })

  test('every show counts, even before the popup had a limit; test mode writes no counters', () => {
    const time = new Date(2026, 11, 9, 10).getTime()
    const store = createMemoryShowStore()
    let test = false
    const frequency = createPopupFrequency({ store, testMode: () => test, sid: () => 'S', now: () => time })
    frequency.record(popup(null))
    frequency.record(popup(null))
    expect(store.dump()['512']).toMatchObject({ total: 2, today: 2, day: popupLocalDay(time), last: time, sid: 'S' })
    frequency.newPage()
    expect(frequency.canShow(popup({ user_day: 3, user_total: 2 })).reason).toBe('show limit: 2 in total')
    test = true
    frequency.record(popup(null))
    expect(store.dump()['512'].total).toBe(2)
  })

  test('the engine skips a popup over its limit; a manual show does not check it', async () => {
    const limited = { ...base[512], frequency: 'every_page', show_limits: { user_day: null, user_total: 1 } }
    const h = harness({ popups: [limited] })
    await start(h)
    expect(h.open.size).toBe(1)
    h.open.get('shop:512').close()
    h.engine.screenOpened('home')
    await tick()
    expect(h.open.size).toBe(0)
    await h.engine.show(512)
    expect(h.open.size).toBe(1)
    expect(h.store.dump()['512'].total).toBe(1) // ручной показ счётчики не пишет
  })
})

describe('ttl of the list', () => {
  test('the server ttl is taken: 60 s with a shared limit, 300 s otherwise', async () => {
    const reply = (ttl) => ({ code: 200, data: { status: 'success', payload: { ttl, popups: [], excluded: [] } } })
    const get = jest.fn()
    const api = createPopupsV3Api({
      host: () => 'app.test',
      identity: async () => ({ shopId: 's', did: 'd', sid: 'x' }),
      testMode: () => false,
      debug: () => false,
      log: () => {},
      http: { get, post: jest.fn() },
    })
    get.mockResolvedValueOnce(reply(60))
    expect((await api.list()).ttl).toBe(60)
    get.mockResolvedValueOnce(reply(null))
    expect((await api.list()).ttl).toBe(300)
  })

  test('the engine asks again once the 60 s of the list are over, not before', async () => {
    let now = 0
    const h = harness({ now: () => now })
    h.state.ttl = 60
    await start(h)
    expect(h.api.list).toHaveBeenCalledTimes(1)
    h.engine.onAppState('background')
    now = 59 * 1000
    h.engine.onAppState('active')
    await tick()
    expect(h.api.list).toHaveBeenCalledTimes(1)
    h.engine.onAppState('background')
    now = 61 * 1000
    h.engine.onAppState('active')
    await tick()
    expect(h.api.list).toHaveBeenCalledTimes(2)
  })
})

describe('banner groups — parsing and frame', () => {
  test('inline: banner_group, priority, no trigger and no screens; without a group it is skipped', () => {
    const parsed = parsePopupV3(inline(1, { trigger_type: 'app_start', target_screens: ['home'] })).popup
    expect(parsed).toMatchObject({ layout: 'inline', placement: 'slot', trigger: 'manual', targetScreens: [], priority: 100 })
    expect(parsed.bannerGroup).toEqual({ code: 'home_top', rotation: 'priority', intervalSeconds: 5 })
    expect(parsePopupV3(inline(2, { banner_group: null }))).toEqual({ id: 2, reason: 'inline without banner_group' })
    expect(popupBannerGroup({ code: ' g ', rotation: 'spin', interval_seconds: 0 })).toEqual({ code: 'g', rotation: 'priority', intervalSeconds: 1 })
    expect(parsePopupV3(base[512]).popup).toMatchObject({ bannerGroup: null, priority: 0 })
  })

  test('the default frame: the width of the container, radius 12, padding 16, no overlay, height by content', () => {
    const frame = popupFrameLayout({}, { layout: 'inline', screenWidth: 343, screenHeight: 800 })
    expect(frame).toMatchObject({ width: 343, height: null, maxHeight: null, borderRadius: 12, padding: 16, overlayColor: null, blocksBackground: false })
    expect(popupFrameLayout({ borderRadius: 4, padding: 8 }, { layout: 'inline', screenWidth: 343, screenHeight: 800 })).toMatchObject({ borderRadius: 4, padding: 8 })
  })
})

describe('banner groups — the engine', () => {
  const group = (code, rotation = 'priority') => ({ code, rotation, interval_seconds: 3 })

  test('banners of the group by priority; other groups, other layouts and exhausted limits are out', async () => {
    const h = harness({
      popups: [
        inline(1, { priority: 10 }),
        inline(2, { priority: 900 }),
        inline(3, { banner_group: group('other') }),
        inline(4, { priority: 500, show_limits: { user_day: null, user_total: 1 } }),
        { ...base[512], trigger_type: 'manual' },
      ],
    })
    h.store.write('4', { last: 1, total: 1, day: 'x', today: 0 })
    await start(h)
    expect(h.engine.bannerGroup('home_top').banners.map((popup) => popup.id)).toEqual([2, 1])
    expect(h.engine.bannerGroup('nothing')).toEqual({ rotation: 'priority', intervalSeconds: 5, banners: [] })
    // Баннеры не показываются как попапы: ни триггера, ни слота.
    expect(h.open.size).toBe(0)
    expect(await h.engine.show(1)).toBe(false)
  })

  test('priority: the top one; with equal priority — the next one on every render of the group', async () => {
    const h = harness({ popups: [inline(1), inline(2), inline(3, { priority: 5 })] })
    await start(h)
    const { banners } = h.engine.bannerGroup('home_top')
    expect([0, 1, 2].map(() => h.engine.priorityBanner('home_top', banners).id)).toEqual([1, 2, 1])
  })

  test('carousel settings come from the group; a shown banner of this render stays (keep)', async () => {
    const h = harness({ popups: [inline(1, { frequency: 'once_session', banner_group: group('c', 'carousel') }), inline(2, { banner_group: group('c', 'carousel') })] })
    await start(h)
    const first = h.engine.bannerGroup('c')
    expect(first).toMatchObject({ rotation: 'carousel', intervalSeconds: 3 })
    const prepared = await h.engine.prepareBanner(first.banners[0])
    const hide = jest.fn()
    const entry = h.engine.bannerEntry(first.banners[0], prepared.model, prepared.runtime, hide)
    entry.onShown()
    entry.onShown()
    await tick()
    expect(h.events).toEqual([[1, 'show']])
    expect(h.store.dump()['1']).toMatchObject({ total: 1, sid: 'SID' })
    // once_session: в новой отрисовке его уже нет, в этой — остаётся.
    expect(h.engine.bannerGroup('c').banners.map((popup) => popup.id)).toEqual([2])
    expect(h.engine.bannerGroup('c', { keep: new Set(['1']) }).banners.map((popup) => popup.id)).toEqual([1, 2])
    entry.event('click')
    entry.openLink('https://shop.test/a')
    entry.close()
    entry.close()
    await tick()
    expect(h.events).toEqual([
      [1, 'show'],
      [1, 'click'],
      [1, 'close'],
    ])
    expect(hide).toHaveBeenCalledTimes(1)
  })

  test('a banner closed before it was seen (its countdown ended on a page of the carousel nobody looked at) hides without close', async () => {
    const h = harness({ popups: [inline(1, { banner_group: group('c', 'carousel') })] })
    await start(h)
    const [popup] = h.engine.bannerGroup('c').banners
    const prepared = await h.engine.prepareBanner(popup)
    const hide = jest.fn()
    const entry = h.engine.bannerEntry(popup, prepared.model, prepared.runtime, hide)
    entry.close()
    await tick()
    expect(h.events).toEqual([])
    expect(hide).toHaveBeenCalledTimes(1)
    expect(h.store.dump()['1']).toBeUndefined()
  })

  test('a popup the new list sends unchanged stays the same object; a changed one is new', async () => {
    const h = harness({ popups: [inline(1), inline(2)] })
    await start(h)
    const [one, two] = h.engine.bannerGroup('home_top').banners
    // Новая лента — те же данные новыми объектами (как после разбора ответа).
    h.state.popups = [JSON.parse(JSON.stringify(inline(1))), inline(2, { priority: 300 })]
    h.engine.testMode = true
    await tick()
    const next = h.engine.bannerGroup('home_top').banners
    expect(next.find((popup) => popup.id === 1)).toBe(one)
    expect(next.find((popup) => popup.id === 2)).not.toBe(two)
    expect(popupDesignSignature(next.find((popup) => popup.id === 2))).toBe(popupDesignSignature(two))
    expect(popupDesignSignature(one)).not.toBe(popupDesignSignature(two))
  })

  test('a new list notifies the groups', async () => {
    const h = harness({ popups: [inline(1)] })
    const listener = jest.fn()
    h.engine.subscribeBanners(listener)
    await start(h)
    expect(listener).toHaveBeenCalledTimes(1)
  })
})

describe('image preload', () => {
  test('image URLs of the design: elements, slides, row and frame backgrounds; http(s), no variables', () => {
    expect(
      popupImageUrls({
        frameStyle: { bgImageUrl: 'https://cdn.test/frame.png' },
        rows: [{ bgImageUrl: 'https://cdn.test/row.png' }, { bgImageUrl: 'data:image/png;base64,x' }],
        elements: [
          { type: 'image', style: { imageUrl: 'https://cdn.test/a.png' } },
          { type: 'image', style: { imageUrl: 'https://cdn.test/a.png' } },
          { type: 'image', style: { imageUrl: 'https://cdn.test/{{city}}.png' } },
          { type: 'image', style: { imageUrl: 'https://cdn.test/hidden.png', showImage: false } },
          { type: 'slide', style: { slides: [{ imageUrl: 'https://cdn.test/s1.png' }, { imageUrl: 'https://cdn.test/s2.png' }] } },
        ],
      }),
    ).toEqual(['https://cdn.test/frame.png', 'https://cdn.test/row.png', 'https://cdn.test/a.png', 'https://cdn.test/s1.png', 'https://cdn.test/s2.png'])
  })

  test('a show waits for its images at most 3 s; an error does not block it', async () => {
    const pending = []
    const loader = {
      prefetch: jest.fn((url) =>
        url.includes('broken') ? Promise.reject(new Error('404')) : new Promise((resolve) => pending.push(resolve)),
      ),
    }
    const preloader = createPopupPreloader(loader)
    const done = jest.fn()
    preloader.wait(['https://cdn.test/a.png']).then(done)
    await tick(POPUP_PRELOAD_TIMEOUT - 1)
    expect(done).not.toHaveBeenCalled()
    await tick(1)
    expect(done).toHaveBeenCalled()
    const fast = jest.fn()
    preloader.wait(['https://cdn.test/broken.png']).then(fast)
    await tick(0)
    expect(fast).toHaveBeenCalled()
  })

  test('ahead of time: after the interactions and one at a time', async () => {
    const pending = []
    const idle = []
    const loader = { prefetch: jest.fn(() => new Promise((resolve) => pending.push(resolve))), idle: (callback) => idle.push(callback) }
    const preloader = createPopupPreloader(loader)
    preloader.warm(['https://cdn.test/1.png', 'https://cdn.test/2.png'])
    await tick()
    expect(loader.prefetch).not.toHaveBeenCalled()
    idle.forEach((callback) => callback())
    await tick()
    expect(loader.prefetch.mock.calls).toEqual([['https://cdn.test/1.png']])
    pending[0]()
    await tick()
    expect(loader.prefetch.mock.calls).toEqual([['https://cdn.test/1.png'], ['https://cdn.test/2.png']])
  })

  test('the engine warms the images of popups that may show and the show waits for them (≤ 3 s)', async () => {
    const preloader = { warm: jest.fn(), wait: jest.fn(() => new Promise((resolve) => setTimeout(resolve, 1000))) }
    const h = harness({ popups: [{ ...base[512], design: IMAGE_DESIGN }], preloader })
    await start(h)
    expect(preloader.warm).toHaveBeenCalledWith(['https://cdn.test/row.png', 'https://cdn.test/a.png'])
    expect(h.open.size).toBe(0)
    await tick(1000)
    expect(h.open.size).toBe(1)
    expect(preloader.wait).toHaveBeenCalledWith(['https://cdn.test/row.png', 'https://cdn.test/a.png'])
  })
})
