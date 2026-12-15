import React from 'react'
import { View, StyleSheet } from 'react-native'
import { usePersonalizationTheme } from '../../theme/personalization-theme'

/**
 * ProgressBar — полоса прогресса.
 *
 * Источник: Figma Mobile SDK UI Kit, символ Progress/Bar (700:15455).
 * Высота 8, радиус 8, дорожка Line/Generic Subtle, заливка Semantic/Info. В макете полоса собрана
 * из десяти делений, здесь она непрерывная. `value` — 0…1.
 *
 * @param {{ value?: number, accessibilityLabel?: string, style?: object }} props
 */
export default function ProgressBar({ value = 0, accessibilityLabel, style }) {
  const { colors, radius } = usePersonalizationTheme()
  const progress = progressFraction(value)

  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={accessibilityLabel}
      accessibilityValue={{ min: 0, max: 100, now: Math.round(progress * 100) }}
      style={[styles.track, { borderRadius: radius.buttonSm, backgroundColor: colors.lineGenericSubtle }, style]}
    >
      <View style={[styles.fill, { width: `${progress * 100}%`, backgroundColor: colors.semanticInfo }]} />
    </View>
  )
}

/** Доля 0…1; не число — 0. */
export function progressFraction(value) {
  const number = Number(value)
  return Number.isFinite(number) ? Math.min(1, Math.max(0, number)) : 0
}

const styles = StyleSheet.create({
  track: { height: 8, overflow: 'hidden' },
  fill: { height: '100%' },
})
