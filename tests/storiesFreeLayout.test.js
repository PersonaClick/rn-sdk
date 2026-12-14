import {
  STORY_CANVAS_HEIGHT,
  STORY_CANVAS_WIDTH,
  isFreeLayoutSlide,
  storyCanvasRect,
  storyCanvasStyle,
  storyElementFrame,
  storyFrameStyle,
  storyImageElement,
  storySlideLayout,
} from '../components/design-system/storyLayout'

// Свободная раскладка слайда сторис v3 (DEV-4949, `stories-layout` JS SDK; контракт free_layout.md):
// признак, рамки, холст 9:16, картинка `image`, раскладка элементов по слоям. Слайд целиком —
// app/__tests__/storiesFreeLayout.test.tsx.

describe('layout key', () => {
  test('only layout 2 is the free layout; without the key — as before', () => {
    expect(isFreeLayoutSlide({ layout: 2 })).toBe(true)
    expect(isFreeLayoutSlide({ layout: '2' })).toBe(true)
    expect(isFreeLayoutSlide({ layout: 1 })).toBe(false)
    expect(isFreeLayoutSlide({})).toBe(false)
    expect(isFreeLayoutSlide(null)).toBe(false)
  })
})

describe('frames', () => {
  test('percent of the canvas; text, poll and widget have no height', () => {
    expect(storyElementFrame({ type: 'image', frame: { x: 10, y: 20, w: 40, h: 22.5 } })).toEqual({ x: 10, y: 20, w: 40, h: 22.5 })
    expect(storyElementFrame({ type: 'text_block', frame: { x: 5, y: 45, w: 90 } })).toEqual({ x: 5, y: 45, w: 90 })
    expect(storyElementFrame({ type: 'widget', frame: { x: 4, y: 40, w: 92, h: 10 } })).toEqual({ x: 4, y: 40, w: 92 })
  })

  test('a broken frame is no frame: the element is drawn as before', () => {
    expect(storyElementFrame({ type: 'button', frame: { x: 20, y: 80, w: 60 } })).toBeNull()
    expect(storyElementFrame({ type: 'button', frame: { x: '20', y: 80, w: 60, h: 8 } })).toBeNull()
    expect(storyElementFrame({ type: 'button', frame: null })).toBeNull()
    expect(storyElementFrame({ type: 'button' })).toBeNull()
    expect(storyElementFrame({ type: 'text_block', frame: { x: 1, y: NaN, w: 10 } })).toBeNull()
  })

  test('the frame stays inside the canvas, sizes 2–100 %', () => {
    expect(storyElementFrame({ type: 'image', frame: { x: 90, y: 95, w: 40, h: 30 } })).toEqual({ x: 60, y: 70, w: 40, h: 30 })
    expect(storyElementFrame({ type: 'image', frame: { x: -5, y: -1, w: 0.5, h: 150 } })).toEqual({ x: 0, y: 0, w: 2, h: 100 })
    expect(storyElementFrame({ type: 'text_block', frame: { x: 0, y: 100, w: 100 } })).toEqual({ x: 0, y: 98, w: 100 })
  })

  test('style by the frame: percents, height only with h', () => {
    expect(storyFrameStyle({ x: 10, y: 20, w: 40, h: 22.5 })).toEqual({ position: 'absolute', left: '10%', top: '20%', width: '40%', height: '22.5%' })
    expect(storyFrameStyle({ x: 5, y: 45, w: 90 })).toEqual({ position: 'absolute', left: '5%', top: '45%', width: '90%' })
  })
})

describe('canvas', () => {
  test('9:16 fitted into the window and centred: background stays above and below on long screens', () => {
    // 390×844 (iPhone 14): по ширине, сверху и снизу поля.
    const tall = storyCanvasRect(390, 844)
    expect(tall.scale).toBeCloseTo(390 / 400)
    expect(tall.width).toBeCloseTo(390)
    expect(tall.height).toBeCloseTo(711 * (390 / 400))
    expect(tall.left).toBeCloseTo(0)
    expect(tall.top).toBeCloseTo((844 - 711 * (390 / 400)) / 2)
    // Окно шире 9:16 (планшет): по высоте, поля по бокам.
    const wide = storyCanvasRect(1024, 711)
    expect(wide.scale).toBe(1)
    expect(wide.left).toBe((1024 - 400) / 2)
    expect(wide.top).toBe(0)
    expect(storyCanvasRect(0, 800)).toEqual({ left: 0, top: 0, width: 0, height: 0, scale: 0 })
  })

  test('the 400×711 view is scaled as a whole around its centre', () => {
    const style = storyCanvasStyle(390, 844)
    expect(style).toMatchObject({ position: 'absolute', width: STORY_CANVAS_WIDTH, height: STORY_CANVAS_HEIGHT })
    const scale = style.transform[0].scale
    expect(scale).toBeCloseTo(0.975)
    // Центр вью — в центре окна, масштаб вокруг него: видимый холст на месте `storyCanvasRect`.
    const rect = storyCanvasRect(390, 844)
    expect(style.left + STORY_CANVAS_WIDTH / 2 - (STORY_CANVAS_WIDTH * scale) / 2).toBeCloseTo(rect.left)
    expect(style.top + STORY_CANVAS_HEIGHT / 2 - (STORY_CANVAS_HEIGHT * scale) / 2).toBeCloseTo(rect.top)
    // Размер 16 на холсте — 16 × ширина / 400 на экране.
    expect(16 * scale).toBeCloseTo((16 * 390) / 400)
    expect(storyCanvasStyle(0, 0)).toBeNull()
  })
})

describe('image element', () => {
  test('src http(s), fit contain or cover, radius 0–200', () => {
    expect(storyImageElement({ src: 'https://cdn/a.png', fit: 'cover', border_radius: 24 })).toEqual({ uri: 'https://cdn/a.png', fit: 'cover', borderRadius: 24 })
    expect(storyImageElement({ src: 'https://cdn/a.png' })).toEqual({ uri: 'https://cdn/a.png', fit: 'contain', borderRadius: 0 })
    expect(storyImageElement({ src: 'https://cdn/a.png', fit: 'fill', border_radius: 500 })).toEqual({ uri: 'https://cdn/a.png', fit: 'contain', borderRadius: 200 })
    expect(storyImageElement({ src: 'https://cdn/a.png', border_radius: 12.6 }).borderRadius).toBe(13)
    expect(storyImageElement({ src: 'javascript:alert(1)' })).toBeNull()
    expect(storyImageElement({ src: '' })).toBeNull()
    expect(storyImageElement({})).toBeNull()
  })
})

describe('slide layout', () => {
  const image = { type: 'image', uniqid: 'a1', src: 'https://cdn/a.png', frame: { x: 10, y: 20, w: 40, h: 22.5 } }
  const text = { type: 'text_block', uniqid: 'b2', text_input: 'Hi', frame: { x: 5, y: 45, w: 90 } }
  const button = { type: 'button', uniqid: 'button', title: 'Go', frame: { x: 20, y: 80, w: 60, h: 8 } }
  const products = { type: 'products', uniqid: 'products', products: [{ id: 1 }], frame: { x: 30, y: 90, w: 40, h: 6 } }

  test('elements with frames go on the canvas in the order of elements; products is not moved to the end', () => {
    const slide = { id: 1, layout: 2, elements: [products, image, text, button] }
    const layout = storySlideLayout(slide)
    expect(layout.canvas).toBe(true)
    expect(layout.layers.map((layer) => layer.element.uniqid)).toEqual(['products', 'a1', 'b2', 'button'])
    expect(layout.layers.map((layer) => layer.index)).toEqual([0, 1, 2, 3])
    expect(layout.flow.elements).toEqual([])
  })

  test('without a frame or of an unknown type — the vertical layout, as before', () => {
    const plain = { type: 'button', title: 'Old' }
    const header = { type: 'header', title: 'H', frame: { x: 0, y: 0, w: 100, h: 10 } }
    const unknown = { type: 'sticker', frame: { x: 0, y: 0, w: 10, h: 10 } }
    const slide = { id: 1, layout: 2, elements: [plain, image, header, unknown] }
    const layout = storySlideLayout(slide)
    expect(layout.layers.map((layer) => layer.element)).toEqual([image])
    expect(layout.flow.elements).toEqual([plain, header, unknown])
  })

  test('a slide without layout is not touched', () => {
    const slide = { id: 1, elements: [image, text, button] }
    expect(storySlideLayout(slide)).toEqual({ canvas: false, layers: [], flow: slide })
    expect(storySlideLayout(slide).flow).toBe(slide)
  })

  test('a product slide keeps its kit layout', () => {
    const slide = { id: 1, layout: 2, elements: [{ type: 'product', item: { id: 1 } }, button] }
    expect(storySlideLayout(slide).canvas).toBe(false)
  })
})
