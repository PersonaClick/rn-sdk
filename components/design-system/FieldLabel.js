import React from 'react'
import { View, Text, StyleSheet } from 'react-native'
import { fontFor, usePersonalizationTheme } from '../../theme/personalization-theme'
import { PERSONALIZATION_FONT_WEIGHT } from '../../constants/typography.constants'

/**
 * FieldLabel — подпись над полем ввода.
 *
 * Источник: Figma Mobile SDK UI Kit, символ Label (665:14922).
 * Начертание Medium: LG — 18/24, MD — 16/20, SM — 14/16; поле снизу 8. Цвет: Text/Secondary,
 * ошибка — Semantic/Danger, выключенное поле — Text/Hint.
 *
 * Внимание: кегль и интерлиньяж не совпадают со ступенями PERSONALIZATION_TYPOGRAPHY, поэтому
 * заданы здесь.
 *
 * @param {{ label: string, size?: 'lg'|'md'|'sm', state?: 'default'|'danger'|'disabled',
 *           style?: object }} props
 */
export default function FieldLabel({ label, size = 'lg', state = 'default', style }) {
  const theme = usePersonalizationTheme()
  const weight = PERSONALIZATION_FONT_WEIGHT.medium

  return (
    <View style={[styles.row, style]}>
      <Text
        style={[
          styles.text,
          fieldTextStyle(size),
          { fontFamily: fontFor(theme, weight), fontWeight: weight, color: fieldTextColor(theme.colors, state) },
        ]}
      >
        {label}
      </Text>
    </View>
  )
}

/** Кегль подписи и сообщения поля: LG — 18/24, MD — 16/20, SM — 14/16. */
export function fieldTextStyle(size) {
  return FIELD_TEXT[size] || FIELD_TEXT.lg
}

/** Цвет подписи и сообщения поля в состоянии `state`. */
export function fieldTextColor(colors, state) {
  if (state === 'danger') return colors.semanticDanger
  return state === 'disabled' ? colors.textHint : colors.textSecondary
}

const FIELD_TEXT = {
  lg: { fontSize: 18, lineHeight: 24 },
  md: { fontSize: 16, lineHeight: 20 },
  sm: { fontSize: 14, lineHeight: 16 },
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', paddingBottom: 8 },
  text: { flexShrink: 1 },
})
