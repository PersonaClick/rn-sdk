import React from 'react'
import { View, Text, StyleSheet } from 'react-native'
import { usePersonalizationTheme } from '../../theme/personalization-theme'

/**
 * Status — точка состояния с подписью.
 *
 * Источник: Figma Mobile SDK UI Kit, секция Status (686:7073).
 * Зазор 4; точка LG — 12 с подписью Base 16/24, MD — 10 и SM 14/20, SM — 8 и XS 12/16. Цвет точки —
 * семантический, у disabled — Neutral Subtle; подпись Text/Secondary. `showLabel={false}` прячет
 * подпись, но скринридер её читает.
 *
 * @param {{ status?: 'success'|'danger'|'warning'|'info'|'disabled', label?: string,
 *           size?: 'lg'|'md'|'sm', showLabel?: boolean, style?: object }} props
 */
export default function Status({ status = 'success', label, size = 'lg', showLabel = true, style }) {
  const theme = usePersonalizationTheme()
  const { colors } = theme
  const metrics = STATUS_SIZES[size] || STATUS_SIZES.lg

  return (
    <View accessible={!!label} accessibilityLabel={label} style={[styles.row, style]}>
      <View
        style={{
          width: metrics.dot,
          height: metrics.dot,
          borderRadius: theme.radius.rounded,
          backgroundColor: statusColor(colors, status),
        }}
      />
      {showLabel && label ? (
        <Text style={[theme.typography[metrics.typography], styles.label, { color: colors.textSecondary }]}>{label}</Text>
      ) : null}
    </View>
  )
}

/** Цвет точки из набора `colors` (уже под схему). Неизвестное состояние — как disabled. */
export function statusColor(colors, status) {
  return colors[STATUS_TOKENS[status] || STATUS_TOKENS.disabled]
}

const STATUS_TOKENS = {
  success: 'semanticSuccess',
  danger: 'semanticDanger',
  warning: 'semanticWarning',
  info: 'semanticInfo',
  disabled: 'neutralSubtle',
}

export const STATUS_SIZES = {
  lg: { dot: 12, typography: 'baseDefault' },
  md: { dot: 10, typography: 'smDefault' },
  sm: { dot: 8, typography: 'xsDefault' },
}

const styles = StyleSheet.create({
  row: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 4 },
  label: { flexShrink: 1 },
})
