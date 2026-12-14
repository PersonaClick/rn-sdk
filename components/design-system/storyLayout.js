import { toDecimal } from './storySupport'

/**
 * Свободная раскладка слайда сторис v3 (DEV-4949, `stories-layout` JS SDK; контракт —
 * docs/architecture/stories/free_layout.md в dashboard-v8). Чистая логика без React: признак раскладки,
 * рамки элементов, место холста в окне и картинка `image`. Рисует холст StoryCanvas.
 *
 * Холст — прямоугольник 9:16, вписанный в окно плеера (contain) и выровненный по центру. Он свёрстан в
 * эталонном размере 400×711 и масштабируется целиком (`scale = ширина холста / 400`), как в JS SDK:
 * все размеры элементов (кегль, поля, скругления, рамки) растут вместе с ним, и раскладка не плывёт на
 * экранах других пропорций. Фон, затемнение и подложка — на всё окно, как раньше.
 */

/** `layout` слайда свободной раскладки. Без ключа слайд рисуется как раньше. */
export const STORY_FREE_LAYOUT = 2

/** Эталонный размер холста, px (не 711,11: так считают ЛК и JS SDK). */
export const STORY_CANVAS_WIDTH = 400
export const STORY_CANVAS_HEIGHT = 711

/** Наименьшие ширина и высота рамки, % холста. */
const FRAME_MIN_SIZE = 2
const IMAGE_FITS = ['contain', 'cover']
/** Наибольшее скругление картинки, px холста 400. */
export const STORY_IMAGE_BORDER_RADIUS_MAX = 200

/** Элементы, высота которых — по содержимому: у их рамки нет `h`. */
const AUTO_HEIGHT = ['text_block', 'poll', 'widget']
/** Элементы, которые свободная раскладка кладёт на холст по рамке. */
const PLACED = ['text_block', 'poll', 'widget', 'button', 'products', 'image']

const clamp = (value, min, max) => Math.min(Math.max(value, min), max)
const number = (value) => (typeof value === 'number' && Number.isFinite(value) ? value : null)

/** Слайд в свободной раскладке. */
export const isFreeLayoutSlide = (slide) => !!slide && toDecimal(slide.layout) === STORY_FREE_LAYOUT

/** Высота элемента — по содержимому (текст, опрос, виджет). */
export const isAutoHeightElement = (element) => !!element && AUTO_HEIGHT.includes(element.type)

/**
 * Рамка элемента на холсте, % холста: `{ x, y, w, h? }`, или `null` — рамки нет или она битая (тогда
 * элемент рисуется как раньше). Как `frameOf` JS SDK: ширина и высота не меньше 2 % и не больше 100 %,
 * рамка не выходит за холст. `auto` — высота по содержимому, `h` не нужна.
 */
export function storyElementFrame(element, auto = isAutoHeightElement(element)) {
  const frame = element && element.frame
  if (!frame || typeof frame !== 'object') return null
  const keys = auto ? ['x', 'y', 'w'] : ['x', 'y', 'w', 'h']
  if (keys.some((key) => number(frame[key]) === null)) return null
  const w = clamp(frame.w, FRAME_MIN_SIZE, 100)
  const x = clamp(frame.x, 0, 100 - w)
  if (auto) return { x, y: clamp(frame.y, 0, 100 - FRAME_MIN_SIZE), w }
  const h = clamp(frame.h, FRAME_MIN_SIZE, 100)
  return { x, y: clamp(frame.y, 0, 100 - h), w, h }
}

/**
 * Место холста в окне `width × height`: вписанный 9:16 по центру (`left`, `top`, `width`, `height`) и
 * масштаб эталонного размера (`scale`). Окно не измерено — всё 0.
 */
export function storyCanvasRect(width, height) {
  if (!(width > 0) || !(height > 0)) return { left: 0, top: 0, width: 0, height: 0, scale: 0 }
  const scale = Math.min(width / STORY_CANVAS_WIDTH, height / STORY_CANVAS_HEIGHT)
  const fitted = { width: STORY_CANVAS_WIDTH * scale, height: STORY_CANVAS_HEIGHT * scale }
  return { left: (width - fitted.width) / 2, top: (height - fitted.height) / 2, ...fitted, scale }
}

/**
 * Стиль вью холста 400×711 в окне `width × height`: масштаб — вокруг центра вью (так в RN по
 * умолчанию), поэтому вью стоит центром в центре окна. Окно не измерено — `null`.
 */
export function storyCanvasStyle(width, height) {
  const rect = storyCanvasRect(width, height)
  if (!(rect.scale > 0)) return null
  return {
    position: 'absolute',
    left: (width - STORY_CANVAS_WIDTH) / 2,
    top: (height - STORY_CANVAS_HEIGHT) / 2,
    width: STORY_CANVAS_WIDTH,
    height: STORY_CANVAS_HEIGHT,
    transform: [{ scale: rect.scale }],
  }
}

/** Положение элемента на холсте по рамке: проценты холста; у элементов без `h` высота по содержимому. */
export function storyFrameStyle(frame) {
  const style = { position: 'absolute', left: `${frame.x}%`, top: `${frame.y}%`, width: `${frame.w}%` }
  if (frame.h !== undefined) style.height = `${frame.h}%`
  return style
}

/**
 * Картинка элемента `image` (`createImage` JS SDK): `{ uri, fit, borderRadius }` или `null` — ссылки
 * http(s) нет. `fit` — `contain` (по умолчанию) или `cover`; скругление — px холста 400, целое 0–200.
 */
export function storyImageElement(element) {
  const src = element && typeof element.src === 'string' ? element.src.trim() : ''
  if (!/^https?:\/\//i.test(src)) return null
  const fit = IMAGE_FITS.includes(String(element.fit)) ? String(element.fit) : 'contain'
  const radius = number(element.border_radius)
  return { uri: src, fit, borderRadius: radius && radius > 0 ? clamp(Math.round(radius), 0, STORY_IMAGE_BORDER_RADIUS_MAX) : 0 }
}

/**
 * Раскладка элементов слайда: `layers` — элементы на холсте по порядку слоёв (первый снизу), каждый
 * `{ element, frame, index }`; `flow` — слайд с остальными элементами, их рисует вертикальная раскладка
 * как раньше (элементы без рамки и незнакомых типов). Не свободная раскладка или слайд товара
 * (`product`, у него своя вёрстка кита) — холста нет: `layers` пустой, `flow` — сам слайд.
 */
export function storySlideLayout(slide) {
  const elements = slide && Array.isArray(slide.elements) ? slide.elements : []
  const product = elements.some((el) => el && el.type === 'product' && (el.item || el.product))
  if (!isFreeLayoutSlide(slide) || product) return { canvas: false, layers: [], flow: slide }
  const layers = []
  const rest = []
  elements.forEach((element, index) => {
    const frame = element && PLACED.includes(element.type) ? storyElementFrame(element) : null
    if (frame) layers.push({ element, frame, index })
    else rest.push(element)
  })
  return { canvas: true, layers, flow: rest.length === elements.length ? slide : { ...slide, elements: rest } }
}
