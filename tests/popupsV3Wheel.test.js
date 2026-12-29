import { createPopupsV3Api } from '../lib/popupsV3/api'
import { createPopupsV3Engine } from '../lib/popupsV3/engine'
import { createMemoryShowStore } from '../lib/popupsV3/frequency'
import { normalizePopupDesign } from '../lib/popupsV3/design'
import { popupTexts } from '../lib/popupsV3/texts'
import { popupRichSpans, popupSpansText } from '../lib/popupsV3/markup'
import {
  POPUP_WHEEL_FORM_WAIT,
  POPUP_WHEEL_SECTORS_LIMIT,
  POPUP_WHEEL_TIMEOUT,
  createPopupWheel,
  popupSanitizeVar,
  popupSettleWithin,
  popupWheelAngle,
  popupWheelSectors,
  popupWheelTarget,
} from '../lib/popupsV3/wheel'

// Попапы v3, колесо фортуны (элемент `wheel`, DEV-4955) и «Сначала форма» (DEV-4972): модель из
// стиля, ручка wheel_spins, контроллер попытки на фейковых часах (ожидание, таймаут 10 с, поздний
// ответ, repeat, sector_index null, ошибки) и движок: событие формы до попытки (не дольше 3 с),
// 409 form_required без сброса формы, приз в витринных переменных и событие prize.

const RU = popupTexts('ru')
const EN = popupTexts('en')

const sectors = (n) => Array.from({ length: n }, (_, i) => ({ id: `s${i}`, label: `Приз ${i}`, color: '#ff0000', prizeType: i % 2 ? 'none' : 'text', weight: 5, prizeValue: 'secret' }))
const design = (style) => ({
  rows: [{ id: 'r', columns: [100], cells: [{}] }],
  elements: [{ id: 'w1', type: 'wheel', rowId: 'r', partIndex: 0, style }],
})
const wheelOf = (style, texts = RU) => normalizePopupDesign(design(style), { os: 'ios', texts }).rows[0].cells[0].elements[0]

describe('Popups v3 wheel — the model', () => {
  test('a known element; defaults of the compiler', () => {
    const skipped = []
    const model = normalizePopupDesign(design({ wheelSectors: sectors(4) }), { texts: RU, onSkip: (entry) => skipped.push(entry) })
    expect(skipped).toEqual([])
    const element = model.rows[0].cells[0].elements[0]
    expect(element).toMatchObject({ id: 'w1', type: 'wheel', visible: true, stretch: true, link: null })
    expect(element.props).toMatchObject({
      size: 280,
      durationMs: 4000,
      buttonText: 'Крутить',
      resultTemplate: '{{wheel_prize}}',
      loseTemplate: '',
      requireForm: false,
      errorText: RU.wheelError,
      noPrizesText: 'Призы закончились',
      formFirstText: RU.wheelFormFirst,
    })
    expect(element.props.borderColor).toBe(wheelOf({ wheelBorderColor: '#ffffff' }).props.borderColor)
    expect(element.props.button.bgColor).toBe(wheelOf({ buttonBgColor: '#111827' }).props.button.bgColor)
    expect(wheelOf({}, EN).props.buttonText).toBe('Spin')
  })

  test('sectors: only id, label, color, prizeType; no more than 12; unknown prizeType is text; at least two', () => {
    const list = popupWheelSectors([...sectors(14), 'junk'])
    expect(list).toHaveLength(POPUP_WHEEL_SECTORS_LIMIT)
    expect(Object.keys(list[0]).sort()).toEqual(['color', 'id', 'label', 'prizeType'])
    expect(list[11].id).toBe('s11')
    expect(popupWheelSectors([{ label: 'A', prizeType: 'jackpot' }, null, { id: 'b', prizeType: 'promo' }])).toEqual([
      expect.objectContaining({ id: 'sector-0', label: 'A', prizeType: 'text' }),
      expect.objectContaining({ id: 'b', label: '', prizeType: 'promo' }),
    ])
    const padded = popupWheelSectors([{ id: 'only' }])
    expect(padded.map((sector) => [sector.id, sector.prizeType])).toEqual([
      ['only', 'text'],
      ['empty-0', 'none'],
    ])
    expect(popupWheelSectors(undefined)).toHaveLength(2)
  })

  test('fields: size 120–560, duration at least 1000, templates, button, form first', () => {
    const props = wheelOf({
      wheelSectors: sectors(3),
      wheelSize: 900,
      wheelSpinDurationMs: 200,
      wheelButtonText: 'Испытать удачу',
      wheelResultTemplate: 'Ваш приз: {{wheel_prize}}',
      wheelLoseTemplate: 'Не повезло',
      wheelRequireForm: true,
      wheelPointerColor: '#00ff00',
    }).props
    expect(props).toMatchObject({ size: 560, durationMs: 1000, buttonText: 'Испытать удачу', resultTemplate: 'Ваш приз: {{wheel_prize}}', loseTemplate: 'Не повезло', requireForm: true })
    expect(props.pointerColor).toBe(wheelOf({ wheelPointerColor: '#00ff00' }).props.pointerColor)
    expect(wheelOf({ wheelSize: 10 }).props.size).toBe(120)
    expect(wheelOf({ wheelRequireForm: 'yes' }).props.requireForm).toBe(false)
  })

  test('angles: the center of the sector under the pointer; several turns forward from the current angle', () => {
    expect(popupWheelAngle(0, 4)).toBe(315)
    expect(popupWheelAngle(2, 4)).toBe(135)
    expect(popupWheelAngle(11, 12)).toBe(15)
    const target = popupWheelTarget(1000, 2, 4)
    expect(target % 360).toBe(135)
    expect(target - 1000).toBeGreaterThanOrEqual(5 * 360)
    expect(popupWheelTarget(0, 0, 4)).toBe(6 * 360 + 315)
  })

  test('a promo code is cleaned like other showcase variables', () => {
    expect(popupSanitizeVar('<b>SALE-1</b>')).toBe('bSALE-1/b')
    expect(popupSanitizeVar(null)).toBe('')
  })
})

describe('Popups v3 wheel — wheel_spins', () => {
  const identity = async () => ({ shopId: 'shop', did: 'did-1', sid: 'sid-1' })
  const make = (reply, { test = false } = {}) => {
    const calls = []
    const api = createPopupsV3Api({
      host: () => 'app.example',
      identity,
      testMode: () => test,
      debug: () => false,
      log: () => {},
      http: {
        get: async () => ({ code: 500 }),
        post: async (url, body) => {
          calls.push([url, body])
          if (reply instanceof Error) throw reply
          return reply
        },
      },
    })
    return { api, calls }
  }

  test('POST with element_id; testmode: true in the test mode; the payload as is', async () => {
    const payload = { sector_id: 's2', sector_index: 2, prize_type: 'text', prize: "Kid's gift & more", repeat: false }
    const { api, calls } = make({ code: 200, data: { status: 'success', payload } }, { test: true })
    await expect(api.wheelSpin(81, 'w1')).resolves.toEqual({ ok: true, spin: payload })
    expect(calls).toEqual([
      ['https://app.example/api/v3/storefront/popups/81/wheel_spins', { shop_id: 'shop', did: 'did-1', sid: 'sid-1', element_id: 'w1', testmode: true }],
    ])
    const plain = make({ code: 200, data: { status: 'success', payload } })
    await plain.api.wheelSpin(81, 'w1')
    expect(plain.calls[0][1]).not.toHaveProperty('testmode')
  })

  test('409 no_prizes and form_required; 429, 404, other 409, a bad 2xx and no network are errors; no retry', async () => {
    const reason = async (reply) => {
      const { api, calls } = make(reply)
      const result = await api.wheelSpin(1, 'w1')
      expect(calls).toHaveLength(1)
      return result.ok ? 'ok' : result.reason
    }
    expect(await reason({ code: 409, data: { status: 'fail', message: 'no_prizes' } })).toBe('no_prizes')
    expect(await reason({ code: 409, data: { status: 'fail', message: 'form_required' } })).toBe('form_required')
    expect(await reason({ code: 409, data: { status: 'fail', message: 'other' } })).toBe('error')
    expect(await reason({ code: 429, data: { status: 'error', message: 'Too many requests' } })).toBe('error')
    expect(await reason({ code: 404, data: { status: 'error' } })).toBe('error')
    expect(await reason({ code: 200, data: { status: 'success' } })).toBe('error')
    expect(await reason(new Error('Network Error'))).toBe('error')
  })
})

describe('Popups v3 wheel — the spin controller', () => {
  beforeEach(() => jest.useFakeTimers())
  afterEach(() => {
    jest.clearAllTimers()
    jest.useRealTimers()
  })

  const props = (extra = {}) => ({ ...wheelOf({ wheelSectors: sectors(4), wheelLoseTemplate: 'Не повезло', ...extra }).props })
  const deferred = () => {
    let resolve
    const promise = new Promise((done) => {
      resolve = done
    })
    return { promise, resolve }
  }
  const success = (spin) => ({ ok: true, spin: { sector_id: 's2', sector_index: 2, prize_type: 'text', prize: 'Подарок', repeat: false, ...spin } })
  const flush = () => jest.advanceTimersByTimeAsync(0)

  function setup(extra, { formSubmitted = () => true } = {}) {
    const answers = []
    const prizes = []
    const wheel = createPopupWheel({
      props: props(extra),
      spin: () => {
        const answer = deferred()
        answers.push(answer)
        return answer.promise
      },
      formSubmitted,
      onPrize: (prize) => prizes.push(prize),
    })
    return { wheel, answers, prizes }
  }

  test('press → waiting (busy), the answer spins to the sector for durationMs, then the result and one prize', async () => {
    const { wheel, answers, prizes } = setup({ wheelSpinDurationMs: 3000 })
    expect(wheel.press()).toBe('spinning')
    expect(wheel.state()).toMatchObject({ phase: 'waiting', request: 1, message: null })
    expect(wheel.press()).toBe('busy')
    await flush()
    expect(answers).toHaveLength(1)
    answers[0].resolve(success())
    await flush()
    expect(wheel.state()).toMatchObject({ phase: 'spinning', landing: { index: 2, animate: true } })
    await jest.advanceTimersByTimeAsync(3000)
    expect(prizes).toEqual([])
    await jest.advanceTimersByTimeAsync(50)
    expect(wheel.state()).toMatchObject({ phase: 'done', prize: 'Подарок', message: { kind: 'result', text: '{{wheel_prize}}' } })
    expect(prizes).toEqual([expect.objectContaining({ prize: 'Подарок', promo: false })])
    expect(wheel.press()).toBe('busy')
  })

  test('repeat, sector_index null and the reduce-motion press land at once', async () => {
    const repeat = setup()
    repeat.wheel.press()
    await flush()
    repeat.answers[0].resolve(success({ repeat: true, sector_index: 3 }))
    await flush()
    expect(repeat.wheel.state()).toMatchObject({ phase: 'done', landing: { index: 3, animate: false } })
    expect(repeat.prizes).toHaveLength(1)

    const gone = setup()
    gone.wheel.press()
    await flush()
    gone.answers[0].resolve(success({ sector_index: null }))
    await flush()
    expect(gone.wheel.state()).toMatchObject({ phase: 'done', landing: { index: null, animate: false } })

    const outside = setup()
    outside.wheel.press()
    await flush()
    outside.answers[0].resolve(success({ sector_index: 7 }))
    await flush()
    expect(outside.wheel.state().landing).toEqual({ index: null, animate: false })

    const still = setup()
    still.wheel.press({ animate: false })
    await flush()
    still.answers[0].resolve(success())
    await flush()
    expect(still.wheel.state()).toMatchObject({ phase: 'done', landing: { index: 2, animate: false } })
  })

  test('an empty prize shows the lose template; a promo prize is cleaned and marked as promo', async () => {
    const lose = setup()
    lose.wheel.press()
    await flush()
    lose.answers[0].resolve(success({ prize_type: 'none', prize: '', repeat: true }))
    await flush()
    expect(lose.wheel.state().message).toEqual({ kind: 'result', text: 'Не повезло' })
    expect(lose.prizes[0]).toMatchObject({ prize: '', promo: false })

    const promo = setup()
    promo.wheel.press()
    await flush()
    promo.answers[0].resolve(success({ prize_type: 'promo', prize: 'SALE"7F', repeat: true }))
    await flush()
    expect(promo.prizes[0]).toMatchObject({ prize: 'SALE7F', promo: true })
  })

  test.each([
    ['promo', '  SAVE  ', 'Готово!\n', 'Готово!\nSAVE'],
    ['promo', 'SAVE', '', 'SAVE'],
    ['promo', 'SAVE', '   ', 'SAVE'],
    ['promo', 'SAVE', 'Код **{{  wheel_prize }}**', 'Код SAVE'],
    ['promo', 'SAVE', '{{ promo_code\t}}!', 'SAVE!'],
    ['promo', 'SAVE', 'Код SAVE', 'Код SAVE'],
    ['promo', 'SAVE', '(SAVE)', '(SAVE)'],
    ['promo', 'SAVE', 'Код SAVE.', 'Код SAVE.'],
    ['promo', 'SAVE', 'Код **SAVE**.', 'Код SAVE.'],
    ['promo', 'SAVE', '🎉.SAVE.🎉', '🎉.SAVE.🎉'],
    ['promo', 'SAVE', '✅+SAVE+✅', '✅+SAVE+✅'],
    ['promo', 'SAVE', '🎁SAVE🎉', '🎁SAVE🎉'],
    ['promo', 'SAVE', '❤️.SAVE.✔️', '❤️.SAVE.✔️'],
    ['promo', 'SAVE', '1️⃣SAVE', '1️⃣SAVE'],
    ['promo', 'SAVE', 'SAVE1️⃣', 'SAVE1️⃣'],
    ['promo', 'SAVE', '1️⃣.SAVE', '1️⃣.SAVE'],
    ['promo', 'SAVE', 'SAVE.1️⃣', 'SAVE.1️⃣'],
    ['promo', 'SAVE', '0\u20E3SAVE', '0\u20E3SAVE'],
    ['promo', 'SAVE', 'SAVE9\u20E3', 'SAVE9\u20E3'],
    ['promo', 'SAVE', '0\u20E3.SAVE.9\u20E3', '0\u20E3.SAVE.9\u20E3'],
    ['promo', 'SAVE', '1SAVE, SAVE1, 1.SAVE, SAVE.1', '1SAVE, SAVE1, 1.SAVE, SAVE.1\nSAVE'],
    ['promo', 'SAVE', '1\uFE0FSAVE, SAVE1\uFE0F', '1\uFE0FSAVE, SAVE1\uFE0F\nSAVE'],
    ['promo', 'SAVE', '1\u20E32SAVE, SAVE21\u20E3', '1\u20E32SAVE, SAVE21\u20E3\nSAVE'],
    ['promo', 'SAVE', '1️⃣SAVE.20, SAVE+20️⃣', '1️⃣SAVE.20, SAVE+20️⃣\nSAVE'],
    ['promo', 'SAVE.20', '1️⃣**SAVE.20**1️⃣', '1️⃣SAVE.201️⃣'],
    ['promo', 'SaVE\u0301', '1️⃣save\u03011️⃣', '1️⃣save\u03011️⃣\nSaVE\u0301'],
    ['promo', 'SaVE\u0301', '1️⃣{{ promo_code }}1️⃣', '1️⃣SaVE\u03011️⃣'],
    ['promo', 'SAVE', 'SAVÉ-20', 'SAVÉ-20\nSAVE'],
    ['promo', 'SAVE', 'SAVE\u0301-20', 'SAVE\u0301-20\nSAVE'],
    ['promo', 'SAVE', 'ÉSAVE', 'ÉSAVE\nSAVE'],
    ['promo', 'SAVE', 'E\u0301SAVE', 'E\u0301SAVE\nSAVE'],
    ['promo', 'SAVE', 'É+SAVE', 'É+SAVE\nSAVE'],
    ['promo', 'SAVE', 'E\u0301+SAVE', 'E\u0301+SAVE\nSAVE'],
    ['promo', 'SAVE', 'SAVE.É', 'SAVE.É\nSAVE'],
    ['promo', 'SAVE', 'SAVE.E\u0301', 'SAVE.E\u0301\nSAVE'],
    ['promo', 'SAVE', 'SAVÉ', 'SAVÉ\nSAVE'],
    ['promo', 'SAVE', 'SAVE\u0301', 'SAVE\u0301\nSAVE'],
    ['promo', 'SAVE', '【SAVÉ】', '【SAVÉ】\nSAVE'],
    ['promo', 'SAVE', '【SAVE\u0301】', '【SAVE\u0301】\nSAVE'],
    ['promo', 'SAVE', '**SAVE**\u0301', 'SAVE\u0301\nSAVE'],
    ['promo', 'SAVE', '𝟚\u0301\u0327.SAVE', '𝟚\u0301\u0327.SAVE\nSAVE'],
    ['promo', 'SAVE', '𐐀\u{1D165}SAVE', '𐐀\u{1D165}SAVE\nSAVE'],
    ['promo', 'SAVE', '🎉\uFE0FSAVE.🎉', '🎉\uFE0FSAVE.🎉'],
    ['promo', 'SAVE', '!\u0301SAVE', '!\u0301SAVE'],
    ['promo', 'SAVE\u0301', '「**SAVE\u0301**」', '「SAVE\u0301」'],
    ['promo', 'SAVE\u0301', 'save\u0301', 'save\u0301\nSAVE\u0301'],
    ['promo', 'SaVE\u0301', 'Код {{ promo_code }}', 'Код SaVE\u0301'],
    ['promo', 'SaVE\u0301', 'Код {{ wheel_prize }}', 'Код SaVE\u0301'],
    ['promo', 'SAVE', '「.**SAVE**.」', '「.SAVE.」'],
    ['promo', 'SAVE', '【SAVE】', '【SAVE】'],
    ['promo', 'SAVE', '𐐀.SAVE', '𐐀.SAVE\nSAVE'],
    ['promo', 'SAVE', 'SAVE.𝟚', 'SAVE.𝟚\nSAVE'],
    ['promo', 'SAVE', '𝟚+SAVE', '𝟚+SAVE\nSAVE'],
    ['promo', 'SAVE', 'SAVE+東', 'SAVE+東\nSAVE'],
    ['promo', 'SAVE', '𐐀SAVE, SAVE𝟚', '𐐀SAVE, SAVE𝟚\nSAVE'],
    ['promo', 'SAVE', '２-SAVE-東', '２-SAVE-東\nSAVE'],
    ['promo', '𐐀.SAVE', '【𐐀.**SAVE**】', '【𐐀.SAVE】'],
    ['promo', 'SAVE+東', '🎉SAVE+東.', '🎉SAVE+東.'],
    ['promo', '２-SAVE-東', '「２-SAVE-東」', '「２-SAVE-東」'],
    ['promo', 'SAVE', '🎉.{{ promo_code }}.🎉', '🎉.SAVE.🎉'],
    ['promo', 'SAVE', '「**{{ wheel_prize }}**.」', '「SAVE.」'],
    ['promo', 'SAVE', 'SAVE+20', 'SAVE+20\nSAVE'],
    ['promo', 'SAVE', 'SAVE.20', 'SAVE.20\nSAVE'],
    ['promo', 'SAVE', '20+SAVE', '20+SAVE\nSAVE'],
    ['promo', 'SAVE', '20.SAVE', '20.SAVE\nSAVE'],
    ['promo', 'SAVE', '20-SAVE, 20SAVE', '20-SAVE, 20SAVE\nSAVE'],
    ['promo', 'SAVE', '(**SAVE**.20)', '(SAVE.20)\nSAVE'],
    ['promo', 'SAVE', 'SAVE.20 и {{ promo_code }}', 'SAVE.20 и SAVE'],
    ['promo', 'SAVE', 'SAVE+20 и {{ wheel_prize }}', 'SAVE+20 и SAVE'],
    ['promo', 'SAVE.20', '(SAVE.20)', '(SAVE.20)'],
    ['promo', 'SAVE+20', 'Код **SAVE+20**.', 'Код SAVE+20.'],
    ['promo', 'SAVE', 'SAVE-20', 'SAVE-20\nSAVE'],
    ['promo', 'SAVE', 'SAVE20', 'SAVE20\nSAVE'],
    ['promo', 'SAVE-20', '(SAVE-20)', '(SAVE-20)'],
    ['promo', 'SAVE', 'Код: «**SAVE**»!', 'Код: «SAVE»!'],
    ['promo', 'SAVE', 'X**SA**VE и (SA**VE**).', 'XSAVE и (SAVE).'],
    ['promo', 'SAVE', 'SAVE20, XSAVE, SAVE_1, БSAVE, SAVE-10', 'SAVE20, XSAVE, SAVE_1, БSAVE, SAVE-10\nSAVE'],
    ['promo', 'S.A+ 2', 'Код\n(S.A+ 2).', 'Код\n(S.A+ 2).'],
    ['promo', 'S.A+ 2', 'Код SxAAA 2', 'Код SxAAA 2\nS.A+ 2'],
    ['promo', 'SALE&', 'SALE!', 'SALE!'],
    ['promo', '<>&"  ', 'Готово!', 'Не повезло'],
    ['text', 'Подарок', 'Готово!', 'Готово!'],
    ['none', '', 'Готово!', 'Не повезло'],
  ])('%s with prize "%s" and template "%s"', async (prize_type, prize, wheelResultTemplate, expected) => {
    const { wheel, answers } = setup({ wheelResultTemplate })
    wheel.press()
    await flush()
    answers[0].resolve(success({ prize_type, prize, repeat: true }))
    await flush()
    const state = wheel.state()
    const spans = popupRichSpans(state.message.text, { wheel_prize: state.prize, promo_code: state.prize })
    expect(popupSpansText(spans)).toBe(expected)
  })

  test('a text prize is kept as is', async () => {
    const { wheel, answers, prizes } = setup()
    wheel.press()
    await flush()
    answers[0].resolve(success({ prize: "Kid's gift & <more>", repeat: true }))
    await flush()
    expect(prizes[0].prize).toBe("Kid's gift & <more>")
    expect(wheel.state().prize).toBe("Kid's gift & <more>")
  })

  test('errors: no_prizes — its text; form_required, 429 and others — the common text; the button is active again', async () => {
    const { wheel, answers } = setup()
    wheel.press()
    await flush()
    answers[0].resolve({ ok: false, reason: 'no_prizes' })
    await flush()
    expect(wheel.state()).toMatchObject({ phase: 'idle', message: { kind: 'error', text: 'Призы закончились' } })
    wheel.press()
    await flush()
    answers[1].resolve({ ok: false, reason: 'form_required' })
    await flush()
    expect(wheel.state()).toMatchObject({ phase: 'idle', message: { kind: 'error', text: RU.wheelError } })
    wheel.press()
    await flush()
    expect(wheel.state().message).toBeNull()
    answers[2].resolve({ ok: false, reason: 'error' })
    await flush()
    expect(wheel.state().phase).toBe('idle')
    expect(wheel.press()).toBe('spinning')
  })

  test('a thrown spin is an error', async () => {
    const wheel = createPopupWheel({ props: props(), spin: () => Promise.reject(new Error('boom')) })
    wheel.press()
    await flush()
    expect(wheel.state()).toMatchObject({ phase: 'idle', message: { kind: 'error' } })
  })

  test('10 s without an answer — the error, the button is active; the answer before a new press is accepted without animation', async () => {
    const { wheel, answers, prizes } = setup()
    wheel.press()
    await jest.advanceTimersByTimeAsync(POPUP_WHEEL_TIMEOUT - 1)
    expect(wheel.state().phase).toBe('waiting')
    await jest.advanceTimersByTimeAsync(1)
    expect(wheel.state()).toMatchObject({ phase: 'late', message: { kind: 'error', text: RU.wheelError } })
    answers[0].resolve(success())
    await flush()
    expect(wheel.state()).toMatchObject({ phase: 'done', landing: { index: 2, animate: false }, message: { kind: 'result' } })
    expect(prizes).toHaveLength(1)
  })

  test('a late error after the timeout changes nothing', async () => {
    const { wheel, answers } = setup()
    wheel.press()
    await jest.advanceTimersByTimeAsync(POPUP_WHEEL_TIMEOUT)
    answers[0].resolve({ ok: false, reason: 'no_prizes' })
    await flush()
    expect(wheel.state()).toMatchObject({ phase: 'late', message: { text: RU.wheelError } })
  })

  test('the answer to the previous press after a new one is dropped', async () => {
    const { wheel, answers, prizes } = setup()
    wheel.press()
    await jest.advanceTimersByTimeAsync(POPUP_WHEEL_TIMEOUT)
    expect(wheel.press()).toBe('spinning')
    expect(wheel.state().request).toBe(2)
    await flush()
    answers[0].resolve(success({ sector_index: 0, prize: 'Старый' }))
    await flush()
    expect(wheel.state().phase).toBe('waiting')
    answers[1].resolve(success({ sector_index: 1, prize: 'Новый' }))
    await flush()
    expect(wheel.state()).toMatchObject({ phase: 'spinning', landing: { index: 1 } })
    await jest.advanceTimersByTimeAsync(5000)
    expect(prizes.map((prize) => prize.prize)).toEqual(['Новый'])
  })

  test('form first: no spin before the form, a hint instead; then it spins', async () => {
    let submitted = false
    const { wheel, answers } = setup({ wheelRequireForm: true }, { formSubmitted: () => submitted })
    expect(wheel.press()).toBe('locked')
    expect(wheel.state()).toMatchObject({ phase: 'idle', message: { kind: 'locked', text: RU.wheelFormFirst } })
    await flush()
    expect(answers).toHaveLength(0)
    submitted = true
    expect(wheel.press()).toBe('spinning')
    await flush()
    expect(answers).toHaveLength(1)
  })

  test('dispose: a late answer does nothing, timers are gone', async () => {
    const { wheel, answers, prizes } = setup()
    const seen = []
    wheel.subscribe((state) => seen.push(state.phase))
    wheel.press()
    await flush()
    wheel.dispose()
    answers[0].resolve(success())
    await jest.advanceTimersByTimeAsync(20000)
    expect(prizes).toEqual([])
    expect(seen).toEqual(['waiting'])
    expect(wheel.press()).toBe('busy')
  })

  test('settleWithin: the promise or the timeout, never rejects', async () => {
    const order = []
    popupSettleWithin(new Promise(() => {}), 3000).then(() => order.push('timeout'))
    popupSettleWithin(Promise.reject(new Error('x')), 3000).then(() => order.push('rejected'))
    await flush()
    expect(order).toEqual(['rejected'])
    await jest.advanceTimersByTimeAsync(3000)
    expect(order).toEqual(['rejected', 'timeout'])
  })
})

describe('Popups v3 wheel — the engine (form first, prize)', () => {
  beforeEach(() => jest.useFakeTimers())
  afterEach(() => {
    jest.clearAllTimers()
    jest.useRealTimers()
  })

  const raw = (style) => ({ id: 81, layout: 'modal', placement: 'center', trigger_type: 'app_start', frequency: 'every_page', target_screens: [], design: design(style) })

  async function open(style, { eventReply = () => Promise.resolve(true), spinReply } = {}) {
    const log = []
    const engine = createPopupsV3Engine({
      owner: 'shop',
      sdk: {},
      api: {
        list: async () => ({ ok: true, ttl: 300, popups: [raw(style)], excluded: [] }),
        one: async () => null,
        event: (id, name, channel) => {
          log.push(`event ${name}${channel ? ` ${channel}` : ''}`)
          return eventReply(name)
        },
        wheelSpin: (id, elementId) => {
          log.push(`spin ${id} ${elementId}`)
          return Promise.resolve(spinReply ? spinReply() : { ok: true, spin: { sector_id: 's0', sector_index: 0, prize_type: 'text', prize: 'Подарок', repeat: true } })
        },
      },
      store: createMemoryShowStore(),
      presenter: {
        canPresent: () => ({ ok: true }),
        present: (item) => {
          entries.push(item)
          item.onShown()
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
    const entries = []
    engine.enabled = true
    for (let i = 0; i < 10; i++) await jest.advanceTimersByTimeAsync(0)
    const entry = entries[0]
    const element = entry.model.rows[0].cells[0].elements[0]
    return { engine, entry, wheel: entry.wheel(element.id, element.props), log }
  }

  test('one wheel per element of the shown popup; without a form the spin goes at once', async () => {
    const { entry, wheel, log } = await open({ wheelSectors: sectors(4) })
    expect(entry.wheel('w1', null)).toBe(wheel)
    wheel.press()
    await jest.advanceTimersByTimeAsync(0)
    expect(log).toEqual(['event show', 'spin 81 w1', 'event prize'])
  })

  test('form first: the spin waits for the answer to the form event', async () => {
    let answerForm
    const { entry, wheel, log } = await open(
      { wheelSectors: sectors(4), wheelRequireForm: true },
      { eventReply: (name) => (name === 'submit' ? new Promise((resolve) => (answerForm = resolve)) : Promise.resolve(true)) },
    )
    expect(wheel.press()).toBe('locked')
    entry.event('submit')
    expect(wheel.press()).toBe('spinning')
    await jest.advanceTimersByTimeAsync(1000)
    expect(log).toEqual(['event show', 'event submit'])
    answerForm(true)
    await jest.advanceTimersByTimeAsync(0)
    expect(log).toEqual(['event show', 'event submit', 'spin 81 w1', 'event prize'])
  })

  test('form first: no answer to the form event in 3 s or a failed event — the spin goes anyway', async () => {
    const slow = await open({ wheelSectors: sectors(4), wheelRequireForm: true }, { eventReply: (name) => (name === 'subscribe' ? new Promise(() => {}) : Promise.resolve(true)) })
    slow.entry.event('subscribe', 'email')
    slow.wheel.press()
    await jest.advanceTimersByTimeAsync(POPUP_WHEEL_FORM_WAIT - 1)
    expect(slow.log).not.toContain('spin 81 w1')
    await jest.advanceTimersByTimeAsync(1)
    expect(slow.log).toContain('spin 81 w1')

    const failed = await open({ wheelSectors: sectors(4), wheelRequireForm: true }, { eventReply: (name) => (name === 'submit' ? Promise.reject(new Error('net')) : Promise.resolve(true)) })
    failed.entry.event('submit')
    failed.wheel.press()
    await jest.advanceTimersByTimeAsync(0)
    expect(failed.log).toContain('spin 81 w1')
  })

  test('409 form_required: the error text, the form stays sent, the button is active and the next press spins', async () => {
    let first = true
    const { entry, wheel, log } = await open(
      { wheelSectors: sectors(4), wheelRequireForm: true },
      {
        spinReply: () => {
          if (first) {
            first = false
            return { ok: false, reason: 'form_required' }
          }
          return { ok: true, spin: { sector_id: 's1', sector_index: 1, prize_type: 'text', prize: 'Подарок', repeat: false } }
        },
      },
    )
    entry.event('submit')
    wheel.press()
    await jest.advanceTimersByTimeAsync(0)
    expect(wheel.state()).toMatchObject({ phase: 'idle', message: { kind: 'error', text: RU.wheelError } })
    expect(wheel.press()).toBe('spinning')
    await jest.advanceTimersByTimeAsync(0)
    expect(wheel.state().phase).toBe('spinning')
    await jest.advanceTimersByTimeAsync(5000)
    expect(wheel.state().phase).toBe('done')
    expect(log.filter((line) => line.startsWith('spin'))).toHaveLength(2)
    expect(log.filter((line) => line === 'event prize')).toHaveLength(1)
  })

  test('the prize goes into the showcase variables of the whole popup: wheel_prize, and promo_code for promo', async () => {
    const { entry, wheel } = await open(
      { wheelSectors: sectors(4) },
      { spinReply: () => ({ ok: true, spin: { sector_id: 's0', sector_index: 0, prize_type: 'promo', prize: 'SALE-7F3K', repeat: true } }) },
    )
    const seen = []
    entry.subscribeRuntime((runtime) => seen.push(runtime))
    wheel.press()
    await jest.advanceTimersByTimeAsync(0)
    expect(entry.runtime).toEqual({ wheel_prize: 'SALE-7F3K', promo_code: 'SALE-7F3K' })
    expect(seen).toEqual([entry.runtime])
  })

  test('closing the popup drops the wheel: an answer after it sends no prize', async () => {
    let answer
    const { entry, wheel, log } = await open({ wheelSectors: sectors(4) }, { spinReply: () => new Promise((resolve) => (answer = resolve)) })
    wheel.press()
    await jest.advanceTimersByTimeAsync(0)
    entry.close()
    answer({ ok: true, spin: { sector_id: 's0', sector_index: 0, prize_type: 'text', prize: 'Подарок', repeat: true } })
    await jest.advanceTimersByTimeAsync(10000)
    expect(log).toEqual(['event show', 'spin 81 w1', 'event close'])
  })
})
