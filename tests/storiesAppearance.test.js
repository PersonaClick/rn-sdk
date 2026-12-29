import { Animated } from 'react-native'
import {
  STORY_ANIMATION_DURATION_DEFAULT,
  storyAnimationFrame,
  storyAnimationStart,
  storyAnimationStyle,
  storyBackgroundFit,
  storyButtonBorder,
  storyElementAnimation,
  storyOverlayColor,
} from '../components/design-system/storyAppearance'

// Оформление слайда сторис v3 (DEV-4948, `stories-appearance` JS SDK; границы — раздел «Границы
// значений» appearance.md): затемнение, анимации появления, скругление и рамка кнопки. Слайд целиком —
// app/__tests__/storiesAppearance.test.tsx.

test('only explicit cover from API v3 crops the background', () => {
  expect(storyBackgroundFit({ background_fit: 'cover' }, true)).toBe('cover')
  expect(storyBackgroundFit({ background_fit: 'cover' }, false)).toBe('contain')
  for (const background_fit of [undefined, null, 'contain', 'fill', 'Cover', true, 1, ['cover'], {}]) {
    expect(storyBackgroundFit({ background_fit }, true)).toBe('contain')
  }
})

describe('overlay', () => {
  test('the color with opacity / 100; no overlay or opacity 0 — no layer', () => {
    expect(storyOverlayColor({ color: '#000000', opacity: 40 })).toBe('rgba(0, 0, 0, 0.4)')
    expect(storyOverlayColor({ color: '#f80', opacity: 100 })).toBe('rgba(255, 136, 0, 1)')
    expect(storyOverlayColor({ color: '#1F2229', opacity: '25' })).toBe('rgba(31, 34, 41, 0.25)')
    expect(storyOverlayColor({ color: '#000000', opacity: 0 })).toBeNull()
    expect(storyOverlayColor({ color: '#000000' })).toBeNull()
    expect(storyOverlayColor(null)).toBeNull()
    expect(storyOverlayColor(undefined)).toBeNull()
  })

  test('bounds: opacity 0–100, a color that is not hex is black', () => {
    expect(storyOverlayColor({ color: '#ffffff', opacity: 250 })).toBe('rgba(255, 255, 255, 1)')
    expect(storyOverlayColor({ color: '#ffffff', opacity: -5 })).toBeNull()
    expect(storyOverlayColor({ color: 'red', opacity: 50 })).toBe('rgba(0, 0, 0, 0.5)')
    expect(storyOverlayColor({ opacity: 50 })).toBe('rgba(0, 0, 0, 0.5)')
  })
})

describe('appearance animation', () => {
  test('no key or an unknown kind — shown at once', () => {
    expect(storyElementAnimation({ type: 'button' })).toBeNull()
    expect(storyElementAnimation({ animation: 'none' })).toBeNull()
    expect(storyElementAnimation({ animation: 'spin' })).toBeNull()
    expect(storyElementAnimation(null)).toBeNull()
  })

  test('delay 0–10000, duration 100–3000, 500 by default', () => {
    expect(storyElementAnimation({ animation: 'fade' })).toEqual({ type: 'fade', delay: 0, duration: STORY_ANIMATION_DURATION_DEFAULT })
    expect(storyElementAnimation({ animation: 'zoom', animation_delay: 300, animation_duration: 700 })).toEqual({ type: 'zoom', delay: 300, duration: 700 })
    expect(storyElementAnimation({ animation: 'zoom', animation_delay: 20000, animation_duration: 10 })).toEqual({ type: 'zoom', delay: 10000, duration: 100 })
    expect(storyElementAnimation({ animation: 'zoom', animation_delay: -1, animation_duration: 9000 })).toEqual({ type: 'zoom', delay: 0, duration: 3000 })
    expect(storyElementAnimation({ animation: 'fade', animation_delay: 'abc', animation_duration: null })).toEqual({ type: 'fade', delay: 0, duration: 500 })
  })

  test('start states of the table: 32 pt shifts, 0.8 scale, always from transparent', () => {
    expect(storyAnimationStart('fade')).toEqual({ opacity: 0, translateX: 0, translateY: 0, scale: 1 })
    expect(storyAnimationStart('slide_up')).toMatchObject({ translateY: 32 })
    expect(storyAnimationStart('slide_down')).toMatchObject({ translateY: -32 })
    expect(storyAnimationStart('slide_left')).toMatchObject({ translateX: 32 })
    expect(storyAnimationStart('slide_right')).toMatchObject({ translateX: -32 })
    expect(storyAnimationStart('zoom')).toMatchObject({ opacity: 0, scale: 0.8 })
  })

  test('frames on the slide clock: invisible until the delay, ease-out to the normal state', () => {
    const animation = { type: 'slide_up', delay: 300, duration: 500 }
    expect(storyAnimationFrame(animation, 0)).toEqual({ opacity: 0, translateX: 0, translateY: 32, scale: 1 })
    expect(storyAnimationFrame(animation, 300)).toMatchObject({ opacity: 0, translateY: 32 })
    const middle = storyAnimationFrame(animation, 550)
    // ease-out: к середине времени пройдено больше половины пути.
    expect(middle.opacity).toBeGreaterThan(0.5)
    expect(middle.opacity).toBeLessThan(1)
    expect(middle.translateY).toBeLessThan(16)
    expect(storyAnimationFrame(animation, 800)).toEqual({ opacity: 1, translateX: 0, translateY: 0, scale: 1 })
    expect(storyAnimationFrame(null, 0)).toEqual({ opacity: 1, translateX: 0, translateY: 0, scale: 1 })
  })

  test('the Animated style follows the slide clock value and matches the frames', () => {
    const elapsed = new Animated.Value(0)
    const animation = { type: 'zoom', delay: 200, duration: 400 }
    const style = storyAnimationStyle(animation, elapsed)
    const read = () => ({ opacity: style.opacity.__getValue(), scale: style.transform[0].scale.__getValue() })
    expect(read()).toEqual({ opacity: 0, scale: 0.8 })
    elapsed.setValue(400)
    const frame = storyAnimationFrame(animation, 400)
    expect(read().opacity).toBeCloseTo(frame.opacity, 5)
    expect(read().scale).toBeCloseTo(frame.scale, 5)
    elapsed.setValue(5000)
    expect(read()).toEqual({ opacity: 1, scale: 1 })
    expect(storyAnimationStyle(null, elapsed)).toBeNull()
    expect(storyAnimationStyle(animation, null)).toBeNull()
    expect(storyAnimationStyle({ type: 'fade', delay: 0, duration: 100 }, elapsed).transform).toBeUndefined()
  })
})

describe('button border', () => {
  test('no keys — the kit button as it is', () => {
    expect(storyButtonBorder({ type: 'button', title: 'Go' })).toBeNull()
    expect(storyButtonBorder(null)).toBeNull()
  })

  test('radius 0–28; the border only with a width 1–4 and a hex color, inside the button', () => {
    expect(storyButtonBorder({ border_radius: 12 })).toEqual({ borderRadius: 12 })
    expect(storyButtonBorder({ border_radius: 0 })).toEqual({ borderRadius: 0 })
    expect(storyButtonBorder({ border_radius: 40 })).toEqual({ borderRadius: 28 })
    expect(storyButtonBorder({ border_width: 2, border_color: '#ffffff' })).toEqual({ borderWidth: 2, borderColor: '#ffffff', paddingVertical: 6 })
    expect(storyButtonBorder({ border_width: 9, border_color: '#fff', border_radius: 4 })).toEqual({
      borderRadius: 4,
      borderWidth: 4,
      borderColor: '#fff',
      paddingVertical: 4,
    })
    expect(storyButtonBorder({ border_width: 2 })).toBeNull()
    expect(storyButtonBorder({ border_width: 0, border_color: '#fff' })).toBeNull()
    expect(storyButtonBorder({ border_width: 2, border_color: 'white' })).toBeNull()
  })
})
