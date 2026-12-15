import React from 'react'
import { View, Text, StyleSheet } from 'react-native'
import { fontFor, usePersonalizationTheme } from '../../theme/personalization-theme'
import ReviewStars from './ReviewStars'

/**
 * RatingFull — рейтинг товара, полная форма: пять звёзд, оценка и число отзывов.
 *
 * Источник: Figma Mobile SDK UI Kit, секция Rating, символ Rating/Product/Full (732:17880).
 * Звёзды 24 (ReviewStars MD), оценка 20/24 полужирная Text/Secondary, число отзывов 18/20
 * Text/Hint; зазор 8. Без отзывов все звёзды пустые. Число звёзд — `rating`, а без него сама
 * оценка: «4,7» — пять.
 *
 * @param {{ value: string, reviews: number, rating?: number,
 *           renderIcon?: (svg: string, color: string, size: number) => React.ReactNode,
 *           style?: object }} props
 */
export default function RatingFull({ value, reviews = 0, rating, renderIcon, style }) {
  const theme = usePersonalizationTheme()
  const { colors } = theme

  return (
    <View style={[styles.row, style]}>
      {/* Оценку скринридер читает текстом, звёзды её повторяют. */}
      <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        <ReviewStars rating={ratingStars({ value, reviews, rating })} size="md" renderIcon={renderIcon} />
      </View>
      <View style={styles.numbers}>
        <Text style={[styles.value, { fontFamily: fontFor(theme, '600'), color: colors.textSecondary }]}>{value}</Text>
        <Text style={[styles.count, { fontFamily: fontFor(theme, '400'), color: colors.textHint }]}>{`(${reviews})`}</Text>
      </View>
    </View>
  )
}

/** Оценка для звёзд: без отзывов — 0, иначе `rating`, а без него — число из строки `value`. */
export function ratingStars({ value, reviews, rating }) {
  return reviews > 0 ? ratingNumber(value, rating) : 0
}

/** Оценка числом: `rating`, а без него — число из строки (запятая — то же, что точка). */
export function ratingNumber(value, rating) {
  if (Number.isFinite(rating)) return rating
  const parsed = parseFloat(String(value ?? '').replace(',', '.'))
  return Number.isFinite(parsed) ? parsed : 0
}

const styles = StyleSheet.create({
  row: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 8 },
  numbers: { flexDirection: 'row', alignItems: 'baseline', gap: 2 },
  // Кегль и интерлиньяж не со ступеней шкалы: 20/24 и 18/20.
  value: { fontSize: 20, lineHeight: 24, fontWeight: '600' },
  count: { fontSize: 18, lineHeight: 20, fontWeight: '400' },
})
