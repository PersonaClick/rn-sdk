import { popupStr } from './values'

/**
 * Карусель попапов v3 (элемент `slide`, DEV-4953; контракт «Карусель»). Чистые функции без React:
 * разбор слайдов, кнопка слайда, переключение и свайп — их гоняют тесты; ленту рисует
 * `PopupV3Carousel`.
 *
 * - Стрелки и автопрокрутка идут по кругу; свайп на краях не зацикливается.
 * - Автопрокрутка выключается после первого ручного переключения: свайп, стрелка, точка, «Далее».
 * - «Далее» на последнем слайде ничего не делает (и автопрокрутку не трогает), как на сайте.
 */

export const POPUP_CAROUSEL_MAX_SLIDES = 12
/** Свайп листает, если сдвиг больше, pt (и больше вертикального). */
export const POPUP_CAROUSEL_SWIPE = 40
export const POPUP_CAROUSEL_BUTTON_ACTIONS = Object.freeze(['link', 'next', 'close'])

/** Только исходные размеры картинки, без зависимости от измеренной высоты ленты. */
export function popupCarouselHeight(width, source, fallback) {
  if (![width, source?.width, source?.height].every((n) => Number.isFinite(n) && n > 0)) return fallback
  const height = (width * source.height) / source.width
  return Number.isFinite(height) ? Math.max(80, height) : fallback
}

/**
 * Ссылка карусели: только безопасные схемы. Как у кнопок (`popupSafeLink`: без `javascript:`,
 * `data:`, `vbscript:`), и ещё без `file:`. http(s), mailto, tel, относительные и схемы приложения
 * (платформенные ссылки из переменных дизайна) остаются.
 */
export function popupCarouselLink(value) {
  const link = popupStr(value).trim()
  if (!link) return null
  // eslint-disable-next-line no-control-regex
  const scheme = link.replace(/[\u0000- \u007f]/g, '').toLowerCase()
  return /^(javascript|data|vbscript|file):/.test(scheme) ? null : link
}

/**
 * Кнопка слайда: `{ action, text, href }` или `null` (нет текста; ссылка без адреса). У `link`
 * (по умолчанию и при неизвестном действии) адрес — `buttonHref`, пустой — ссылка слайда.
 */
export function popupCarouselButton(slide) {
  const text = popupStr(slide.buttonText).trim()
  if (!text) return null
  const action = POPUP_CAROUSEL_BUTTON_ACTIONS.indexOf(slide.buttonAction) !== -1 ? slide.buttonAction : 'link'
  if (action !== 'link') return { action, text, href: null }
  const href = popupCarouselLink(slide.buttonHref) || slide.linkHref
  return href ? { action, text, href } : null
}

/** Слайды из `style.slides`: объекты, не больше 12, в порядке массива. */
export function popupCarouselSlides(raw, safeImageUrl) {
  return (Array.isArray(raw) ? raw : [])
    .filter((slide) => slide && typeof slide === 'object' && !Array.isArray(slide))
    .slice(0, POPUP_CAROUSEL_MAX_SLIDES)
    .map((slide) => {
      const base = {
        imageUrl: safeImageUrl(slide.imageUrl),
        imageAlt: popupStr(slide.imageAlt),
        message: popupStr(slide.message).trim(),
        linkHref: popupCarouselLink(slide.linkHref),
      }
      return { ...base, button: popupCarouselButton({ ...slide, linkHref: base.linkHref }) }
    })
}

/** Состояние ленты: текущий слайд и идёт ли автопрокрутка. */
export const popupCarouselInitial = (autoplay, count) => ({ index: 0, autoplay: autoplay === true && count > 1 })

/**
 * Переключение ленты из `count` слайдов:
 * - `{ type: 'auto' }` — следующий по кругу, пока автопрокрутка идёт;
 * - `{ type: 'arrow', step: ±1 }` — по кругу;
 * - `{ type: 'dot', index }` — на слайд;
 * - `{ type: 'swipe', step: ±1 }` — без зацикливания;
 * - `{ type: 'next' }` — «Далее»: следующий, на последнем ничего.
 * Всё, кроме `auto`, — ручное и выключает автопрокрутку.
 */
export function popupCarouselReduce(state, action, count) {
  if (count < 1) return state
  const wrap = (index) => ((index % count) + count) % count
  switch (action.type) {
    case 'auto':
      return state.autoplay ? { ...state, index: wrap(state.index + 1) } : state
    case 'arrow':
      return { index: wrap(state.index + (action.step < 0 ? -1 : 1)), autoplay: false }
    case 'dot': {
      const index = Math.max(0, Math.min(count - 1, Math.trunc(Number(action.index) || 0)))
      return { index, autoplay: false }
    }
    case 'swipe': {
      const index = state.index + (action.step < 0 ? -1 : 1)
      return index < 0 || index >= count ? state : { index, autoplay: false }
    }
    case 'next':
      return state.index < count - 1 ? { index: state.index + 1, autoplay: false } : state
    default:
      return state
  }
}

/** Свайп по ленте: `1` — к следующему (влево), `-1` — к предыдущему, `0` — не листает. */
export function popupCarouselSwipe(dx, dy) {
  if (Math.abs(dx) <= POPUP_CAROUSEL_SWIPE || Math.abs(dx) < Math.abs(dy)) return 0
  return dx < 0 ? 1 : -1
}
