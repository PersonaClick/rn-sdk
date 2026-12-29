import { popupHasVariable, popupMarkupSpans, popupSpansText } from './markup'
import { popupBool, popupColorOr, popupNum, popupStr } from './values'

/**
 * Колесо фортуны попапов v3 (элемент `wheel`, DEV-4955; контракт «Колесо фортуны» и «In-app →
 * Колесо фортуны»). Сектор и приз выбирает сервер (`POST …/popups/:id/wheel_spins`), приложение
 * только крутит колесо к `sector_index` и показывает результат. Чистые функции и контроллер без
 * React — порядок как у скрипта сайта (`design_compiler/runtime.rb`, WHEEL), их гоняют тесты на
 * фейковых часах; колесо рисует `PopupV3Wheel`.
 *
 * «Сначала форма» (`wheelRequireForm`, DEV-4972): колесо не крутится, пока в этом показе попапа не
 * ушло событие `submit` / `subscribe`; попытка ждёт ответа на него не дольше
 * `POPUP_WHEEL_FORM_WAIT` (движок). На 409 `form_required` — общий текст ошибки, отметка «форма
 * отправлена» не сбрасывается, кнопку можно нажать снова.
 */

/** Секторов не больше (`WHEEL_SECTORS_LIMIT`) и не меньше (`MIN_SECTORS` компилятора). */
export const POPUP_WHEEL_SECTORS_LIMIT = 12
export const POPUP_WHEEL_MIN_SECTORS = 2
/** Без ответа сервера столько, мс, — текст ошибки, кнопку можно нажать снова. */
export const POPUP_WHEEL_TIMEOUT = 10 * 1000
/** Попытка ждёт ответа на событие формы попапа не дольше, мс (`FORM_WAIT_TIMEOUT` JS SDK). */
export const POPUP_WHEEL_FORM_WAIT = 3 * 1000
/** Оборот медленного вращения, пока ждём ответ, мс. */
export const POPUP_WHEEL_IDLE_TURN = 900
/** Полных оборотов до выпавшего сектора. */
export const POPUP_WHEEL_TURNS = 6
const PRIZE_TYPES = ['promo', 'text', 'none']

// Проверяем соседние символы видимого текста, не ограничивая сам выданный код.
const LETTER_OR_NUMBER = /[\p{L}\p{N}]/u
const COMBINING_MARK = /\p{M}/u

// Предыдущая кодовая точка в строке UTF-16 может занимать две позиции.
const previousPoint = (text, end) => end - (text.codePointAt(end - 2) > 0xffff ? 2 : 1)

function codeBoundary(text, at, step) {
  // Точка и плюс соединяют части кода только при наличии продолжения.
  if (text[at] === '.' || text[at] === '+') at += step
  // Цифровой эмодзи (1️⃣) отделяет код. Обычная цифра остаётся частью кода.
  if (step < 0 && /[0-9]\uFE0F?\u20E3$/.test(text.slice(Math.max(0, at - 2), at + 1))) return true
  if (step > 0 && /^[0-9]\uFE0F?\u20E3/.test(text.slice(at, at + 3))) return true
  if (text[at] === '_' || text[at] === '-') return false
  if (step < 0) at = previousPoint(text, at + 1)
  // С обеих сторон смотрим на основу знака: ударение относится к букве,
  // а селектор варианта у эмодзи не превращает его в часть кода.
  while (at >= 0 && at < text.length) {
    const char = String.fromCodePoint(text.codePointAt(at))
    if (!COMBINING_MARK.test(char)) return !LETTER_OR_NUMBER.test(char)
    at = previousPoint(text, at)
  }
  return true
}

function hasPromoCode(template, code) {
  if (popupHasVariable(template, 'wheel_prize') || popupHasVariable(template, 'promo_code')) return true
  const text = popupSpansText(popupMarkupSpans(template))
  for (let at = text.indexOf(code); at !== -1; at = text.indexOf(code, at + 1)) {
    if (codeBoundary(text, at - 1, -1) && codeBoundary(text, at + code.length, 1)) return true
  }
  return false
}

/**
 * Секторы как `Wheel#normalized_sectors` компилятора: объекты, не больше 12, по часовой стрелке от
 * указателя сверху; меньше двух — добиваются пустыми серыми (по `sector_index` сервера они не выпадут).
 */
export function popupWheelSectors(raw) {
  const list = (Array.isArray(raw) ? raw : [])
    .filter((sector) => sector && typeof sector === 'object' && !Array.isArray(sector))
    .slice(0, POPUP_WHEEL_SECTORS_LIMIT)
    .map((sector, index) => ({
      id: popupStr(sector.id).trim() || `sector-${index}`,
      label: popupStr(sector.label),
      color: popupColorOr(sector.color, '#f97316'),
      prizeType: PRIZE_TYPES.indexOf(sector.prizeType) !== -1 ? sector.prizeType : 'text',
    }))
  for (let index = 0; list.length < POPUP_WHEEL_MIN_SECTORS; index += 1) {
    list.push({ id: `empty-${index}`, label: '', color: popupColorOr('#e5e7eb'), prizeType: 'none' })
  }
  return list
}

/** Свойства элемента `wheel` из стиля (умолчания — `Wheel::DEFAULTS` компилятора). */
export function popupWheelProps(style, texts, button) {
  return {
    sectors: popupWheelSectors(style.wheelSectors),
    size: Math.max(120, Math.min(560, popupNum(style.wheelSize, 280))),
    borderColor: popupColorOr(style.wheelBorderColor, '#ffffff'),
    pointerColor: popupColorOr(style.wheelPointerColor, '#111827'),
    buttonText: popupStr(style.wheelButtonText) || texts.spin,
    button,
    durationMs: Math.max(1000, popupNum(style.wheelSpinDurationMs, 4000)),
    resultTemplate: popupStr(style.wheelResultTemplate) || '{{wheel_prize}}',
    loseTemplate: popupStr(style.wheelLoseTemplate),
    requireForm: popupBool(style.wheelRequireForm) === true,
    errorText: texts.wheelError,
    noPrizesText: texts.wheelNoPrizes,
    formFirstText: texts.wheelFormFirst,
  }
}

/** Поворот диска (градусы по часовой), при котором сектор `index` стоит центром под указателем. */
export const popupWheelAngle = (index, count) => {
  const step = 360 / Math.max(1, count)
  return 360 - (index * step + step / 2)
}

/** Конечный поворот анимации: от текущего — ещё `POPUP_WHEEL_TURNS` оборотов и центр сектора. */
export const popupWheelTarget = (current, index, count) =>
  Math.floor((Number(current) || 0) / 360) * 360 + 360 * POPUP_WHEEL_TURNS + popupWheelAngle(index, count)

/** Промокод — витринная переменная: без `<`, `>`, `"`, `'`, `&` (`sanitizeVar` JS SDK). */
export const popupSanitizeVar = (value) => String(value === null || value === undefined ? '' : value).replace(/[<>"'&]/g, '')

/** Ждёт промис, но не дольше `timeout`; никогда не падает (`settleWithin` JS SDK). */
export function popupSettleWithin(promise, timeout) {
  return new Promise((resolve) => {
    const timer = setTimeout(resolve, timeout)
    const done = () => {
      clearTimeout(timer)
      resolve()
    }
    Promise.resolve(promise).then(done, done)
  })
}

/**
 * Состояние одного колеса показанного попапа. `spin()` — попытка на сервере:
 * `{ ok: true, spin: { sector_id, sector_index, prize_type, prize, repeat } }` или
 * `{ ok: false, reason: 'no_prizes' | 'form_required' | 'error' }`.
 *
 * Фазы: `idle` → `waiting` (кнопка заблокирована, колесо медленно крутится) → `spinning` (к сектору
 * за `durationMs`) → `done` (результат, кнопка остаётся заблокированной). Ошибка — снова `idle`;
 * 10 с без ответа — `late`: текст ошибки, кнопка активна, а ответ, пришедший до нового нажатия,
 * принимается без анимации. Ответ на прежнее нажатие после нового отбрасывается. `repeat` и
 * `sector_index: null` — без анимации.
 *
 * Снимок `state()`: `{ phase, request, message: { kind: 'result'|'error'|'locked', text } | null,
 * landing: { index: number|null, animate: boolean } | null, prize }`.
 *
 * @param {{ props: object, spin: () => Promise<object>, formSubmitted?: () => boolean,
 *           onPrize?: (prize: { prize: string, promo: boolean, spin: object }) => void,
 *           log?: (message: string) => void, timeout?: number }} options
 */
export function createPopupWheel({ props, spin, formSubmitted = () => true, onPrize = () => {}, log = () => {}, timeout = POPUP_WHEEL_TIMEOUT }) {
  let state = { phase: 'idle', request: 0, message: null, landing: null, prize: null }
  let waitTimer = null
  let finishTimer = null
  let disposed = false
  const listeners = new Set()

  const update = (patch) => {
    state = { ...state, ...patch }
    listeners.forEach((listener) => {
      try {
        listener(state)
      } catch (error) {
        log(`wheel listener failed: ${(error && error.message) || error}`)
      }
    })
  }
  const clearWait = () => {
    if (waitTimer !== null) clearTimeout(waitTimer)
    waitTimer = null
  }

  function finish(prize, promo, answer) {
    finishTimer = null
    if (disposed) return
    let text = (prize ? props.resultTemplate : props.loseTemplate) || ''
    if (promo && prize && !hasPromoCode(text, prize)) {
      // После разбора разметки PopupV3Text подставит код как обычный текст.
      text = text.trimEnd()
      text = text ? `${text}\n{{wheel_prize}}` : '{{wheel_prize}}'
    }
    update({ phase: 'done', message: { kind: 'result', text }, prize })
    onPrize({ prize, promo, spin: answer })
  }

  function answered(request, answer, animate) {
    if (disposed || request !== state.request) return
    const result = answer && typeof answer === 'object' ? answer : { ok: false, reason: 'error' }
    if (!result.ok) {
      // После таймаута ошибка уже показана; поздняя ошибка ничего не меняет.
      if (state.phase !== 'waiting') return
      clearWait()
      log(`wheel spin failed: ${result.reason || 'error'}`)
      // form_required (DEV-4972): событие формы ещё не дошло до сервера — общий текст, кнопка активна.
      const text = result.reason === 'no_prizes' ? props.noPrizesText : props.errorText
      update({ phase: 'idle', message: { kind: 'error', text } })
      return
    }
    if (state.phase !== 'waiting' && state.phase !== 'late') return
    clearWait()
    const data = result.spin && typeof result.spin === 'object' ? result.spin : {}
    const promo = data.prize_type === 'promo'
    const prize = promo ? popupSanitizeVar(data.prize).trim() : String(data.prize === null || data.prize === undefined ? '' : data.prize)
    const raw = data.sector_index
    const index = Number(raw)
    // Сектора прошлой попытки нет в колесе (перепубликация) — только результат.
    const known = raw !== null && raw !== undefined && raw !== '' && Number.isInteger(index) && index >= 0 && index < props.sectors.length
    const spins = known && animate && data.repeat !== true && state.phase === 'waiting'
    update({ phase: spins ? 'spinning' : state.phase, landing: { index: known ? index : null, animate: spins } })
    if (spins) finishTimer = setTimeout(() => finish(prize, promo, data), props.durationMs + 50)
    else finish(prize, promo, data)
  }

  return {
    state: () => state,

    /** @returns отписка */
    subscribe(listener) {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },

    /**
     * Нажатие «Крутить». `animate: false` («Уменьшить движение») — колесо встаёт на сектор сразу.
     * @returns {'spinning'|'locked'|'busy'}
     */
    press({ animate = true } = {}) {
      if (disposed || (state.phase !== 'idle' && state.phase !== 'late')) return 'busy'
      if (props.requireForm && !formSubmitted()) {
        update({ message: { kind: 'locked', text: props.formFirstText } })
        return 'locked'
      }
      const request = state.request + 1
      update({ phase: 'waiting', request, message: null, landing: null })
      clearWait()
      waitTimer = setTimeout(() => {
        waitTimer = null
        if (disposed || request !== state.request || state.phase !== 'waiting') return
        log('wheel spin: no answer in 10 s')
        update({ phase: 'late', message: { kind: 'error', text: props.errorText } })
      }, timeout)
      Promise.resolve()
        .then(spin)
        .then(
          (answer) => answered(request, answer, animate),
          (error) => answered(request, { ok: false, reason: 'error', error }, animate),
        )
      return 'spinning'
    },

    /** Попап закрыт: таймеры снимаются, поздний ответ ничего не делает. */
    dispose() {
      disposed = true
      clearWait()
      if (finishTimer !== null) clearTimeout(finishTimer)
      finishTimer = null
      listeners.clear()
    },
  }
}
