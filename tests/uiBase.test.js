import { AVATAR_SIZES, avatarColor, avatarUri } from '../components/design-system/Avatar'
import { BADGE_SIZES, badgeColors } from '../components/design-system/Badge'
import { BUTTON_GROUP_SIZES, buttonGroupColors } from '../components/design-system/ButtonGroup'
import { starColor } from '../components/design-system/Rating'
import { ratingStars } from '../components/design-system/RatingFull'
import { REVIEW_STAR_SIZES, filledStars, starAt } from '../components/design-system/ReviewStars'
import { controlLabelStyle } from '../components/design-system/CheckboxWithLabel'
import { drawerNode, drawerRowStyle, drawerRows, drawerStack, drawerThumb, hasDrawerChildren } from '../components/design-system/drawerSupport'
import { dropdownItemColors } from '../components/design-system/Dropdown'
import { dropdownHeight, dropdownPlacement } from '../components/design-system/dropdownSupport'
import { fieldTextColor, fieldTextStyle } from '../components/design-system/FieldLabel'
import { headerBadge, headerTitleInset } from '../components/design-system/Header'
import { HEART_BORDERS, HEART_SIZES, heartLayers } from '../components/design-system/HeartBadge'
import { INPUT_FIELD_SIZES, inputFieldColors, inputFieldPadding, multilineHeights } from '../components/design-system/InputField'
import { modalBarCorners } from '../components/design-system/ModalBar'
import {
  canStepFieldNumber,
  clampFieldNumber,
  parseFieldNumber,
  settleFieldNumber,
  stepFieldNumber,
} from '../components/design-system/numberFieldSupport'
import { progressFraction } from '../components/design-system/ProgressBar'
import { radioColors } from '../components/design-system/Radio'
import { stateIconColor } from '../components/design-system/State'
import { STATUS_SIZES, statusColor } from '../components/design-system/Status'
import { TOGGLE_SIZES, toggleColors, toggleHitSlop, toggleTravel } from '../components/design-system/Toggle'
import { PERSONALIZATION_COLORS } from '../constants/colors.constants'
import { PERSONALIZATION_ICONS } from '../constants/icons.constants'
import { PERSONALIZATION_RADIUS } from '../constants/radius.constants'
import { PERSONALIZATION_TYPOGRAPHY } from '../constants/typography.constants'

// Базовые компоненты кита без рендера: виды, размеры и цвета по обеим схемам. Сама отрисовка,
// нажатия и скринридер — app/__tests__/uiKitBase.test.tsx.

const SCHEMES = Object.entries(PERSONALIZATION_COLORS)

describe('Badge', () => {
  test.each(SCHEMES)('the views take their tokens in %s, the text is light except on secondary', (_, colors) => {
    expect(badgeColors(colors, 'primary')).toEqual({ background: colors.brandPrimary, text: colors.textLightPrimary })
    expect(badgeColors(colors, 'secondary')).toEqual({ background: colors.neutralSubtle, text: colors.textPrimary })
    expect(badgeColors(colors, 'success')).toEqual({ background: colors.semanticSuccess, text: colors.textLightPrimary })
    expect(badgeColors(colors, 'danger')).toEqual({ background: colors.semanticDanger, text: colors.textLightPrimary })
    expect(badgeColors(colors, 'warning')).toEqual({ background: colors.semanticWarning, text: colors.textLightPrimary })
    expect(badgeColors(colors, 'info')).toEqual({ background: colors.semanticInfo, text: colors.textLightPrimary })
  })

  test('no view or an unknown one is the warning of before', () => {
    const { light } = PERSONALIZATION_COLORS
    expect(badgeColors(light, undefined)).toEqual(badgeColors(light, 'warning'))
    expect(badgeColors(light, 'pink')).toEqual(badgeColors(light, 'warning'))
  })

  test('sizes: 8/12 r12 20/24, 4/8 r10 16/20, 2/4 r8 14/16', () => {
    const drawn = Object.fromEntries(
      Object.entries(BADGE_SIZES).map(([size, m]) => [size, [m.padV, m.padH, PERSONALIZATION_RADIUS[m.radius], m.fontSize, m.lineHeight]]),
    )
    expect(drawn).toEqual({ lg: [8, 12, 12, 20, 24], md: [4, 8, 10, 16, 20], sm: [2, 4, 8, 14, 16] })
  })
})

describe('Button group', () => {
  test.each(SCHEMES)('primary and secondary segments in %s', (_, colors) => {
    expect(buttonGroupColors(colors, { active: true })).toEqual({ background: colors.brandPrimary, content: colors.textLightPrimary })
    expect(buttonGroupColors(colors, { view: 'secondary', active: true })).toEqual({
      background: colors.buttonSecondaryFocus,
      content: colors.textPrimary,
    })
    ;['primary', 'secondary'].forEach((view) =>
      expect(buttonGroupColors(colors, { view })).toEqual({ background: colors.backgroundTransparent, content: colors.textHint }),
    )
  })

  test('sizes: container radius, segment radius, padding, text', () => {
    const radius = PERSONALIZATION_RADIUS
    const { md, sm } = BUTTON_GROUP_SIZES
    expect([radius[md.containerRadius], radius[md.radius], md.padding, md.paddingText, md.iconSize]).toEqual([10, 8, 6, 16, 24])
    expect([radius[sm.containerRadius], radius[sm.radius], sm.padding, sm.paddingText, sm.iconSize]).toEqual([8, 6, 2, 12, 20])
    // Высота текстового сегмента: 36 и 28, с полями группы — 40 и 32.
    expect(md.text.lineHeight + md.padding * 2).toBe(36)
    expect(sm.text.lineHeight + sm.padding * 2).toBe(28)
    expect([md.text.fontSize, sm.text.fontSize]).toEqual([16, 14])
  })
})

describe('Rating', () => {
  test.each(SCHEMES)('a star with reviews is Warning Subtle, without — Neutral Subtle, in %s', (_, colors) => {
    expect(starColor(colors, true)).toBe(colors.semanticWarningSubtle)
    expect(starColor(colors, false)).toBe(colors.neutralSubtle)
  })
})

describe('Toggle', () => {
  test.each(SCHEMES)('on is Brand/Primary with a light knob, off is Neutral Subtle with a hint knob, in %s', (_, colors) => {
    expect(toggleColors(colors, true)).toEqual({ track: colors.brandPrimary, knob: colors.textLightPrimary })
    expect(toggleColors(colors, false)).toEqual({ track: colors.neutralSubtle, knob: colors.textHint })
  })

  test('sizes, the way of the knob and the 44 touch target', () => {
    expect(TOGGLE_SIZES).toEqual({ md: { width: 56, height: 32, knob: 24 }, sm: { width: 42, height: 24, knob: 16 } })
    expect([toggleTravel('md'), toggleTravel('sm'), toggleTravel('xl')]).toEqual([24, 18, 24])
    expect(toggleHitSlop('md')).toEqual({ top: 6, bottom: 6, left: 0, right: 0 })
    expect(toggleHitSlop('sm')).toEqual({ top: 10, bottom: 10, left: 1, right: 1 })
  })
})

describe('Radio', () => {
  test.each(SCHEMES)('the four states in %s', (_, colors) => {
    expect(radioColors(colors)).toEqual({ background: colors.backgroundInput, border: colors.lineInput })
    expect(radioColors(colors, { disabled: true })).toEqual({ background: colors.backgroundInputDisabled, border: colors.lineInput })
    expect(radioColors(colors, { checked: true })).toEqual({ background: colors.buttonPrimary, dot: colors.textLightPrimary })
    expect(radioColors(colors, { checked: true, disabled: true })).toEqual({
      background: colors.buttonPrimaryDisabled,
      dot: colors.textLightHint,
    })
  })

  test('the label has the sizes of the checkbox one', () => {
    expect([controlLabelStyle('md').fontSize, controlLabelStyle('sm').fontSize]).toEqual([16, 14])
  })
})

describe('Field label and message', () => {
  test('18/24, 16/20, 14/16', () => {
    expect(['lg', 'md', 'sm'].map(fieldTextStyle)).toEqual([
      { fontSize: 18, lineHeight: 24 },
      { fontSize: 16, lineHeight: 20 },
      { fontSize: 14, lineHeight: 16 },
    ])
  })

  test.each(SCHEMES)('Text/Secondary, an error Semantic/Danger, disabled Text/Hint in %s', (_, colors) => {
    expect(fieldTextColor(colors, 'default')).toBe(colors.textSecondary)
    expect(fieldTextColor(colors, 'danger')).toBe(colors.semanticDanger)
    expect(fieldTextColor(colors, 'disabled')).toBe(colors.textHint)
  })
})

describe('Input field', () => {
  test.each(SCHEMES)('the states in %s', (_, colors) => {
    expect(inputFieldColors(colors)).toEqual({ background: colors.backgroundInput, border: colors.lineInput, value: colors.textHint })
    expect(inputFieldColors(colors, { filled: true })).toEqual({
      background: colors.backgroundInput,
      border: colors.lineInput,
      value: colors.textPrimary,
    })
    expect(inputFieldColors(colors, { filled: true, focused: true }).border).toBe(colors.lineInputFocus)
    expect(inputFieldColors(colors, { filled: true, danger: true }).border).toBe(colors.semanticDanger)
    // Ошибка видна и в фокусе, выключенное поле не показывает ни её, ни фокус.
    expect(inputFieldColors(colors, { focused: true, danger: true }).border).toBe(colors.semanticDanger)
    expect(inputFieldColors(colors, { filled: true, focused: true, danger: true, disabled: true })).toEqual({
      background: colors.backgroundInputDisabled,
      border: colors.lineInput,
      value: colors.textHint,
    })
  })

  // Рамка 1 входит в отступы макета: в стиле они на неё меньше.
  const drawn = (type, size) => {
    const { paddingTop, paddingRight, paddingBottom, paddingLeft } = inputFieldPadding(type, INPUT_FIELD_SIZES[size])
    return [paddingTop, paddingRight, paddingBottom, paddingLeft].map((value) => value + 1)
  }

  test.each([
    ['search', [12, 12, 12, 12], [8, 8, 8, 8], [4, 4, 4, 4]],
    ['input', [12, 16, 12, 16], [8, 12, 8, 12], [4, 12, 4, 12]],
    ['select', [12, 12, 12, 16], [8, 8, 8, 12], [4, 4, 4, 8]],
    ['number', [12, 12, 12, 12], [8, 8, 8, 8], [4, 4, 4, 4]],
    ['password', [12, 12, 12, 16], [8, 8, 8, 12], [4, 4, 4, 12]],
  ])('%s: padding by size (top, right, bottom, left)', (type, lg, md, sm) => {
    expect(['lg', 'md', 'sm'].map((size) => drawn(type, size))).toEqual([lg, md, sm])
  })
})

describe('Input field of many lines', () => {
  test('from 2.5 lines to 6: the box of MD is 76, a large font makes it taller', () => {
    const { md, lg, sm } = INPUT_FIELD_SIZES
    const box = (metrics) => multilineHeights(metrics).minHeight + metrics.paddingVertical * 2
    expect([box(lg), box(md), box(sm)]).toEqual([104, 76, 68])
    expect(multilineHeights(md)).toEqual({ minHeight: 60, maxHeight: 144 })
    expect(multilineHeights(md, 2)).toEqual({ minHeight: 120, maxHeight: 288 })
  })
})

describe('Number field', () => {
  test('a typed number: a comma is a point, nothing and not a number are null', () => {
    expect([' 1,5 ', '2.5', '-3', '0'].map(parseFieldNumber)).toEqual([1.5, 2.5, -3, 0])
    expect(['', '  ', '-', 'abc', undefined, null, 'Infinity'].map(parseFieldNumber)).toEqual([null, null, null, null, null, null, null])
  })

  test('the step stays within the bounds and does not gather binary fraction errors', () => {
    expect(stepFieldNumber('1', 1)).toBe(2)
    expect(stepFieldNumber('1', -1)).toBe(0)
    expect(stepFieldNumber('1', -1, { min: 1 })).toBe(1)
    expect(stepFieldNumber('9', 1, { max: 10, step: 5 })).toBe(10)
    expect(stepFieldNumber('0.1', 1, { step: 0.2 })).toBe(0.3)
    expect(stepFieldNumber('0,3', -1, { step: 0.1 })).toBe(0.2)
    // Пустое и не число — от нуля; негодный шаг — единица.
    expect(stepFieldNumber('', 1)).toBe(1)
    expect(stepFieldNumber('', -1, { min: 1 })).toBe(1)
    expect(stepFieldNumber('abc', 1, { step: 0 })).toBe(1)
  })

  test('at a bound the button is off, an empty field can go both ways', () => {
    expect([canStepFieldNumber('1', -1, { min: 1 }), canStepFieldNumber('1', 1, { min: 1 })]).toEqual([false, true])
    expect([canStepFieldNumber('10', -1, { max: 10 }), canStepFieldNumber('10', 1, { max: 10 })]).toEqual([true, false])
    expect([canStepFieldNumber('', -1, { min: 1 }), canStepFieldNumber('', 1, { max: 10 })]).toEqual([true, true])
    expect([canStepFieldNumber('5', -1), canStepFieldNumber('5', 1)]).toEqual([true, true])
  })

  test('a typed number is brought into the bounds only when it is out of them', () => {
    expect(clampFieldNumber(5, { min: 1, max: 3 })).toBe(3)
    expect(settleFieldNumber('12', { min: 1, max: 10 })).toBe(10)
    expect(settleFieldNumber('0', { min: 1 })).toBe(1)
    expect(settleFieldNumber('5', { min: 1, max: 10 })).toBeNull()
    expect(settleFieldNumber('', { min: 1 })).toBeNull()
  })
})

describe('Heart badge', () => {
  test.each(SCHEMES)('by default a Background/Generic heart under a Line/Generic border, checked — Semantic/Danger, in %s', (_, colors) => {
    expect(heartLayers(colors, false)).toEqual([
      { svg: PERSONALIZATION_ICONS.heartFill, color: colors.backgroundGeneric },
      { svg: HEART_BORDERS.md, color: colors.lineGeneric },
    ])
    expect(heartLayers(colors, false, 'lg')[1]).toEqual({ svg: HEART_BORDERS.lg, color: colors.lineGeneric })
    expect(heartLayers(colors, true)).toEqual([{ svg: PERSONALIZATION_ICONS.heartFill, color: colors.semanticDanger }])
  })

  test.each(Object.entries(HEART_BORDERS))('the border of %s is the outline of heart-fill with a hole, in one solid colour', (_, border) => {
    const outline = /d="([^Z]*)Z"/.exec(PERSONALIZATION_ICONS.heartFill)[1]
    expect(border).toContain(`d="${outline}ZM`)
    expect(border).toContain('viewBox="0 0 24 24"')
    expect([...new Set(border.match(/(?:fill|stroke)="[^"]*"/g))].sort()).toEqual(['fill="black"', 'fill="none"'])
  })

  test('MD is 24, LG 32, the border is 2 in both: the hole of LG is wider in the same box', () => {
    expect(HEART_SIZES).toEqual({ md: 24, lg: 32 })
    const holeTop = (border) => {
      const hole = border.split('ZM')[1].split('Z')[0]
      return Math.min(...hole.split('L').map((point) => Number(point.trim().split(' ')[1])))
    }
    // The outline starts at 2.25: 2 at 24 and 1.5 at 32 / 24 of it.
    expect(holeTop(HEART_BORDERS.md)).toBeCloseTo(4.25, 1)
    expect(holeTop(HEART_BORDERS.lg)).toBeCloseTo(3.75, 1)
  })
})

describe('Review stars', () => {
  test('LG 32, MD 24, SM 20', () => {
    expect(REVIEW_STAR_SIZES).toEqual({ lg: 32, md: 24, sm: 20 })
  })

  test('the rating is rounded to the nearest whole star, 0 to 5', () => {
    expect([0, 0.4, 0.5, 3.4, 3.5, 4.7, 5, 7, -2].map(filledStars)).toEqual([0, 0, 1, 3, 4, 5, 5, 5, 0])
    expect([undefined, null, NaN, 'x'].map(filledStars)).toEqual([0, 0, 0, 0])
  })

  test('the touch picks the star under it, the gap belongs to the nearer one, past the ends — the end star', () => {
    expect([0, 31, 33, 34, 66, 68, 167].map((x) => starAt(x, 32))).toEqual([1, 1, 2, 2, 2, 3, 5])
    expect([-20, 500].map((x) => starAt(x, 24))).toEqual([1, 5])
  })
})

describe('Rating full', () => {
  test('stars from the number, else from the value; none without reviews', () => {
    expect(ratingStars({ value: '4,7', reviews: 257 })).toBe(4.7)
    expect(ratingStars({ value: '4.7', reviews: 257, rating: 4 })).toBe(4)
    expect(ratingStars({ value: '0', reviews: 0 })).toBe(0)
    expect(ratingStars({ value: '4,7', reviews: 0, rating: 5 })).toBe(0)
    expect(ratingStars({ value: 'new', reviews: 3 })).toBe(0)
  })
})

describe('Status', () => {
  test.each(SCHEMES)('the dot takes the token of its state in %s', (_, colors) => {
    expect(['success', 'danger', 'warning', 'info', 'disabled'].map((status) => statusColor(colors, status))).toEqual([
      colors.semanticSuccess,
      colors.semanticDanger,
      colors.semanticWarning,
      colors.semanticInfo,
      colors.neutralSubtle,
    ])
    expect(statusColor(colors, 'else')).toBe(colors.neutralSubtle)
  })

  test('sizes: the dot and the label', () => {
    const drawn = Object.values(STATUS_SIZES).map(({ dot, typography }) => {
      const { fontSize, lineHeight } = PERSONALIZATION_TYPOGRAPHY[typography]
      return [dot, fontSize, lineHeight]
    })
    expect(drawn).toEqual([[12, 16, 24], [10, 14, 20], [8, 12, 16]])
  })
})

describe('Avatar', () => {
  test('sizes: side, radius, semibold initials', () => {
    const drawn = Object.values(AVATAR_SIZES).map(({ side, radius, typography }) => {
      const { fontSize, lineHeight, fontWeight } = PERSONALIZATION_TYPOGRAPHY[typography]
      return [side, PERSONALIZATION_RADIUS[radius], fontSize, lineHeight, fontWeight]
    })
    expect(drawn).toEqual([[80, 12, 30, 40, '600'], [60, 10, 24, 36, '600'], [40, 8, 18, 28, '600']])
  })

  test.each(SCHEMES)('the ground of each view is a subtle token in %s, an unknown view is neutral', (_, colors) => {
    expect(['neutral', 'info', 'success', 'warning', 'danger'].map((view) => avatarColor(colors, view))).toEqual([
      colors.neutralSubtle,
      colors.semanticInfoSubtle,
      colors.semanticSuccessSubtle,
      colors.semanticWarningSubtle,
      colors.semanticDangerSubtle,
    ])
    expect(avatarColor(colors, undefined)).toBe(colors.neutralSubtle)
  })

  test('one picture differs from another by its address or by its resource', () => {
    expect([avatarUri({ uri: 'a' }), avatarUri(7), avatarUri(undefined)]).toEqual(['a', 7, undefined])
  })
})

describe('Dropdown', () => {
  test.each(SCHEMES)('rows: plain, selected, disabled, in %s', (_, colors) => {
    expect(dropdownItemColors(colors)).toEqual({ background: colors.backgroundTransparent, content: colors.textSecondary })
    expect(dropdownItemColors(colors, { selected: true })).toEqual({ background: colors.textBrand, content: colors.textLightPrimary })
    expect(dropdownItemColors(colors, { disabled: true })).toEqual({ background: colors.backgroundTransparent, content: colors.textHint })
  })

  test('the height of the menu: rows of 32, 2 between, 4 around', () => {
    expect([dropdownHeight(0), dropdownHeight(1), dropdownHeight(5)]).toEqual([0, 40, 176])
  })

  const frame = { width: 400, height: 800 }
  const at = (anchor, extra = {}) => dropdownPlacement({ anchor: { x: 16, y: 100, width: 173, height: 40, ...anchor }, count: 5, frame, ...extra })

  test('under the anchor, from its left edge and not narrower than it', () => {
    expect(at()).toEqual({ left: 16, minWidth: 173, maxWidth: 384, maxHeight: 648, top: 144 })
  })

  test('a menu wider than the room on the right is moved left, never past the edge', () => {
    expect(at({ x: 300, width: 80 }, { menuWidth: 173 }).left).toBe(219)
    expect(at({ x: 2 }).left).toBe(8)
    expect(at({ x: 0, width: 400 })).toMatchObject({ left: 8, minWidth: 384, maxWidth: 384 })
  })

  test('a long one scrolls under the anchor while three rows fit there', () => {
    const place = at({ y: 600 }, { count: 30 })
    expect(place).toMatchObject({ top: 644, maxHeight: 148 })
  })

  test('with no room for three rows below and more above it stands over the anchor', () => {
    const place = at({ y: 740 })
    expect(place).toEqual({ left: 16, minWidth: 173, maxWidth: 384, maxHeight: 728, bottom: 64 })
    // Две строки помещаются и внизу.
    expect(at({ y: 660 }, { count: 2 })).toMatchObject({ top: 704, maxHeight: 88 })
  })

  test('the taken edges of the window stay free', () => {
    expect(dropdownPlacement({ anchor: { x: 16, y: 100, width: 100, height: 40 }, count: 40, frame: { ...frame, top: 24, bottom: 48 } })).toMatchObject({
      top: 144,
      maxHeight: 600,
    })
  })
})

describe('Drawer', () => {
  const leaf = (id) => ({ id, title: id })
  const tree = [
    {
      id: 'games',
      title: 'Games',
      children: [
        { id: 'ps', title: 'PlayStation', children: [leaf('ps-acc'), { id: 'ps-games', title: 'PS games', children: [leaf('ps4'), leaf('ps5')] }] },
        leaf('rest'),
      ],
    },
    leaf('garden'),
  ]
  const shown = (path) => drawerRows(tree, path).map(({ node, level }) => `${level} ${node.id}`)

  test('the root shows its own level only, a deeper one — the branches with their children', () => {
    expect(shown([])).toEqual(['1 games', '1 garden'])
    expect(shown(['games'])).toEqual(['2 ps', '3 ps-acc', '3 ps-games', '2 rest'])
    expect(shown(['games', 'ps'])).toEqual(['3 ps-acc', '3 ps-games', '4 ps4', '4 ps5'])
    expect(shown(['games', 'ps', 'ps-games'])).toEqual(['4 ps4', '4 ps5'])
  })

  test('each row carries its path from the root', () => {
    expect(drawerRows(tree, ['games']).map((row) => row.path)).toEqual([
      ['games', 'ps'],
      ['games', 'ps', 'ps-acc'],
      ['games', 'ps', 'ps-games'],
      ['games', 'rest'],
    ])
    expect(drawerNode(tree, ['games', 'ps', 'ps-games']).title).toBe('PS games')
    expect(drawerNode(tree, ['games', 'nothing'])).toBeNull()
  })

  test('a branch is a node with children; an open level that left the tree closes', () => {
    expect([hasDrawerChildren(tree[0]), hasDrawerChildren(tree[1]), hasDrawerChildren({ id: 1, children: [] })]).toEqual([true, false, false])
    expect(drawerStack(tree, [['games'], ['games', 'ps']])).toEqual([['games'], ['games', 'ps']])
    expect(drawerStack([leaf('garden')], [['games'], ['games', 'ps']])).toEqual([])
    expect(drawerRows(undefined)).toEqual([])
  })

  test('level 1: 40, semibold, an arrow at the end of a branch', () => {
    expect(drawerRowStyle({ level: 1, branch: true, active: false })).toEqual({
      height: 40, paddingLeft: 0, weight: '600', color: 'textPrimary', leading: false, trailing: true,
    })
    expect(drawerRowStyle({ level: 1, branch: false, active: false })).toMatchObject({ weight: '600', color: 'textPrimary', trailing: false })
  })

  test.each([[2, 32, 0], [3, 40, 8], [4, 48, 16]])('level %i: 32, padding %i, active %i behind a leading arrow', (level, padding, activePadding) => {
    expect(drawerRowStyle({ level, branch: true, active: false })).toEqual({
      height: 32, paddingLeft: padding, weight: '600', color: 'textPrimary', leading: false, trailing: false,
    })
    expect(drawerRowStyle({ level, branch: false, active: false })).toMatchObject({ weight: '400', color: 'textSecondary', paddingLeft: padding })
    expect(drawerRowStyle({ level, branch: true, active: true })).toEqual({
      height: 32, paddingLeft: activePadding, weight: '600', color: 'textBrand', leading: true, trailing: false,
    })
    expect(drawerRowStyle({ level, branch: false, active: true })).toMatchObject({ weight: '400', color: 'textBrand', paddingLeft: activePadding })
  })

  test('the thumb is the visible share of the list, none when all of it fits', () => {
    expect(drawerThumb({ viewport: 804, content: 1608 })).toEqual({ height: 400, travel: 400, distance: 804 })
    expect(drawerThumb({ viewport: 104, content: 100000 })).toMatchObject({ height: 24, travel: 76 })
    expect(drawerThumb({ viewport: 400, content: 400 })).toBeNull()
    expect(drawerThumb({ viewport: 0, content: 400 })).toBeNull()
  })
})

describe('Header', () => {
  test('the cart badge is the count, none at 0 or when it is off', () => {
    expect(headerBadge({ cartCount: 5 })).toBe('5')
    expect([0, -1, undefined, null, NaN].map((cartCount) => headerBadge({ cartCount }))).toEqual([null, null, null, null, null])
    expect(headerBadge({ cartCount: 5, showCartBadge: false })).toBeNull()
  })

  test('the title is centred and stays off the buttons of either side', () => {
    const all = { showMenu: true, showCart: true, showAccount: true }
    expect(headerTitleInset(all)).toEqual({ left: 104, right: 104 })
    expect(headerTitleInset({ ...all, showAccount: false })).toEqual({ left: 60, right: 60 })
    expect(headerTitleInset({ showMenu: false, showCart: false, showAccount: false })).toEqual({ left: 20, right: 20 })
  })
})

describe('Progress bar', () => {
  test('the value is clamped to 0…1, not a number is 0', () => {
    expect([0, 0.5, 1, 2, -1].map(progressFraction)).toEqual([0, 0.5, 1, 1, 0])
    expect([undefined, NaN, 'x'].map(progressFraction)).toEqual([0, 0, 0])
  })
})

describe('State', () => {
  test.each(SCHEMES)('the icon is Neutral Subtle, on success Semantic/Success, in %s', (_, colors) => {
    expect(stateIconColor(colors, 'empty')).toBe(colors.neutralSubtle)
    expect(stateIconColor(colors, undefined)).toBe(colors.neutralSubtle)
    expect(stateIconColor(colors, 'success')).toBe(colors.semanticSuccess)
  })
})

describe('Modal bar', () => {
  test('the top corners take Radius/Modal and clip the content; the bottom ones stay square', () => {
    expect(modalBarCorners(PERSONALIZATION_RADIUS)).toEqual({ borderTopLeftRadius: 24, borderTopRightRadius: 24, overflow: 'hidden' })
    expect(modalBarCorners({ ...PERSONALIZATION_RADIUS, modal: 12 })).toMatchObject({ borderTopLeftRadius: 12, borderTopRightRadius: 12 })
  })
})
