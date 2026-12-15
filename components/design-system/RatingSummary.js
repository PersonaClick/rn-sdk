import React from 'react'
import { View, Text, StyleSheet } from 'react-native'
import { usePersonalizationTheme } from '../../theme/personalization-theme'
import ReviewStars from './ReviewStars'
import { ratingNumber } from './RatingFull'

/**
 * RatingSummary — общая оценка товара в отзывах.
 *
 * Источник: Figma Mobile SDK UI Kit, страница ProductReviews (Product reviews).
 * Оценка 6XL Emphasized 60/64, под ней через 4 звёзды MD (целые, как у ReviewStars), через 16 число
 * отзывов 16/24 Text/Secondary (не обязательно). Звёзды — `rating`, а без него число из `value`.
 *
 * @param {{ value: string, rating?: number, countText?: string,
 *           renderIcon?: (svg: string, color: string, size: number) => React.ReactNode,
 *           style?: object }} props
 */
export default function RatingSummary({ value, rating, countText, renderIcon, style }) {
  const theme = usePersonalizationTheme()
  const { colors } = theme

  return (
    <View style={[styles.column, style]}>
      <View style={styles.rating}>
        <Text style={[theme.typography.xl6Emphasized, { color: colors.textPrimary }]}>{value}</Text>
        {/* Оценку скринридер читает текстом, звёзды её повторяют. */}
        <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
          <ReviewStars rating={ratingNumber(value, rating)} size="md" renderIcon={renderIcon} />
        </View>
      </View>
      {countText ? <Text style={[theme.typography.baseDefault, { color: colors.textSecondary }]}>{countText}</Text> : null}
    </View>
  )
}

const styles = StyleSheet.create({
  column: { gap: 16 },
  rating: { gap: 4 },
})
