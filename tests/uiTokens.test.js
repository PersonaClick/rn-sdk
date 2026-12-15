import { PERSONALIZATION_COLORS, PERSONALIZATION_FONT_WEIGHT, PERSONALIZATION_OPACITY } from '../ui'

// Токены кита: значения по схемам из таблицы дизайна и парность наборов.

const { light, dark } = PERSONALIZATION_COLORS

const pair = (name, lightValue, darkValue) => [name, lightValue, darkValue]

describe('UI kit tokens', () => {
  test.each([
    pair('semanticSuccess', '#16AE13', '#16AE13'),
    pair('semanticInfoHeavy', '#0068B2', '#32B9FF'),
    pair('semanticInfoSubtle', '#32B9FF', '#0068B2'),
    pair('semanticWarningHeavy', '#AF4A09', '#FFAE5C'),
    pair('semanticWarningSubtle', '#FFAE5C', '#AF4A09'),
    pair('semanticSuccessHeavy', '#0A770A', '#71FF6A'),
    pair('semanticSuccessSubtle', '#71FF6A', '#0A770A'),
    pair('semanticDangerHeavy', '#9A0000', '#FF8C8C'),
    pair('semanticDangerSubtle', '#FF8C8C', '#9A0000'),
    pair('semanticNeutral', '#737373', '#737373'),
    pair('semanticNeutralHeavy', '#262626', '#CCCCCC'),
    pair('neutralSubtle', '#CCCCCC', '#333333'),
    pair('brandSecondary', '#737373', '#737373'),
    pair('brandSecondaryHeavy', '#262626', '#CCCCCC'),
    pair('brandSecondarySubtle', 'rgba(115, 115, 115, 0.65)', 'rgba(115, 115, 115, 0.65)'),
    pair('brandPrimaryHeavy', '#004BC0', '#32AFFF'),
    pair('brandPrimarySubtle', 'rgba(0, 125, 242, 0.65)', 'rgba(0, 125, 242, 0.65)'),
    pair('brandWhite', '#FFFFFF', '#FFFFFF'),
    pair('brandBlack', '#000000', '#000000'),
    pair('brandBackground', '#F2F2F2', '#0D0D0D'),
    pair('backgroundSurvey', 'rgba(255, 255, 255, 0.5)', 'rgba(0, 0, 0, 0.5)'),
    pair('backgroundInput', '#FFFFFF', '#0D0D0D'),
  ])('%s', (name, lightValue, darkValue) => {
    expect({ light: light[name], dark: dark[name] }).toEqual({ light: lightValue, dark: darkValue })
  })

  test('the neutral alpha ramp: black in light, white in dark, the step as a percentage', () => {
    ;[50, 100, 200, 300, 400, 500, 600, 700, 800, 900].forEach((step) => {
      const alpha = step / 1000
      expect(light[`neutral${step}`]).toBe(`rgba(0, 0, 0, ${alpha})`)
      expect(dark[`neutral${step}`]).toBe(`rgba(255, 255, 255, ${alpha})`)
    })
  })

  test('the solid neutral ramp runs the other way round in dark', () => {
    const steps = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900]
    const ramp = (set) => steps.map((step) => set[`neutral${step}Solid`])
    expect(ramp(light)).toEqual(['#F2F2F2', '#E5E5E5', '#CCCCCC', '#B2B2B2', '#8C8C8C', '#737373', '#4D4D4D', '#333333', '#262626', '#0D0D0D'])
    expect(ramp(dark)).toEqual(['#0D0D0D', '#1A1A1A', '#262626', '#333333', '#4D4D4D', '#737373', '#8C8C8C', '#B2B2B2', '#CCCCCC', '#F2F2F2'])
  })

  test('both schemes carry the same names, every value is a hex or rgba() string', () => {
    expect(Object.keys(dark).sort()).toEqual(Object.keys(light).sort())
    Object.values({ ...light, ...dark }).forEach((value) => {
      expect(value).toMatch(/^(#[0-9A-F]{6}|rgba\(\d+, \d+, \d+, (0|1|0\.\d+)\))$/)
    })
  })

  test('the disabled layer opacity and the Medium weight', () => {
    expect(PERSONALIZATION_OPACITY).toEqual({ disabled: 0.55 })
    expect(PERSONALIZATION_FONT_WEIGHT).toEqual({ regular: '400', medium: '500', semibold: '600' })
  })
})
