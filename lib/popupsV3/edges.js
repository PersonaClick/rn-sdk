import { popupMarkupSpans, popupSpansText } from './markup'

/**
 * Боттомшит и тост (DEV-4952): свайп-закрытие и автоскрытие тоста. Чистые функции и таймер без
 * React — их гоняют тесты на фейковых часах; жесты и анимацию рисует слой (`PopupV3Edge`).
 *
 * Пороги свайпа — как у сайта (контракт, «Боттомшит и тост»): закрывает смещение больше
 * min(80, четверть высоты рамки) или быстрый свайп — больше 30 и быстрее 0,5 pt/мс; иначе рамка
 * возвращается пружиной.
 */

export const POPUP_SWIPE_DISTANCE = 80
export const POPUP_SWIPE_SHARE = 0.25
export const POPUP_SWIPE_FAST_DISTANCE = 30
export const POPUP_SWIPE_FAST_SPEED = 0.5
/** Сдвиг, после которого ось жеста зафиксирована, pt. */
export const POPUP_GESTURE_SLOP = 8

/** К какому краю свайп закрывает попап: боттомшит — вниз, тост — к своему краю; иначе `null`. */
export function popupSwipeDirection(popup) {
  if (!popup) return null
  if (popup.layout === 'bottom_sheet') return 'down'
  if (popup.layout === 'toast') return popup.placement === 'top' ? 'up' : 'down'
  return null
}

/** Смещение рамки в сторону закрытия (не меньше 0): рамка идёт за пальцем только туда. */
export const popupSwipeShift = (dy, direction) => Math.max(0, direction === 'up' ? -dy : dy)

/**
 * Закрывает ли свайп: смещение `shift` (pt) рамки высотой `frameHeight` за `durationMs` от начала.
 */
export function popupSwipeCloses(shift, frameHeight, durationMs) {
  const limit = frameHeight > 0 ? Math.min(POPUP_SWIPE_DISTANCE, frameHeight * POPUP_SWIPE_SHARE) : POPUP_SWIPE_DISTANCE
  if (shift > limit) return true
  return shift > POPUP_SWIPE_FAST_DISTANCE && shift / Math.max(1, durationMs) > POPUP_SWIPE_FAST_SPEED
}

/**
 * Ось жеста по первому заметному сдвигу: `'x'`, `'y'` или `null` (ещё не сдвинулся). Горизонтальный
 * жест (лента карусели) не начинает свайп-закрытие.
 */
export function popupGestureAxis(dx, dy, slop = POPUP_GESTURE_SLOP) {
  if (Math.abs(dx) < slop && Math.abs(dy) < slop) return null
  return Math.abs(dx) > Math.abs(dy) ? 'x' : 'y'
}

/**
 * Докручено ли содержимое рамки до края закрытия: вниз — до начала, вверх — до конца. Не
 * прокручивается — всегда да. `scroll` — `{ offset, viewport, content }`.
 */
export function popupScrollAtEdge(scroll, direction) {
  if (!scroll || !(scroll.content > scroll.viewport + 0.5)) return true
  // До первого onScroll рамка уже измерена, содержимое ещё в начале.
  const offset = scroll.offset ?? 0
  if (direction === 'down') return offset <= 0
  return offset + scroll.viewport >= scroll.content - 1
}

/**
 * Таймер автоскрытия тоста: через `seconds` с зовёт `onHide`. Пока есть хоть одна причина паузы
 * (палец на тосте — `touch`, фокус в поле — `focus`), стоит; потом идёт оставшееся время.
 * `seconds` 0 — не скрывает.
 *
 * @param {{ seconds: number, onHide: () => void, now?: () => number }} options
 */
export function createPopupAutoHide({ seconds, onHide, now = () => Date.now() }) {
  let left = Math.max(0, seconds) * 1000
  let timer = null
  let startedAt = 0
  let done = left === 0
  let running = false
  const pauses = new Set()

  const run = () => {
    if (done || !running || timer !== null || pauses.size) return
    startedAt = now()
    timer = setTimeout(() => {
      timer = null
      done = true
      onHide()
    }, left)
  }
  const halt = () => {
    if (timer === null) return
    clearTimeout(timer)
    timer = null
    left = Math.max(0, left - (now() - startedAt))
  }

  return {
    /** Тост на экране: отсчёт пошёл. */
    start() {
      running = true
      run()
    },
    pause(reason) {
      pauses.add(reason)
      halt()
    },
    resume(reason) {
      pauses.delete(reason)
      run()
    },
    /** Тост закрыт: таймер больше не сработает. */
    stop() {
      halt()
      done = true
    },
    /** Осталось, мс (для тестов и отладки). */
    remaining() {
      return timer === null ? left : Math.max(0, left - (now() - startedAt))
    },
    get paused() {
      return pauses.size > 0
    },
  }
}

/**
 * Текст попапа для скринридера (тост объявляется при показе): тексты и кнопки модели по порядку,
 * без разметки, через перевод строки.
 */
export function popupModelText(model) {
  if (!model) return ''
  const elements = model.free || [].concat(...(model.rows || []).map((row) => [].concat(...row.cells.map((cell) => cell.elements))))
  return elements
    .filter((element) => element.visible !== false)
    .map((element) => {
      const props = element.props || {}
      if (element.type === 'text' || element.type === 'box') return popupSpansText(popupMarkupSpans(props.message || ''))
      if (element.type === 'button') return popupSpansText(popupMarkupSpans(props.text || ''))
      return ''
    })
    .map((text) => text.trim())
    .filter(Boolean)
    .join('\n')
}
