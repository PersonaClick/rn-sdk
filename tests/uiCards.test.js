import { wholeQuantity } from '../components/design-system/CartItem'
import { dotColor, dotMetrics } from '../components/design-system/Dots'
import { favoriteIdSet } from '../components/design-system/favoriteSupport'
import { unreadText } from '../components/design-system/MessageGroup'
import { orderStatusColor } from '../components/design-system/OrderCard'
import { PERSONALIZATION_COLORS } from '../constants/colors.constants'

// Карточки кита и то, что они привели к дизайну, без рендера: цвета, геометрия, тексты. Сама
// отрисовка и нажатия — app/__tests__/uiKitCards.test.tsx.

const SCHEMES = Object.entries(PERSONALIZATION_COLORS)

describe('Dots', () => {
  test.each(SCHEMES)('inactive bars are Semantic/Neutral Subtle, circles Line/Generic, on dark both Text/Light Hint, the active one Brand/Primary, in %s', (_, colors) => {
    expect(dotColor(colors)).toBe(colors.neutralSubtle)
    expect(['round', 'bar', 'square'].map((view) => dotColor(colors, { view }))).toEqual([colors.lineGeneric, colors.neutralSubtle, colors.neutralSubtle])
    for (const view of ['round', 'bar']) {
      expect(dotColor(colors, { view, onDark: true })).toBe(colors.textLightHint)
      expect([false, true].map((onDark) => dotColor(colors, { active: true, view, onDark }))).toEqual([colors.brandPrimary, colors.brandPrimary])
    }
  })

  test('bars of 24x4 by default, circles of 16; an unknown view is the default', () => {
    const bar = { width: 24, height: 4, gap: 4 }
    expect([dotMetrics(), dotMetrics('bar'), dotMetrics('square')]).toEqual([bar, bar, bar])
    expect(dotMetrics('round')).toEqual({ width: 16, height: 16, gap: 12 })
  })
})

describe('Favorites', () => {
  test('a set of strings from whatever the host keeps: a Set, an array, numbers, nothing', () => {
    expect([...favoriteIdSet(new Set(['1', '2']))]).toEqual(['1', '2'])
    expect([...favoriteIdSet([1, '2', 2])]).toEqual(['1', '2'])
    expect(favoriteIdSet(undefined).size).toBe(0)
    expect(favoriteIdSet(null).size).toBe(0)
  })
})

describe('Cart item', () => {
  test('the quantity is whole and within the bounds', () => {
    expect([1, 2.4, 2.6, 0, 99].map((value) => wholeQuantity(value, { minQuantity: 1, maxQuantity: 10 }))).toEqual([1, 2, 3, 1, 10])
    expect(wholeQuantity(99, { minQuantity: 1 })).toBe(99)
    expect(wholeQuantity(0)).toBe(0)
  })
})

describe('Order card', () => {
  test.each(SCHEMES)('the bar of each status in %s, an unknown one is neutral', (_, colors) => {
    expect(['neutral', 'info', 'success', 'warning', 'danger', 'lost'].map((status) => orderStatusColor(colors, status))).toEqual([
      colors.neutralSubtle,
      colors.semanticInfo,
      colors.semanticSuccess,
      colors.semanticWarning,
      colors.semanticDanger,
      colors.neutralSubtle,
    ])
  })
})

describe('Message group', () => {
  test('the unread number, none at 0, 99+ above 99', () => {
    expect([0, -1, undefined, null, NaN].map(unreadText)).toEqual([null, null, null, null, null])
    expect([1, 99, 100, 5000].map(unreadText)).toEqual(['1', '99', '99+', '99+'])
  })
})
