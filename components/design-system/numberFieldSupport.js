/**
 * Число в поле ввода (InputField, тип number) — чистая часть: разбор набранного, границы и шаг.
 * Значение поля — строка, как у остальных типов.
 */

/** Число из набранного; запятая — то же, что точка. Пусто и не число — `null`. */
export function parseFieldNumber(text) {
  const trimmed = String(text ?? '').trim().replace(',', '.')
  if (trimmed === '') return null
  const number = Number(trimmed)
  return Number.isFinite(number) ? number : null
}

/** Число в границах `min`…`max`; незаданная граница не действует. */
export function clampFieldNumber(number, { min, max } = {}) {
  let result = number
  if (Number.isFinite(min) && result < min) result = min
  if (Number.isFinite(max) && result > max) result = max
  return result
}

/**
 * Следующее число по кнопке: `direction` 1 или -1. Пустое поле считается от нуля, результат — в
 * границах; дробный шаг не копит ошибку двоичной дроби (0.1 + 0.2 — 0.3).
 */
export function stepFieldNumber(text, direction, { min, max, step = 1 } = {}) {
  const base = parseFieldNumber(text) ?? 0
  const delta = Number.isFinite(step) && step > 0 ? step : 1
  const decimals = Math.min(MAX_DECIMALS, Math.max(decimalsOf(base), decimalsOf(delta)))
  return clampFieldNumber(Number((base + direction * delta).toFixed(decimals)), { min, max })
}

/** Есть ли куда шагать: на границе кнопка выключена. Пустое поле и не число — есть. */
export function canStepFieldNumber(text, direction, { min, max } = {}) {
  const number = parseFieldNumber(text)
  if (number === null) return true
  if (direction < 0) return !(Number.isFinite(min) && number <= min)
  return !(Number.isFinite(max) && number >= max)
}

/** Набранное, приведённое к границам после ввода: число, если его надо поправить, иначе `null`. */
export function settleFieldNumber(text, limits) {
  const number = parseFieldNumber(text)
  if (number === null) return null
  const settled = clampFieldNumber(number, limits)
  return settled === number ? null : settled
}

const MAX_DECIMALS = 10

function decimalsOf(number) {
  const [, fraction = ''] = String(number).split('.')
  return /e/.test(String(number)) ? MAX_DECIMALS : fraction.length
}
