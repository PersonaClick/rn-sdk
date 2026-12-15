import React, { useRef } from 'react'
import { View, StyleSheet } from 'react-native'
import { usePersonalizationTheme } from '../../theme/personalization-theme'
import { PERSONALIZATION_ICONS } from '../../constants/icons.constants'
import { starColor } from './Rating'

/**
 * ReviewStars — пять звёзд оценки.
 *
 * Источник: Figma Mobile SDK UI Kit, секция Rating, символ Rating/Review (708:10763).
 * Размеры LG — 32, MD — 24, SM — 20, зазор 2. Закрашенные — Semantic/Warning Subtle, остальные —
 * Neutral Subtle. Половинок в макете нет: оценка округляется до ближайшей целой.
 *
 * С `onChange` звёзды выбираются касанием и протягиванием (1…5); без него — только рисунок.
 * Для скринридера выбираемые — регулируемый элемент (шаг вверх и вниз), нарисованные — картинка
 * с подписью «N/5» (или `accessibilityLabel`).
 *
 * @param {{ rating?: number, size?: 'lg'|'md'|'sm', onChange?: (rating: number) => void,
 *           accessibilityLabel?: string,
 *           renderIcon?: (svg: string, color: string, size: number) => React.ReactNode,
 *           style?: object }} props
 */
export default function ReviewStars({ rating = 0, size = 'lg', onChange, accessibilityLabel, renderIcon, style }) {
  const { colors } = usePersonalizationTheme()
  const side = REVIEW_STAR_SIZES[size] || REVIEW_STAR_SIZES.lg
  const filled = filledStars(rating)
  const editable = typeof onChange === 'function'
  // Последняя выбранная протягиванием: хост зовётся только на смену звезды.
  const picked = useRef(filled)

  const pick = (event) => {
    const next = starAt(event.nativeEvent.locationX, side)
    if (next === picked.current) return
    picked.current = next
    onChange(next)
  }

  const stars = Array.from({ length: STARS }, (_, index) => (
    <View key={index} style={{ width: side, height: side }}>
      {renderIcon ? renderIcon(PERSONALIZATION_ICONS.starFill, starColor(colors, index < filled), side) : null}
    </View>
  ))

  if (!editable) {
    return (
      <View
        accessible
        accessibilityRole="image"
        accessibilityLabel={accessibilityLabel || `${filled}/${STARS}`}
        style={[styles.row, style]}
      >
        {stars}
      </View>
    )
  }

  const change = (next) => {
    if (next !== filled) onChange(next)
  }
  return (
    <View
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel={accessibilityLabel}
      accessibilityValue={{ min: 0, max: STARS, now: filled }}
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      onAccessibilityAction={({ nativeEvent }) =>
        change(nativeEvent.actionName === 'increment' ? Math.min(STARS, filled + 1) : Math.max(1, filled - 1))
      }
      hitSlop={{ top: Math.max(0, (44 - side) / 2), bottom: Math.max(0, (44 - side) / 2) }}
      onStartShouldSetResponder={() => true}
      onMoveShouldSetResponder={() => true}
      onResponderGrant={(event) => {
        picked.current = filled
        pick(event)
      }}
      onResponderMove={pick}
      style={[styles.row, style]}
    >
      {/* Касания — только самой полосы: позиция тогда считается от её края, а не от звезды. */}
      <View pointerEvents="none" style={styles.row}>
        {stars}
      </View>
    </View>
  )
}

/** Сколько звёзд закрашено: ближайшее целое, 0…5. */
export function filledStars(rating) {
  const rounded = Math.round(Number(rating))
  return Number.isFinite(rounded) ? Math.min(STARS, Math.max(0, rounded)) : 0
}

/** Звезда под касанием в `x` от начала полосы: 1…5, за краями — крайняя. */
export function starAt(x, side) {
  const index = Math.floor((x + GAP / 2) / (side + GAP))
  return Math.min(STARS, Math.max(1, index + 1))
}

const STARS = 5
const GAP = 2

export const REVIEW_STAR_SIZES = { lg: 32, md: 24, sm: 20 }

const styles = StyleSheet.create({
  row: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: GAP },
})
