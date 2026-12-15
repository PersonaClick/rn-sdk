import React from 'react'
import { View, Text, Pressable, StyleSheet } from 'react-native'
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
      />
      <Text
        style={[
          controlLabelStyle(size),
          { fontFamily: fontFor(theme, '400'), color: controlLabelColor(theme.colors, disabled) },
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

/** Цвет этой подписи: выключенная — Text/Hint. */
export function controlLabelColor(colors, disabled) {
  return disabled ? colors.textHint : colors.textPrimary
}

/** Строка 20 в высоту: касание — 44. */
export const CONTROL_ROW_HIT_SLOP = { top: 12, bottom: 12 }

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
})
