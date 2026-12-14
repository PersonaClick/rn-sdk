import { popupApplyRuntimeVariables } from './markup'

/**
 * Обратный отсчёт попапов v3 (элемент `countdown`, DEV-4954; контракт «Обратный отсчет»). Чистые
 * функции без React — формат и шаблон как у скрипта сайта (`design_compiler/runtime.rb`), их гоняют
 * тесты на фейковых часах; элемент рисует `PopupV3Countdown`.
 *
 * Конец отсчёта — только `style.countdownEndsAt` (ISO 8601 UTC от API v3, пересчитывается на каждый
 * ответ); сырое `countdownEndAt` редактора не разбирается. Время — по системным часам устройства,
 * как на сайте.
 */

export const POPUP_COUNTDOWN_FORMATS = Object.freeze(['dhms', 'dhm', 'hms', 'ms'])
/** Без конца отсчёта. */
export const POPUP_COUNTDOWN_NONE = '--:--:--'
const PLACEHOLDER_RE = /\{\{\s*campaign_end\s*\}\}/g

/** Конец отсчёта, мс: строка, которую разбирает `Date.parse`, иначе (`null`, пусто, мусор) — `null`. */
export function popupCountdownEndsAt(value) {
  if (typeof value !== 'string' || !value.trim()) return null
  const time = Date.parse(value.trim())
  return Number.isFinite(time) ? time : null
}

const pad = (n) => (n < 10 ? '0' : '') + n

/**
 * Оставшееся время `ms` по формату: без подписей — части с ведущим нулём через `:`
 * (`02:05:09:03`); с подписями — без нулей, каждая со своей подписью через пробел
 * (`2 дн 5 ч 9 мин 3 с`), пустая подпись — только число. Часы в `hms` и минуты в `ms` — в
 * остатке от старшей единицы, как на сайте. Прошедшее время — нули.
 *
 * @param {number} ms
 * @param {{ format?: string, showLabels?: boolean, labels?: { day?: string, hour?: string, minute?: string, second?: string } }} options
 */
export function formatPopupCountdown(ms, { format = 'dhms', showLabels = false, labels = {} } = {}) {
  const total = Math.max(0, Math.floor(ms / 1000))
  const days = Math.floor(total / 86400)
  const hours = Math.floor((total % 86400) / 3600)
  const mins = Math.floor((total % 3600) / 60)
  const secs = total % 60
  if (showLabels) {
    const part = (value, label) => (label ? `${value} ${label}` : String(value))
    if (format === 'ms') return [part(mins, labels.minute), part(secs, labels.second)].join(' ')
    if (format === 'hms') return [part(hours, labels.hour), part(mins, labels.minute), part(secs, labels.second)].join(' ')
    if (format === 'dhm') return [part(days, labels.day), part(hours, labels.hour), part(mins, labels.minute)].join(' ')
    return [part(days, labels.day), part(hours, labels.hour), part(mins, labels.minute), part(secs, labels.second)].join(' ')
  }
  if (format === 'ms') return `${pad(mins)}:${pad(secs)}`
  if (format === 'hms') return `${pad(hours)}:${pad(mins)}:${pad(secs)}`
  if (format === 'dhm') return `${pad(days)}:${pad(hours)}:${pad(mins)}`
  return `${pad(days)}:${pad(hours)}:${pad(mins)}:${pad(secs)}`
}

/**
 * Текст элемента в момент `now`: шаблон, где `{{campaign_end}}` — оставшееся время (без конца —
 * `--:--:--`), остальные витринные переменные — из `runtime`. Нет плейсхолдера — время через пробел
 * в конце (если конец есть, как на сайте); пустой шаблон — только время. Шаблон всегда текст.
 */
export function popupCountdownText(props, now, runtime) {
  const remaining = props.endsAt === null ? POPUP_COUNTDOWN_NONE : formatPopupCountdown(props.endsAt - now, props)
  const template = props.template || '{{campaign_end}}'
  const marked = template.replace(PLACEHOLDER_RE, '\u0000')
  let text = popupApplyRuntimeVariables(marked, runtime).split('\u0000').join(remaining)
  if (marked === template && props.endsAt !== null) text += ` ${remaining}`
  return text
}

/** Отсчёт этого элемента закрывает попап в момент `now`: закрытие по окончании и конец наступил. */
export const popupCountdownCloses = (props, now) => props.closeOnEnd && props.endsAt !== null && now >= props.endsAt

/** Элементы модели рендера (строки и ячейки или старый дизайн без строк). */
const modelElements = (model) =>
  model.free || [].concat(...(model.rows || []).map((row) => [].concat(...row.cells.map((cell) => cell.elements))))

/**
 * Попап, у которого отсчёт закончился до показа, не показывается: есть видимый `countdown` с
 * закрытием по окончании и конец наступил.
 */
export function popupCountdownExpired(model, now) {
  if (!model) return false
  return modelElements(model).some((element) => element.type === 'countdown' && element.visible !== false && popupCountdownCloses(element.props, now))
}
