import { createPopupsV3Engine } from '../lib/popupsV3/engine'
import { createMemoryShowStore } from '../lib/popupsV3/frequency'
import { normalizePopupDesign } from '../lib/popupsV3/design'
import {
  POPUP_COUNTDOWN_NONE,
  formatPopupCountdown,
  popupCountdownCloses,
  popupCountdownEndsAt,
  popupCountdownExpired,
  popupCountdownText,
} from '../lib/popupsV3/countdown'
import { popupTexts } from '../lib/popupsV3/texts'

// Попапы v3, обратный отсчёт (элемент `countdown`, DEV-4954): конец только из countdownEndsAt,
// форматы и подписи как у сайта, шаблон с {{campaign_end}}, закрытие по окончании и попап, у
// которого отсчёт закончился до показа (не показывается, show не уходит). Часы фейковые.

const RU = popupTexts('ru')
const END = '2026-12-31T20:59:00.000Z'
const endMs = Date.parse(END)
const S = 1000
const M = 60 * S
const H = 60 * M
const D = 24 * H

const design = (style) => ({
  rows: [{ id: 'r', columns: [100], cells: [{}] }],
  elements: [
    { id: 't', type: 'text', rowId: 'r', partIndex: 0, style: { message: 'Акция' } },
    { id: 'cd', type: 'countdown', rowId: 'r', partIndex: 0, style },
  ],
})
const countdownOf = (style) => normalizePopupDesign(design(style), { os: 'ios', texts: RU }).rows[0].cells[0].elements[1]

describe('Popups v3 countdown — the model', () => {
  test('a known element now; defaults: dhms, close on end, no labels, 24 / center / transparent', () => {
    const skipped = []
    const model = normalizePopupDesign(design({ countdownEndsAt: END }), { texts: RU, onSkip: (entry) => skipped.push(entry) })
    expect(skipped).toEqual([])
    const element = model.rows[0].cells[0].elements[1]
    expect(element).toMatchObject({ type: 'countdown', visible: true, stretch: false })
    expect(element.props).toMatchObject({ endsAt: endMs, format: 'dhms', closeOnEnd: true, showLabels: false, template: '', align: 'center', fontSize: 24 })
    expect(element.box.bgColor).toBe('#00000000')
  })

  test('only countdownEndsAt counts: the raw countdownEndAt of the editor is not parsed; null and junk — no end', () => {
    expect(countdownOf({ countdownEndAt: '2026-12-31T23:59' }).props.endsAt).toBeNull()
    expect(countdownOf({ countdownEndAt: '2026-12-31T23:59', countdownEndsAt: null }).props.endsAt).toBeNull()
    expect(countdownOf({ countdownEndsAt: 'soon' }).props.endsAt).toBeNull()
    expect(popupCountdownEndsAt(1767214740000)).toBeNull()
    expect(popupCountdownEndsAt(' 2026-12-31T20:59:00Z ')).toBe(endMs)
  })

  test('fields: format, labels, flags, message, alignment, font; an unknown format is dhms', () => {
    const props = countdownOf({
      countdownEndsAt: END,
      countdownFormat: 'hms',
      countdownShowLabels: 'true',
      countdownCloseOnEnd: false,
      countdownLabelDay: 'дн',
      countdownLabelHour: 'ч',
      countdownLabelMinute: 'мин',
      countdownLabelSecond: 'с',
      message: 'До конца {{campaign_end}}',
      messageAlign: 'left',
      fontSize: '18',
      countdownLiquidHtml: true,
    }).props
    expect(props).toMatchObject({ format: 'hms', showLabels: true, closeOnEnd: false, template: 'До конца {{campaign_end}}', align: 'left', fontSize: 18 })
    expect(props.labels).toEqual({ day: 'дн', hour: 'ч', minute: 'мин', second: 'с' })
    expect(countdownOf({ countdownFormat: 'yd' }).props.format).toBe('dhms')
    expect(countdownOf({ message: '   ' }).props.template).toBe('')
  })
})

describe('Popups v3 countdown — formats', () => {
  const left = 2 * D + 5 * H + 9 * M + 3 * S + 400

  test('without labels: zero-padded parts through «:»', () => {
    expect(formatPopupCountdown(left, { format: 'dhms' })).toBe('02:05:09:03')
    expect(formatPopupCountdown(left, { format: 'dhm' })).toBe('02:05:09')
    // Часы в hms и минуты в ms — в остатке от старшей единицы, как на сайте.
    expect(formatPopupCountdown(left, { format: 'hms' })).toBe('05:09:03')
    expect(formatPopupCountdown(left, { format: 'ms' })).toBe('09:03')
    expect(formatPopupCountdown(-5000, { format: 'dhms' })).toBe('00:00:00:00')
    expect(formatPopupCountdown(12 * D, {})).toBe('12:00:00:00')
  })

  test('with labels: no zeros, each part with its label through a space; an empty label — only the number', () => {
    const labels = { day: 'дн', hour: 'ч', minute: 'мин', second: 'с' }
    expect(formatPopupCountdown(left, { format: 'dhms', showLabels: true, labels })).toBe('2 дн 5 ч 9 мин 3 с')
    expect(formatPopupCountdown(left, { format: 'dhm', showLabels: true, labels })).toBe('2 дн 5 ч 9 мин')
    expect(formatPopupCountdown(left, { format: 'hms', showLabels: true, labels })).toBe('5 ч 9 мин 3 с')
    expect(formatPopupCountdown(left, { format: 'ms', showLabels: true, labels })).toBe('9 мин 3 с')
    expect(formatPopupCountdown(left, { format: 'dhms', showLabels: true, labels: { day: 'd', hour: '' } })).toBe('2 d 5 9 3')
  })

  test('the template: {{campaign_end}} replaced, appended when missing, empty — time only, no end — --:--:--', () => {
    const now = endMs - (1 * H + 2 * M + 3 * S)
    const base = { endsAt: endMs, format: 'hms', showLabels: false, labels: {} }
    expect(popupCountdownText({ ...base, template: 'Осталось {{ campaign_end }}!' }, now, {})).toBe('Осталось 01:02:03!')
    expect(popupCountdownText({ ...base, template: 'Успейте' }, now, {})).toBe('Успейте 01:02:03')
    expect(popupCountdownText({ ...base, template: '' }, now, {})).toBe('01:02:03')
    expect(popupCountdownText({ ...base, template: 'Код {{promo_code}}: {{campaign_end}}' }, now, { promo_code: 'SALE' })).toBe('Код SALE: 01:02:03')
    expect(popupCountdownText({ ...base, endsAt: null, template: '' }, now, {})).toBe(POPUP_COUNTDOWN_NONE)
    expect(popupCountdownText({ ...base, endsAt: null, template: 'До {{campaign_end}}' }, now, {})).toBe('До --:--:--')
  })
})

describe('Popups v3 countdown — the end', () => {
  test('closes at the end only with closeOnEnd and an end', () => {
    expect(popupCountdownCloses({ closeOnEnd: true, endsAt: endMs }, endMs - 1)).toBe(false)
    expect(popupCountdownCloses({ closeOnEnd: true, endsAt: endMs }, endMs)).toBe(true)
    expect(popupCountdownCloses({ closeOnEnd: false, endsAt: endMs }, endMs + 1)).toBe(false)
    expect(popupCountdownCloses({ closeOnEnd: true, endsAt: null }, endMs)).toBe(false)
  })

  test('expired before the show: a visible countdown with closeOnEnd past its end', () => {
    const model = (style) => normalizePopupDesign(design(style), { texts: RU })
    expect(popupCountdownExpired(model({ countdownEndsAt: END }), endMs)).toBe(true)
    expect(popupCountdownExpired(model({ countdownEndsAt: END }), endMs - 1)).toBe(false)
    expect(popupCountdownExpired(model({ countdownEndsAt: END, countdownCloseOnEnd: false }), endMs + D)).toBe(false)
    expect(popupCountdownExpired(model({ countdownEndsAt: null }), endMs)).toBe(false)
  })

  describe('engine', () => {
    beforeEach(() => jest.useFakeTimers())
    afterEach(() => {
      jest.clearAllTimers()
      jest.useRealTimers()
    })

    const raw = (id, style) => ({ id, layout: 'modal', placement: 'center', trigger_type: 'app_start', frequency: 'every_page', target_screens: [], design: design(style) })

    async function run(list) {
      const events = []
      const shown = []
      const engine = createPopupsV3Engine({
        owner: 'shop',
        sdk: {},
        api: {
          list: async () => ({ ok: true, ttl: 300, popups: list, excluded: [] }),
          one: async () => null,
          event: async (id, name) => {
            events.push([id, name])
            return true
          },
        },
        store: createMemoryShowStore(),
        presenter: {
          canPresent: () => ({ ok: true }),
          present: (entry) => {
            shown.push(entry.popup.id)
            entry.onShown()
            return true
          },
          dismiss: () => {},
        },
        identitySid: () => 'sid',
        flag: () => true,
        initialized: () => true,
        fetchPromoCode: async () => null,
        texts: RU,
      })
      engine.enabled = true
      for (let i = 0; i < 10; i++) await jest.advanceTimersByTimeAsync(0)
      engine.enabled = false
      return { events, shown }
    }

    test('a popup whose countdown is over is not shown and sends no show; others are', async () => {
      jest.setSystemTime(endMs + 5 * S)
      const { events, shown } = await run([
        raw(1, { countdownEndsAt: END }),
        raw(2, { countdownEndsAt: END, countdownCloseOnEnd: false }),
        raw(3, { countdownEndsAt: null }),
        raw(4, { countdownEndsAt: '2027-01-01T00:00:00Z' }),
      ])
      expect(shown).toEqual([2, 3, 4])
      expect(events.filter((event) => event[0] === 1)).toEqual([])
    })
  })
})
