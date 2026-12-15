import React from 'react'
import { View, Text, Pressable, StyleSheet } from 'react-native'
import { fontFor, usePersonalizationTheme } from '../../theme/personalization-theme'
import { CONTROL_ROW_HIT_SLOP, controlLabelColor, controlLabelStyle } from './CheckboxWithLabel'
import Radio from './Radio'

/**
 * RadioWithLabel — радиокнопка с подписью.
 *
 * Источник: Figma Mobile SDK UI Kit, фрейм Radio with Label (816:14513).
 * Зазор 8, подпись MD — 16/20, SM — 14/20 (сама кнопка в обоих 20x20), выключенная — Text/Hint.
 *
 * Управляемая; список с одним выбором — RadioGroup.
 *
 * @param {{ label: string, checked?: boolean, onChange?: (checked: boolean) => void,
 *           size?: 'md'|'sm', disabled?: boolean, accessibilityLabel?: string, style?: object }} props
 */
export default function RadioWithLabel({
  label,
  checked = false,
  onChange,
  size = 'md',
  disabled = false,
  accessibilityLabel,
  style,
}) {
  const theme = usePersonalizationTheme()
  const a11y = {
    accessibilityRole: 'radio',
    accessibilityState: { checked: !!checked, disabled },
    accessibilityLabel: accessibilityLabel || label,
  }

  const row = (props) => (
    <View {...props} style={[styles.row, style]}>
      <Radio checked={checked} disabled={disabled} />
      <Text
        style={[
          styles.label,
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
    <Pressable onPress={() => (checked ? undefined : onChange(true))} hitSlop={CONTROL_ROW_HIT_SLOP} {...a11y}>
      {row()}
    </Pressable>
  )
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  label: { flexShrink: 1 },
})
