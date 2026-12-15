import { checkboxA11yState, checkboxColors } from '../components/design-system/Checkbox'
import { controlLabelColor, controlLabelStyle } from '../components/design-system/CheckboxWithLabel'
import { PERSONALIZATION_COLORS } from '../constants/colors.constants'

// The kit checkbox's colors, without rendering: theme tokens unless the host passes its own.

describe('Checkbox — colors', () => {
  test.each(['light', 'dark'])('no colors given: the kit tokens of the %s scheme, as before', (scheme) => {
    const colors = PERSONALIZATION_COLORS[scheme]
    expect(checkboxColors(colors)).toEqual({
      checked: colors.buttonPrimary,
      check: colors.textLightPrimary,
      unchecked: colors.backgroundInput,
      border: colors.lineInput,
    })
    expect(checkboxColors(colors, { disabled: true })).toEqual({
      checked: colors.buttonPrimaryDisabled,
      check: colors.textLightHint,
      unchecked: colors.backgroundInputDisabled,
      border: colors.lineInput,
    })
  })

  test('given colors win in both schemes; disabled keeps the kit fills', () => {
    const given = { checkedColor: '#e11d48ff', checkColor: '#fef2f2ff', uncheckedColor: '#fff1f2ff', borderColor: '#fda4afff' }
    const expected = { checked: '#e11d48ff', check: '#fef2f2ff', unchecked: '#fff1f2ff', border: '#fda4afff' }
    expect(checkboxColors(PERSONALIZATION_COLORS.light, given)).toEqual(expected)
    expect(checkboxColors(PERSONALIZATION_COLORS.dark, given)).toEqual(expected)
    const dark = PERSONALIZATION_COLORS.dark
    expect(checkboxColors(dark, { ...given, disabled: true })).toEqual({
      ...expected,
      checked: dark.buttonPrimaryDisabled,
      unchecked: dark.backgroundInputDisabled,
    })
  })

  test('only some colors given: the rest stay tokens', () => {
    const colors = PERSONALIZATION_COLORS.dark
    expect(checkboxColors(colors, { checkedColor: '#16a34a' })).toEqual({
      checked: '#16a34a',
      check: colors.textLightPrimary,
      unchecked: colors.backgroundInput,
      border: colors.lineInput,
    })
  })
})

describe('Checkbox — for the screen reader', () => {
  test('an indeterminate one is mixed, a disabled one says so', () => {
    expect(checkboxA11yState('unchecked')).toEqual({ checked: false, disabled: false })
    expect(checkboxA11yState('checked', true)).toEqual({ checked: true, disabled: true })
    expect(checkboxA11yState('indeterminate')).toEqual({ checked: 'mixed', disabled: false })
  })
})

describe('Checkbox with label — the label', () => {
  test('MD is 16/20, SM 14/20, an unknown size is MD', () => {
    expect(controlLabelStyle('md')).toEqual({ fontSize: 16, lineHeight: 20, fontWeight: '400' })
    expect(controlLabelStyle('sm')).toEqual({ fontSize: 14, lineHeight: 20, fontWeight: '400' })
    expect(controlLabelStyle(undefined)).toEqual(controlLabelStyle('md'))
  })

  test.each(['light', 'dark'])('Text/Primary, disabled Text/Hint in %s', (scheme) => {
    const colors = PERSONALIZATION_COLORS[scheme]
    expect(controlLabelColor(colors, false)).toBe(colors.textPrimary)
    expect(controlLabelColor(colors, true)).toBe(colors.textHint)
  })
})
