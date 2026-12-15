import { PERSONALIZATION_ICONS, PERSONALIZATION_ICON_NAMES } from '../ui'

// Иконки кита: набор и то, на чём стоит `renderIcon` хоста — одна заливка, квадратная рамка.

const BASE_ICONS = {
  angleLargeLeft: 24,
  angleRight: 32,
  arrowOutUpRight: 20,
  arrowRight: 24,
  arrowToTopBar: 24,
  bags: 32,
  checkCircle: 80,
  checkLarge: 20,
  checkRosette: 80,
  checkShield: 32,
  envelope: 32,
  exclamationCircle: 48,
  eyeSlash: 32,
  heart: 20,
  heartFill: 24,
  logOut: 32,
  messageCenter: 32,
  messageLeftCheck: 24,
  minusLarge: 24,
  penPaper: 24,
  plusLarge: 24,
  shoppingCart: 24,
  star: 20,
  trashCanAlt: 24,
  trashCanAltFill: 16,
  userHexagon: 24,
}

const ORIGINAL_ICONS = [
  'angleDown', 'angleLargeDown', 'angleLargeRight', 'angleLargeUp', 'angleUp', 'arrowLeft', 'arrowRotateCw', 'arrowsUpDown',
  'checkRosetteFill', 'copy', 'crossLarge', 'cross', 'equalizerHorizontal', 'grid2x2Fill', 'grid2x2', 'listFill', 'list',
  'magnifier', 'rosette', 'share', 'spacingMd', 'speakerOff', 'speaker', 'starFill',
  // Кнопки плеера сторис «Не нравится» и «Сохранить» — иконки JS SDK в рамке 32.
  'thumbDown', 'thumbDownFill', 'bookmark', 'bookmarkFill',
]

const boxOf = (svg) => /viewBox="0 0 (\d+) (\d+)"/.exec(svg).slice(1).map(Number)

describe('UI kit icons', () => {
  test('the icons of the base components join the set, the original ones stay in their 32 box', () => {
    expect([...PERSONALIZATION_ICON_NAMES].sort()).toEqual([...ORIGINAL_ICONS, ...Object.keys(BASE_ICONS)].sort())
    ORIGINAL_ICONS.forEach((name) => expect({ name, box: boxOf(PERSONALIZATION_ICONS[name]) }).toEqual({ name, box: [32, 32] }))
  })

  test.each(Object.entries(BASE_ICONS))('%s is drawn in its box of %i with one solid colour', (name, size) => {
    const svg = PERSONALIZATION_ICONS[name]
    expect(boxOf(svg)).toEqual([size, size])
    expect(svg).toMatch(/^<svg [^\n]*<\/svg>$/)
    const paints = svg.match(/(?:fill|stroke)="[^"]*"/g)
    expect([...new Set(paints)].sort()).toEqual(['fill="black"', 'fill="none"'])
  })
})
