import { Easing } from 'react-native'
import { toDecimal } from './storySupport'

/**
 * Оформление слайда сторис v3 (DEV-4948, `stories-appearance` JS SDK; контракт — dashboard-v8
 * docs/architecture/stories/appearance.md): затемнение фона, анимация появления элементов
 * `text_block` / `button` / `poll` и рамка кнопки. Границы значений — те же, что в контракте и JS
 * SDK: при их изменении правятся все места.
 */

export const STORY_ANIMATIONS = Object.freeze(['fade', 'slide_up', 'slide_down', 'slide_left', 'slide_right', 'zoom'])

/** Фон, постер и видео заполняют кадр с центральной обрезкой только по явному запросу v3. */
export const storyBackgroundFit = (slide, v3) => (v3 && slide?.background_fit === 'cover' ? 'cover' : 'contain')

const COLOR_FORMAT = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i
export const STORY_ANIMATION_DELAY_MAX = 10000
export const STORY_ANIMATION_DURATION_MIN = 100
export const STORY_ANIMATION_DURATION_MAX = 3000
export const STORY_ANIMATION_DURATION_DEFAULT = 500
export const STORY_BUTTON_BORDER_RADIUS_MAX = 28
/** Скругление кнопки по теме ЛК — для значения `border_radius`, которое не число. */
const STORY_BUTTON_BORDER_RADIUS_THEME = 8
export const STORY_BUTTON_BORDER_WIDTH_MAX = 4
/** Сдвиг `slide_*`, pt, и начальный масштаб `zoom`. */
export const STORY_ANIMATION_SHIFT = 32
export const STORY_ANIMATION_ZOOM = 0.8
/** CSS `ease-out`. */
export const STORY_ANIMATION_EASING = Easing.bezier(0, 0, 0.58, 1)
/** Вертикальное поле кнопки LG кита: рамка рисуется за его счёт, высота кнопки не растёт. */
const BUTTON_PADDING_VERTICAL = 8

const clamp = (value, min, max, fallback) => {
  const number = typeof value === 'number' || typeof value === 'string' ? toDecimal(value) : null
  return number !== null && Number.isFinite(number) ? Math.min(Math.max(Math.round(number), min), max) : fallback
}

/**
 * Цвет слоя затемнения `overlay` слайда — `rgba(…)` с `opacity / 100`; без затемнения (нет ключа,
 * прозрачность 0) — `null`. Цвет не hex — чёрный, как в JS SDK.
 */
export function storyOverlayColor(overlay) {
  if (!overlay || typeof overlay !== 'object') return null
  const opacity = clamp(overlay.opacity, 0, 100, 0)
  if (opacity === 0) return null
  const color = COLOR_FORMAT.test(String(overlay.color)) ? String(overlay.color).slice(1) : '000000'
  const hex = color.length === 3 ? color.split('').map((char) => char + char).join('') : color
  const [r, g, b] = [0, 2, 4].map((start) => parseInt(hex.slice(start, start + 2), 16))
  return `rgba(${r}, ${g}, ${b}, ${opacity / 100})`
}

/**
 * Анимация появления элемента: `{ type, delay, duration }` (мс) или `null` — элемент виден сразу
 * (нет ключа или вид неизвестен). Задержка 0–10000, длительность 100–3000 (по умолчанию 500).
 */
export function storyElementAnimation(element) {
  const type = element && element.animation
  if (!type || !STORY_ANIMATIONS.includes(type)) return null
  return {
    type,
    delay: clamp(element.animation_delay, 0, STORY_ANIMATION_DELAY_MAX, 0),
    duration: clamp(
      element.animation_duration,
      STORY_ANIMATION_DURATION_MIN,
      STORY_ANIMATION_DURATION_MAX,
      STORY_ANIMATION_DURATION_DEFAULT,
    ),
  }
}

/** Начальное состояние анимации: прозрачность 0 и сдвиг или масштаб. */
export function storyAnimationStart(type) {
  const from = { opacity: 0, translateX: 0, translateY: 0, scale: 1 }
  if (type === 'slide_up') from.translateY = STORY_ANIMATION_SHIFT
  else if (type === 'slide_down') from.translateY = -STORY_ANIMATION_SHIFT
  else if (type === 'slide_left') from.translateX = STORY_ANIMATION_SHIFT
  else if (type === 'slide_right') from.translateX = -STORY_ANIMATION_SHIFT
  else if (type === 'zoom') from.scale = STORY_ANIMATION_ZOOM
  return from
}

/**
 * Состояние элемента через `elapsedMs` от старта слайда: до задержки — начальное, потом ease-out к
 * обычному за `duration`.
 */
export function storyAnimationFrame(animation, elapsedMs) {
  const done = { opacity: 1, translateX: 0, translateY: 0, scale: 1 }
  if (!animation) return done
  const from = storyAnimationStart(animation.type)
  const t = Math.min(1, Math.max(0, (elapsedMs - animation.delay) / animation.duration))
  const k = STORY_ANIMATION_EASING(t)
  const at = (start, end) => start + (end - start) * k
  return {
    opacity: at(from.opacity, 1),
    translateX: at(from.translateX, 0),
    translateY: at(from.translateY, 0),
    scale: at(from.scale, 1),
  }
}

/**
 * Стиль Animated.View элемента по часам слайда `elapsed` (Animated.Value, мс от старта слайда): часы
 * стоят на паузе слайда и до загрузки фона — стоит и анимация; новый показ слайда начинает её
 * заново. Без анимации — `null`.
 *
 * @param {{ type: string, delay: number, duration: number } | null} animation
 * @param {import('react-native').Animated.Value} elapsed
 */
export function storyAnimationStyle(animation, elapsed) {
  if (!animation || !elapsed) return null
  const from = storyAnimationStart(animation.type)
  const range = (start, end) =>
    elapsed.interpolate({
      inputRange: [animation.delay, animation.delay + animation.duration],
      outputRange: [start, end],
      easing: STORY_ANIMATION_EASING,
      extrapolate: 'clamp',
    })
  const transform = []
  if (from.translateX) transform.push({ translateX: range(from.translateX, 0) })
  if (from.translateY) transform.push({ translateY: range(from.translateY, 0) })
  if (from.scale !== 1) transform.push({ scale: range(from.scale, 1) })
  return { opacity: range(from.opacity, 1), ...(transform.length ? { transform } : null) }
}

/**
 * Скругление и рамка кнопки слайда — стиль поверх кнопки кита. `border_radius` 0–28 (нет — как у
 * кита); рамка — `border_width` 1–4 вместе с hex `border_color`, иначе её нет. Рамка рисуется внутри:
 * вертикальное поле кнопки меньше на её толщину. Без ключей — `null`.
 */
export function storyButtonBorder(element) {
  if (!element) return null
  const style = {}
  if (typeof element.border_radius === 'number') {
    style.borderRadius = clamp(element.border_radius, 0, STORY_BUTTON_BORDER_RADIUS_MAX, STORY_BUTTON_BORDER_RADIUS_THEME)
  }
  const width = clamp(element.border_width, 0, STORY_BUTTON_BORDER_WIDTH_MAX, 0)
  if (width > 0 && COLOR_FORMAT.test(String(element.border_color))) {
    style.borderWidth = width
    style.borderColor = element.border_color
    style.paddingVertical = Math.max(0, BUTTON_PADDING_VERTICAL - width)
  }
  return Object.keys(style).length ? style : null
}
