import React from 'react'
import { View, Text, StyleSheet } from 'react-native'
import { usePersonalizationTheme } from '../../theme/personalization-theme'
import Avatar from './Avatar'
import ReviewContent from './ReviewContent'
import ReviewStars from './ReviewStars'

/**
 * ProductReview — чужой отзыв о товаре.
 *
 * Источник: Figma Mobile SDK UI Kit, страница ProductReviews (Product reviews).
 * Поля 16, шаг 16. Автор: аватар SM, через 8 имя 18/28 полужирное и дата 14/20 Text/Hint на одной
 * базовой линии (не помещается — уходит на следующую строку). Ниже звёзды SM, рекомендация, разделы и
 * фото — как у UserReview. Любая часть, кроме автора, не обязательна.
 *
 * @param {{ author: string, avatar?: { initials?: string, source?: object, view?: string }, date?: string,
 *           rating?: number, recommendation?: string, sections?: Array<{ title?: string, text?: string }>,
 *           photos?: Array<object>, onPhotoPress?: (index: number) => void,
 *           ratingLabel?: string, photoLabel?: (number: number, count: number) => string,
 *           renderIcon?: (svg: string, color: string, size: number) => React.ReactNode,
 *           style?: object }} props
 */
export default function ProductReview({
  author,
  avatar,
  date,
  rating,
  recommendation,
  sections,
  photos,
  onPhotoPress,
  ratingLabel,
  photoLabel,
  renderIcon,
  style,
}) {
  const theme = usePersonalizationTheme()
  const { colors } = theme

  return (
    <View style={[styles.column, style]}>
      <View style={styles.author}>
        {/* Имя рядом скринридер прочитает сам. */}
        <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
          <Avatar size="sm" initials={avatar?.initials} source={avatar?.source} view={avatar?.view} />
        </View>
        <View style={styles.name}>
          <Text style={[theme.typography.lgEmphasized, { color: colors.textPrimary }]}>{author}</Text>
          {date ? <Text style={[theme.typography.smDefault, { color: colors.textHint }]}>{date}</Text> : null}
        </View>
      </View>
      {typeof rating === 'number' ? (
        <ReviewStars rating={rating} size="sm" accessibilityLabel={ratingLabel} renderIcon={renderIcon} />
      ) : null}
      <ReviewContent
        recommendation={recommendation}
        sections={sections}
        photos={photos}
        onPhotoPress={onPhotoPress}
        photoLabel={photoLabel}
        renderIcon={renderIcon}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  column: { padding: 16, gap: 16 },
  author: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  name: { flex: 1, flexDirection: 'row', flexWrap: 'wrap', alignItems: 'baseline', columnGap: 8 },
})
