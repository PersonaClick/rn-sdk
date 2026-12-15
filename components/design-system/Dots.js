import React from 'react'
import { View, StyleSheet } from 'react-native'
import { usePersonalizationTheme } from '../../theme/personalization-theme'

/**
 * Dots — точки-индикатор карусели.
 *
 * Источник: Figma Mobile SDK UI Kit, секция Navigation (90:660),
 * символы Dots (90:669) и Dot (90:685).
 * В макете нарисовано пять точек, число вынесено в API.
 *
 * `view`: `bar` (по умолчанию, как в макете) — полоски 24x4 через 4, ряд 20 высотой; `round` — прежние
 * круги 16 через 12. Активная Brand/Primary, неактивная полоска Semantic/Neutral Subtle, круг
 * Line/Generic. `onDark` — поверх чёрного (просмотр фото отзыва): неактивные Text/Light Hint.
 *
 * @param {{ count: number, selectedIndex?: number, view?: 'round' | 'bar', onDark?: boolean, style?: object }} props
 */
export default function Dots({ count = 0, selectedIndex = 0, view = 'bar', onDark = false, style }) {
  const theme = usePersonalizationTheme()
  const { colors } = theme
  const { gap, ...dot } = dotMetrics(view)
  return (
    <View style={[styles.row, { gap }, style]}>
      {Array.from({ length: Math.max(0, count) }, (_, index) => (
        <View
          key={index}
          style={[
            dot,
            {
              borderRadius: theme.radius.rounded,
              backgroundColor: dotColor(colors, { active: index === selectedIndex, view, onDark }),
            },
          ]}
        />
      ))}
    </View>
  )
}

/** Размеры точки и шаг между ними; неизвестный вид — полоски. */
export function dotMetrics(view = 'bar') {
  return view === 'round' ? { width: 16, height: 16, gap: 12 } : { width: 24, height: 4, gap: 4 }
}

/** Цвет точки из набора `colors` (уже под схему). */
export function dotColor(colors, { active = false, view = 'bar', onDark = false } = {}) {
  if (active) return colors.brandPrimary
  if (onDark) return colors.textLightHint
  return view === 'round' ? colors.lineGeneric : colors.neutralSubtle
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
  },
})
