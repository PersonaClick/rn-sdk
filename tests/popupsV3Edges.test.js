import { createPopupsV3Engine } from '../lib/popupsV3/engine'
import { createMemoryShowStore } from '../lib/popupsV3/frequency'
import { normalizePopupDesign, parsePopupV3, popupAutoHideSeconds, popupFrameLayout, popupFrameOverlay, popupSlot } from '../lib/popupsV3/design'
import {
  createPopupAutoHide,
  popupGestureAxis,
  popupModelText,
  popupScrollAtEdge,
  popupSwipeCloses,
  popupSwipeDirection,
  popupSwipeShift,
} from '../lib/popupsV3/edges'
import { canPresentPopupV3, dismissPopupV3, popupsV3Entries, presentPopupV3, resetPopupsV3Presenter } from '../lib/popupsV3/presenter'
import { popupTexts } from '../lib/popupsV3/texts'

// Попапы v3, боттомшит и тост (DEV-4952): разбор макетов, рамка по умолчанию и из frameStyle,
// затемнение, автоскрытие (фейковые часы), пороги свайпа и слоты показа с настоящим presenter.

jest.mock('../components/Popup/overlayLayers', () => ({
  registerOverlayLayer: () => {},
  hasOverlayHost: () => true,
  OverlayLayers: () => null,
}))

const design = (frameStyle = {}) => ({
  frameStyle,
  rows: [{ id: 'r', columns: [100], cells: [{}] }],
  elements: [{ id: 't', type: 'text', rowId: 'r', partIndex: 0, style: { message: 'Привет' } }],
})
const raw = (id, layout, extra = {}) => ({
  id,
  layout,
  placement: layout === 'toast' ? 'top' : 'center',
  trigger_type: 'manual',
  frequency: 'every_page',
  target_screens: [],
  design: design(),
  ...extra,
})
const screen = { screenWidth: 390, screenHeight: 800 }

describe('Popups v3 — bottom sheet and toast: parsing and slots', () => {
  test('bottom_sheet is always at the bottom, toast at top or bottom (bottom by default)', () => {
    expect(parsePopupV3(raw(1, 'bottom_sheet', { placement: 'top' })).popup).toMatchObject({ layout: 'bottom_sheet', placement: 'bottom' })
    expect(parsePopupV3(raw(2, 'toast', { placement: 'top' })).popup.placement).toBe('top')
    expect(parsePopupV3(raw(3, 'toast', { placement: 'bottom' })).popup.placement).toBe('bottom')
    expect(parsePopupV3(raw(4, 'toast', { placement: 'center' })).popup.placement).toBe('bottom')
    // Неизвестный макет по-прежнему пропускается.
    expect(parsePopupV3(raw(5, 'bar')).reason).toMatch(/unknown layout bar/)
  })

  test('the sheet takes the modal slot, the toast its own', () => {
    expect(popupSlot(parsePopupV3(raw(1, 'bottom_sheet')).popup)).toBe('modal')
    expect(popupSlot(parsePopupV3(raw(2, 'toast')).popup)).toBe('toast')
  })

  test('swipe direction: sheet down, toast to its edge, others none', () => {
    expect(popupSwipeDirection({ layout: 'bottom_sheet', placement: 'bottom' })).toBe('down')
    expect(popupSwipeDirection({ layout: 'toast', placement: 'top' })).toBe('up')
    expect(popupSwipeDirection({ layout: 'toast', placement: 'bottom' })).toBe('down')
    expect(popupSwipeDirection({ layout: 'modal', placement: 'center' })).toBeNull()
  })
})

describe('Popups v3 — bottom sheet and toast: the frame', () => {
  test('sheet defaults: 100% not wider than 640, radius 16 on top corners, no border, offset 0, overlay and lock', () => {
    const narrow = popupFrameLayout({}, { layout: 'bottom_sheet', ...screen })
    expect(narrow).toMatchObject({ width: 390, borderRadius: 16, borderWidth: 0, offsetY: 0, topCornersOnly: true, blocksBackground: true, overlayColor: '#00000080' })
    expect(narrow.maxHeight).toBe(720)
    expect(popupFrameLayout({}, { layout: 'bottom_sheet', screenWidth: 1000, screenHeight: 800 }).width).toBe(640)
    // Область меньше 90% экрана (клавиатура) — по области минус отступ.
    expect(popupFrameLayout({ offsetY: 10 }, { layout: 'bottom_sheet', ...screen, areaHeight: 500 }).maxHeight).toBe(490)
  })

  test('sheet: the explicit overlay and lock win over the defaults', () => {
    const free = popupFrameLayout({ overlayEnabled: false, lockBackgroundScroll: false }, { layout: 'bottom_sheet', ...screen })
    expect(free).toMatchObject({ overlayColor: null, blocksBackground: false })
    const locked = popupFrameLayout({ overlayEnabled: false, lockBackgroundScroll: true }, { layout: 'bottom_sheet', ...screen })
    expect(locked).toMatchObject({ overlayColor: null, blocksBackground: true })
    expect(popupFrameOverlay({ overlayColor: '#ff0000', overlayOpacity: 0.2 }, 'bottom_sheet')).toEqual({ overlayEnabled: true, blocksBackground: true })
    expect(popupFrameLayout({ overlayColor: '#ff0000', overlayOpacity: 0.2 }, { layout: 'bottom_sheet', ...screen }).overlayColor).toBe('#ff000033')
  })

  test('toast defaults: 360 px, radius 12, padding 16, offset 20, no overlay, not wider than the screen − 32', () => {
    const toast = popupFrameLayout({}, { layout: 'toast', ...screen })
    expect(toast).toMatchObject({ width: 358, borderRadius: 12, padding: 16, offsetY: 20, overlayColor: null, blocksBackground: false, topCornersOnly: false })
    expect(toast.maxHeight).toBe(800 - 20 - 16)
    expect(popupFrameLayout({}, { layout: 'toast', screenWidth: 800, screenHeight: 800 }).width).toBe(360)
    // Свой maxWidth — без запаса 32.
    expect(popupFrameLayout({ width: 100, widthMode: '%', maxWidth: 500, maxWidthMode: 'px' }, { layout: 'toast', ...screen }).width).toBe(390)
    expect(popupFrameLayout({ overlayEnabled: true }, { layout: 'toast', ...screen })).toMatchObject({ blocksBackground: true, overlayColor: '#00000080' })
    expect(popupFrameLayout({ lockBackgroundScroll: true }, { layout: 'toast', ...screen })).toMatchObject({ blocksBackground: true, overlayColor: null })
  })

  test('frameStyle fields are applied as for the other layouts', () => {
    const frame = popupFrameLayout(
      { width: 300, widthMode: 'px', bgColor: '#111827', borderRadius: 4, borderWidth: 2, borderColor: '#ff0000', padding: 8, offsetY: '12', heightMode: 'px', height: 200 },
      { layout: 'toast', ...screen },
    )
    expect(frame).toMatchObject({ width: 300, height: 200, bgColor: '#111827ff', borderRadius: 4, borderWidth: 2, borderColor: '#ff0000ff', padding: 8, offsetY: 12 })
  })

  test('autoHideSeconds: missing or null — 5, 0 — never, clamped to 0–60, integer; only the toast', () => {
    expect(popupAutoHideSeconds({}, 'toast')).toBe(5)
    expect(popupAutoHideSeconds({ autoHideSeconds: null }, 'toast')).toBe(5)
    expect(popupAutoHideSeconds({ autoHideSeconds: 0 }, 'toast')).toBe(0)
    expect(popupAutoHideSeconds({ autoHideSeconds: '7' }, 'toast')).toBe(7)
    expect(popupAutoHideSeconds({ autoHideSeconds: 2.7 }, 'toast')).toBe(2)
    expect(popupAutoHideSeconds({ autoHideSeconds: 90 }, 'toast')).toBe(60)
    expect(popupAutoHideSeconds({ autoHideSeconds: -3 }, 'toast')).toBe(0)
    expect(popupAutoHideSeconds({ autoHideSeconds: 7 }, 'bottom_sheet')).toBe(0)
    expect(popupFrameLayout({ autoHideSeconds: 3 }, { layout: 'toast', ...screen }).autoHideSeconds).toBe(3)
  })

  test('old layouts keep their frame', () => {
    expect(popupFrameLayout({}, { layout: 'banner', ...screen })).toMatchObject({ offsetY: 0, blocksBackground: false, autoHideSeconds: 0, topCornersOnly: false })
    expect(popupFrameLayout({}, { layout: 'modal', ...screen })).toMatchObject({ blocksBackground: true, maxHeight: 768, borderRadius: 16 })
    expect(popupFrameLayout({ overlayEnabled: false }, { layout: 'modal', ...screen })).toMatchObject({ blocksBackground: true, overlayColor: null })
  })
})

describe('Popups v3 — swipe to close', () => {
  test('follows the finger only toward the closing edge', () => {
    expect(popupSwipeShift(40, 'down')).toBe(40)
    expect(popupSwipeShift(-40, 'down')).toBe(0)
    expect(popupSwipeShift(-40, 'up')).toBe(40)
    expect(popupSwipeShift(40, 'up')).toBe(0)
  })

  test('closes past min(80, a quarter of the frame) or on a fast swipe (> 30 and > 0.5 pt/ms)', () => {
    expect(popupSwipeCloses(80, 600, 1000)).toBe(false)
    expect(popupSwipeCloses(81, 600, 1000)).toBe(true)
    expect(popupSwipeCloses(50, 200, 1000)).toBe(false)
    expect(popupSwipeCloses(51, 200, 1000)).toBe(true)
    expect(popupSwipeCloses(31, 600, 50)).toBe(true)
    expect(popupSwipeCloses(31, 600, 100)).toBe(false)
    expect(popupSwipeCloses(30, 600, 10)).toBe(false)
    // Высота ещё не известна — порог 80.
    expect(popupSwipeCloses(79, 0, 1000)).toBe(false)
  })

  test('the axis is fixed by the first move past the slop', () => {
    expect(popupGestureAxis(3, 4)).toBeNull()
    expect(popupGestureAxis(20, 5)).toBe('x')
    expect(popupGestureAxis(5, -20)).toBe('y')
    expect(popupGestureAxis(10, 10)).toBe('y')
  })

  test('scrolled content: the swipe starts only at the edge of closing', () => {
    expect(popupScrollAtEdge(null, 'down')).toBe(true)
    expect(popupScrollAtEdge({ viewport: 300, content: 600 }, 'down')).toBe(true)
    expect(popupScrollAtEdge({ viewport: 300, content: 600 }, 'up')).toBe(false)
    expect(popupScrollAtEdge({ offset: 0, viewport: 300, content: 300 }, 'up')).toBe(true)
    expect(popupScrollAtEdge({ offset: 0, viewport: 300, content: 600 }, 'down')).toBe(true)
    expect(popupScrollAtEdge({ offset: 10, viewport: 300, content: 600 }, 'down')).toBe(false)
    expect(popupScrollAtEdge({ offset: 0, viewport: 300, content: 600 }, 'up')).toBe(false)
    expect(popupScrollAtEdge({ offset: 300, viewport: 300, content: 600 }, 'up')).toBe(true)
  })
})

describe('Popups v3 — toast auto hide', () => {
  beforeEach(() => jest.useFakeTimers())
  afterEach(() => jest.useRealTimers())

  test('hides after the seconds', () => {
    const onHide = jest.fn()
    const timer = createPopupAutoHide({ seconds: 5, onHide })
    timer.start()
    jest.advanceTimersByTime(4999)
    expect(onHide).not.toHaveBeenCalled()
    jest.advanceTimersByTime(1)
    expect(onHide).toHaveBeenCalledTimes(1)
  })

  test('a finger or the focus pauses it, then the rest of the time runs', () => {
    const onHide = jest.fn()
    const timer = createPopupAutoHide({ seconds: 5, onHide })
    timer.start()
    jest.advanceTimersByTime(2000)
    timer.pause('touch')
    timer.pause('focus')
    jest.advanceTimersByTime(30000)
    expect(onHide).not.toHaveBeenCalled()
    expect(timer.remaining()).toBe(3000)
    timer.resume('touch')
    jest.advanceTimersByTime(30000)
    expect(onHide).not.toHaveBeenCalled()
    timer.resume('focus')
    jest.advanceTimersByTime(2999)
    expect(onHide).not.toHaveBeenCalled()
    jest.advanceTimersByTime(1)
    expect(onHide).toHaveBeenCalledTimes(1)
  })

  test('0 never hides; stop cancels; a second start does not restart', () => {
    const never = jest.fn()
    createPopupAutoHide({ seconds: 0, onHide: never }).start()
    jest.advanceTimersByTime(600000)
    expect(never).not.toHaveBeenCalled()

    const onHide = jest.fn()
    const timer = createPopupAutoHide({ seconds: 2, onHide })
    timer.start()
    jest.advanceTimersByTime(1500)
    timer.start()
    jest.advanceTimersByTime(500)
    expect(onHide).toHaveBeenCalledTimes(1)

    const stopped = jest.fn()
    const other = createPopupAutoHide({ seconds: 2, onHide: stopped })
    other.start()
    other.stop()
    other.resume('touch')
    jest.advanceTimersByTime(5000)
    expect(stopped).not.toHaveBeenCalled()
  })

  test('the text a screen reader announces', () => {
    const model = normalizePopupDesign(
      {
        rows: [{ id: 'r', columns: [100], cells: [{}] }],
        elements: [
          { id: 't', type: 'text', rowId: 'r', partIndex: 0, style: { message: '**Скидка** 10%' } },
          { id: 'b', type: 'button', rowId: 'r', partIndex: 0, style: { buttonText: 'Забрать', linkHref: 'https://example.com' } },
          { id: 'c', type: 'close', rowId: 'r', partIndex: 0, style: {} },
        ],
      },
      { os: 'ios', texts: popupTexts('ru') },
    )
    expect(popupModelText(model)).toBe('Скидка 10%\nЗабрать')
  })
})

describe('Popups v3 — slots of the sheet and the toast (presenter)', () => {
  const entryOf = (popup) => ({ owner: 'shop', popup, model: {}, close() {} })
  const popup = (id, layout) => parsePopupV3(raw(id, layout)).popup
  beforeEach(() => resetPopupsV3Presenter())

  test('the toast does not wait for a modal; one toast at a time; the sheet waits for the modal', () => {
    expect(presentPopupV3(entryOf(popup(1, 'modal')))).toBe(true)
    expect(canPresentPopupV3(popup(2, 'toast'), 'shop')).toEqual({ ok: true })
    expect(presentPopupV3(entryOf(popup(2, 'toast')))).toBe(true)
    expect(canPresentPopupV3(popup(3, 'toast'), 'shop')).toEqual({ ok: false, reason: 'toast is taken' })
    expect(canPresentPopupV3(popup(4, 'bottom_sheet'), 'shop')).toEqual({ ok: false, reason: 'another modal is open' })
    dismissPopupV3('shop:1')
    expect(canPresentPopupV3(popup(4, 'bottom_sheet'), 'shop')).toEqual({ ok: true })
    expect(presentPopupV3(entryOf(popup(4, 'bottom_sheet')))).toBe(true)
    // Открытый боттомшит держит модальный слот.
    expect(canPresentPopupV3(popup(5, 'modal'), 'shop').ok).toBe(false)
    expect(popupsV3Entries().map((entry) => entry.slot)).toEqual(['toast', 'modal'])
  })

  test('engine: the second toast waits for the first; the sheet waits for the modal; close on any way', async () => {
    jest.useFakeTimers()
    const events = []
    const engine = createPopupsV3Engine({
      owner: 'shop',
      sdk: {},
      api: {
        list: async () => ({
          ok: true,
          ttl: 300,
          popups: [raw(11, 'modal'), raw(12, 'toast'), raw(13, 'toast'), raw(14, 'bottom_sheet')].map((item) => ({ ...item, trigger_type: 'app_start' })),
          excluded: [],
        }),
        one: async () => null,
        event: async (id, name) => {
          events.push([id, name])
          return true
        },
      },
      store: createMemoryShowStore(),
      presenter: {
        canPresent: (item) => canPresentPopupV3(item, 'shop'),
        present: (entry) => {
          const ok = presentPopupV3(entry)
          if (ok) entry.onShown()
          return ok
        },
        dismiss: dismissPopupV3,
      },
      identitySid: () => 'sid',
      flag: () => true,
      initialized: () => true,
      fetchPromoCode: async () => null,
      texts: popupTexts('ru'),
    })
    engine.enabled = true
    for (let i = 0; i < 10; i++) await jest.advanceTimersByTimeAsync(0)
    const ids = () => popupsV3Entries().map((entry) => entry.popup.id)
    expect(ids()).toEqual([11, 12])
    expect(engine.state().queue).toEqual(['13', '14'])

    popupsV3Entries().find((entry) => entry.popup.id === 12).close()
    for (let i = 0; i < 10; i++) await jest.advanceTimersByTimeAsync(0)
    expect(ids()).toEqual([11, 13])

    popupsV3Entries().find((entry) => entry.popup.id === 11).close()
    for (let i = 0; i < 10; i++) await jest.advanceTimersByTimeAsync(0)
    expect(ids()).toEqual([13, 14])
    expect(events).toEqual([
      [11, 'show'],
      [12, 'show'],
      [12, 'close'],
      [13, 'show'],
      [11, 'close'],
      [14, 'show'],
    ])
    engine.enabled = false
    jest.useRealTimers()
  })
})
