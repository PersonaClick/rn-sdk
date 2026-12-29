import { normalizePopupDesign } from '../lib/popupsV3/design'
import {
  POPUP_CAROUSEL_MAX_SLIDES,
  popupCarouselButton,
  popupCarouselHeight,
  popupCarouselInitial,
  popupCarouselLink,
  popupCarouselReduce,
  popupCarouselSwipe,
} from '../lib/popupsV3/carousel'
import { popupImageUrls } from '../lib/popupsV3/preload'
import { popupTexts } from '../lib/popupsV3/texts'

// Попапы v3, карусель (элемент `slide`, DEV-4953): разбор стиля и слайдов, кнопки слайда и их
// ссылки, безопасные схемы, переключение (стрелки и автопрокрутка по кругу, свайп без
// зацикливания, ручное выключает автопрокрутку, «Далее» на последнем ничего не делает).

const RU = popupTexts('ru')

const slideOf = (style, { os = 'android', variables = {} } = {}) => {
  const skipped = []
  const model = normalizePopupDesign(
    {
      rows: [{ id: 'r', columns: [100], cells: [{}] }],
      elements: [{ id: 's', type: 'slide', rowId: 'r', partIndex: 0, style }],
      variables,
    },
    { os, texts: RU, onSkip: (entry) => skipped.push(entry) },
  )
  return { element: model.rows[0].cells[0].elements[0], skipped, model }
}

describe('Popups v3 carousel — the model', () => {
  test('auto height is opt-in, with a fixed fallback even for invalid native measurements', () => {
    const props = (slideAutoHeight) => slideOf({ slides: [{}], slideAutoHeight, slideHeight: 210 }).element.props
    expect(props(true)).toMatchObject({ autoHeight: true, height: 210 })
    for (const flag of [false, undefined, null, 'true', 1]) expect(props(flag).autoHeight).toBe(false)
    for (const value of [0, -1, NaN, Infinity, '320', undefined]) {
      expect(popupCarouselHeight(value, { width: 320, height: 400 }, 210)).toBe(210)
      expect(popupCarouselHeight(320, { width: value, height: 400 }, 210)).toBe(210)
      expect(popupCarouselHeight(320, { width: 320, height: value }, 210)).toBe(210)
    }
    expect(popupCarouselHeight(321, { width: 320, height: 400 }, 210)).toBe(401.25)
  })

  test('a known element now: not skipped; defaults of the editor and the compiler', () => {
    const { element, skipped } = slideOf({ slides: [{ message: 'Один' }, { message: 'Два' }] })
    expect(skipped).toEqual([])
    expect(element).toMatchObject({ type: 'slide', visible: true, stretch: true, link: null })
    expect(element.box).toMatchObject({ bgColor: '#00000000', borderWidth: 0, paddingX: 0, paddingY: 0, shadow: null })
    expect(element.props).toMatchObject({
      height: 220,
      autoplay: true,
      intervalMs: 4000,
      showArrows: true,
      showDots: true,
      fit: 'cover',
      bgColor: '#0f172aff',
      textColor: '#ffffffff',
      radius: 12,
      borderWidth: 0,
      borderColor: '#e2e8f0ff',
      message: { align: 'center', fontSize: 16, fontWeight: 600, lineHeight: 1.35 },
      button: { bgColor: '#ffffffff', textColor: '#0f172aff', radius: 10 },
    })
  })

  test('limits: height ≥ 80, interval ≥ 1000, up to 12 slides of objects in order', () => {
    const slides = [null, 'x', [], ...Array.from({ length: 14 }, (v, i) => ({ message: `S${i}` }))]
    const { element } = slideOf({ slides, slideHeight: 40, slideIntervalMs: '300', imageObjectFit: 'contain', messageAlign: 'left', messageFontSize: 20 })
    expect(element.props.slides).toHaveLength(POPUP_CAROUSEL_MAX_SLIDES)
    expect(element.props.slides.map((slide) => slide.message).slice(0, 2)).toEqual(['S0', 'S1'])
    expect(element.props).toMatchObject({ height: 80, intervalMs: 1000, fit: 'contain', message: { align: 'left', fontSize: 20 } })
  })

  test('one slide: no arrows, dots or autoplay; no slides — not drawn; flags off', () => {
    expect(slideOf({ slides: [{ message: 'Один' }] }).element.props).toMatchObject({ autoplay: false, showArrows: false, showDots: false })
    expect(slideOf({ slides: [] }).element.visible).toBe(false)
    expect(slideOf({}).element.visible).toBe(false)
    const off = slideOf({ slides: [{}, {}], slideAutoplay: false, slideShowArrows: 'false', slideShowDots: false }).element.props
    expect(off).toMatchObject({ autoplay: false, showArrows: false, showDots: false })
  })

  test('slide fields: image only http(s), alt, message, link; variables and platform links', () => {
    const { element } = slideOf(
      {
        slides: [
          { imageUrl: 'https://cdn.example.com/1.jpg', imageAlt: 'Первый', message: ' Текст ', linkHref: '{{app_link}}' },
          { imageUrl: 'ftp://x/2.jpg', linkHref: 'javascript:alert(1)' },
        ],
      },
      { os: 'android', variables: { app_link: 'https://example.com', app_link_android: 'shop://catalog' } },
    )
    expect(element.props.slides[0]).toMatchObject({ imageUrl: 'https://cdn.example.com/1.jpg', imageAlt: 'Первый', message: 'Текст', linkHref: 'shop://catalog' })
    expect(element.props.slides[1]).toMatchObject({ imageUrl: null, linkHref: null, button: null })
  })

  test('slide images are preloaded', () => {
    expect(popupImageUrls({ elements: [{ type: 'slide', style: { slides: [{ imageUrl: 'https://a/1.jpg' }, { imageUrl: 'https://a/2.jpg' }] } }] })).toEqual([
      'https://a/1.jpg',
      'https://a/2.jpg',
    ])
  })
})

describe('Popups v3 carousel — the slide button and links', () => {
  test('link: buttonHref, empty — the slide link, none at all — no button; unknown action is link', () => {
    expect(popupCarouselButton({ buttonText: 'Купить', buttonHref: 'https://a/b' })).toEqual({ action: 'link', text: 'Купить', href: 'https://a/b' })
    expect(popupCarouselButton({ buttonText: 'Купить', buttonAction: 'link', buttonHref: ' ', linkHref: 'https://a/slide' })).toEqual({
      action: 'link',
      text: 'Купить',
      href: 'https://a/slide',
    })
    expect(popupCarouselButton({ buttonText: 'Купить', buttonAction: 'link' })).toBeNull()
    expect(popupCarouselButton({ buttonText: 'Купить', buttonAction: 'jump', buttonHref: 'tel:+700' })).toMatchObject({ action: 'link', href: 'tel:+700' })
    // Опасный адрес кнопки — как пустой: берётся ссылка слайда.
    expect(popupCarouselButton({ buttonText: 'Купить', buttonHref: 'data:text/html,x', linkHref: 'https://a/slide' }).href).toBe('https://a/slide')
  })

  test('next and close need no address; an empty text — no button', () => {
    expect(popupCarouselButton({ buttonText: 'Далее', buttonAction: 'next' })).toEqual({ action: 'next', text: 'Далее', href: null })
    expect(popupCarouselButton({ buttonText: 'Готово', buttonAction: 'close' })).toEqual({ action: 'close', text: 'Готово', href: null })
    expect(popupCarouselButton({ buttonText: '  ', buttonAction: 'close' })).toBeNull()
  })

  test('safe schemes only: http(s), mailto, tel, relative, app schemes; not javascript, data, vbscript, file', () => {
    ;['https://a.b/c', 'http://a', 'mailto:a@b.c', 'tel:+7000', '/sale', 'shop://catalog/1'].forEach((link) => expect(popupCarouselLink(link)).toBe(link))
    ;['javascript:alert(1)', ' JavaScript:alert(1)', 'java\tscript:x', 'data:text/html,x', 'vbscript:x', 'file:///etc/passwd', 'FILE://x', '', null].forEach((link) =>
      expect(popupCarouselLink(link)).toBeNull(),
    )
  })
})

describe('Popups v3 carousel — switching', () => {
  const run = (actions, count = 3, autoplay = true) => actions.reduce((state, action) => popupCarouselReduce(state, action, count), popupCarouselInitial(autoplay, count))

  test('autoplay goes round', () => {
    expect(run([{ type: 'auto' }, { type: 'auto' }])).toEqual({ index: 2, autoplay: true })
    expect(run([{ type: 'auto' }, { type: 'auto' }, { type: 'auto' }])).toEqual({ index: 0, autoplay: true })
    expect(run([{ type: 'auto' }], 3, false)).toEqual({ index: 0, autoplay: false })
    expect(popupCarouselInitial(true, 1).autoplay).toBe(false)
  })

  test('arrows go round and stop autoplay', () => {
    expect(run([{ type: 'arrow', step: -1 }])).toEqual({ index: 2, autoplay: false })
    expect(run([{ type: 'arrow', step: 1 }, { type: 'arrow', step: 1 }, { type: 'arrow', step: 1 }])).toEqual({ index: 0, autoplay: false })
    expect(run([{ type: 'arrow', step: 1 }, { type: 'auto' }])).toEqual({ index: 1, autoplay: false })
  })

  test('the swipe does not wrap at the edges; at the edge it does not stop autoplay', () => {
    expect(run([{ type: 'swipe', step: -1 }])).toEqual({ index: 0, autoplay: true })
    expect(run([{ type: 'swipe', step: 1 }, { type: 'swipe', step: 1 }, { type: 'swipe', step: 1 }])).toEqual({ index: 2, autoplay: false })
    expect(run([{ type: 'swipe', step: 1 }, { type: 'swipe', step: -1 }])).toEqual({ index: 0, autoplay: false })
  })

  test('dots jump and stop autoplay; «next» moves on, does nothing on the last', () => {
    expect(run([{ type: 'dot', index: 2 }])).toEqual({ index: 2, autoplay: false })
    expect(run([{ type: 'dot', index: 9 }])).toEqual({ index: 2, autoplay: false })
    expect(run([{ type: 'next' }])).toEqual({ index: 1, autoplay: false })
    expect(run([{ type: 'auto' }, { type: 'auto' }, { type: 'next' }])).toEqual({ index: 2, autoplay: true })
  })

  test('a horizontal swipe longer than 40 and longer than the vertical one', () => {
    expect(popupCarouselSwipe(-41, 10)).toBe(1)
    expect(popupCarouselSwipe(41, 10)).toBe(-1)
    expect(popupCarouselSwipe(40, 0)).toBe(0)
    expect(popupCarouselSwipe(-60, 80)).toBe(0)
  })
})
