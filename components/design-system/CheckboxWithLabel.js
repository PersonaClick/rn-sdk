import React from 'react'
import { View, Text, Pressable, StyleSheet, useWindowDimensions } from 'react-native'
import { fontFor, usePersonalizationTheme } from '../../theme/personalization-theme'
import Checkbox, { checkboxA11yState } from './Checkbox'

/**
 * CheckboxWithLabel — чекбокс с подписью.
 *
 * Источник: Figma Mobile SDK UI Kit, фрейм Checkbox with Label (205:10151).
 * Зазор 8, подпись обычного начертания: MD — 16/20, SM — 14/20 (сам чекбокс в обоих 20x20); в
 * disabled подпись уходит в Text/Hint. Цвета самого чекбокса (`checkedColor`, `checkColor`,
 * `uncheckedColor`, `borderColor`) передаются в Checkbox как есть.
 *
 * Длинная подпись переносится в ширине строки, чекбокс стоит по центру её первой строки. Строка подписи —
 * 20 с масштабом шрифта системы (RN масштабирует и интерлиньяж), чекбокс — всегда 20: при крупном шрифте
 * чекбокс сдвинут вниз на (строка − 20) / 2, при мелком — подпись на (20 − строка) / 2. Однострочная
 * подпись при любом масштабе стоит, как стояла по центру строки.
 *
 * Для скринридера строка — один чекбокс с подписью и состоянием.
 *
 * @param {{ label: string, state?: 'unchecked'|'checked'|'indeterminate', size?: 'md'|'sm',
 *           disabled?: boolean, onChange?: (next: string) => void, checkedColor?: string,
 *           checkColor?: string, uncheckedColor?: string, borderColor?: string,
 *           accessibilityLabel?: string, style?: object }} props
 */
export default function CheckboxWithLabel({
  label,
  state = 'unchecked',
  size = 'md',
  disabled = false,
  onChange,
  checkedColor,
  checkColor,
  uncheckedColor,
  borderColor,
  accessibilityLabel,
  style,
}) {
  const theme = usePersonalizationTheme()
  const { fontScale } = useWindowDimensions()
  const shift = controlFirstLineShift(fontScale)
  const a11y = {
    accessibilityRole: 'checkbox',
    accessibilityState: checkboxA11yState(state, disabled),
    accessibilityLabel: accessibilityLabel || label,
  }

  const row = (props) => (
    <View {...props} style={[styles.row, style]}>
      <Checkbox
        state={state}
        disabled={disabled}
        checkedColor={checkedColor}
        checkColor={checkColor}
        uncheckedColor={uncheckedColor}
        borderColor={borderColor}
        style={shift.box ? { marginTop: shift.box } : undefined}
      />
      <Text
        style={[
          styles.label,
          controlLabelStyle(size),
          { fontFamily: fontFor(theme, '400'), color: controlLabelColor(theme.colors, disabled) },
          shift.label ? { marginTop: shift.label } : null,
        ]}
      >
        {label}
      </Text>
    </View>
  )

  if (disabled || typeof onChange !== 'function') return row({ accessible: true, ...a11y })

  return (
    <Pressable
      onPress={() => onChange(state === 'checked' ? 'unchecked' : 'checked')}
      hitSlop={CONTROL_ROW_HIT_SLOP}
      {...a11y}
    >
      {row()}
    </Pressable>
  )
}

/** Подпись чекбокса и радиокнопки: MD — 16/20, SM — 14/20. */
export function controlLabelStyle(size) {
  return { fontSize: size === 'sm' ? 14 : 16, lineHeight: 20, fontWeight: '400' }
}

/**
 * Чекбокс по центру первой строки подписи: строка 20 × `fontScale` (RN масштабирует и интерлиньяж),
 * чекбокс 20. Строка выше — сдвиг чекбокса вниз (`box`), ниже — сдвиг подписи (`label`); при 1 — нули.
 */
export function controlFirstLineShift(fontScale = 1) {
  const line = CONTROL_LINE * (fontScale > 0 ? fontScale : 1)
  const half = (line - CONTROL_BOX) / 2
  return { box: half > 0 ? half : 0, label: half < 0 ? -half : 0 }
}

const CONTROL_LINE = 20
const CONTROL_BOX = 20

/** Цвет этой подписи: выключенная — Text/Hint. */
export function controlLabelColor(colors, disabled) {
  return disabled ? colors.textHint : colors.textPrimary
}

/** Строка 20 в высоту: касание — 44. */
export const CONTROL_ROW_HIT_SLOP = { top: 12, bottom: 12 }

const styles = StyleSheet.create({
  // Чекбокс — у первой строки подписи; подпись переносится в остатке ширины.
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  label: { flexShrink: 1 },
})
