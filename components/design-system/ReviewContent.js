import React from 'react'
import { View, Text, StyleSheet } from 'react-native'
import { usePersonalizationTheme } from '../../theme/personalization-theme'
import ReviewPhotos from './ReviewPhotos'

/**
 * ReviewContent — общее у отзывов: рекомендация, разделы и фото. Внутренний: куски колонки с шагом
 * хозяина (UserReview, ProductReview), поэтому без своей обёртки.
 *
 * Рекомендация и заголовок раздела — 16/24 полужирные Text/Primary, текст раздела 16/24
 * Text/Secondary, между ними 4. Пустое не рисуется.
 */
export default function ReviewContent({ recommendation, sections, photos, onPhotoPress, photoLabel, renderIcon }) {
  const theme = usePersonalizationTheme()
  const { colors } = theme
  const strong = [theme.typography.baseEmphasized, { color: colors.textPrimary }]

  return (
    <>
      {recommendation ? <Text style={strong}>{recommendation}</Text> : null}
      {reviewSections(sections).map((section, index) => (
        <View key={index} style={styles.section}>
          {section.title ? <Text style={strong}>{section.title}</Text> : null}
          {section.text ? <Text style={[theme.typography.baseDefault, { color: colors.textSecondary }]}>{section.text}</Text> : null}
        </View>
      ))}
      {photos && photos.length > 0 ? (
        <ReviewPhotos photos={photos} onPhotoPress={onPhotoPress} photoLabel={photoLabel} renderIcon={renderIcon} />
      ) : null}
    </>
  )
}

/** Разделы, в которых есть что показать. */
export function reviewSections(sections) {
  return (sections || []).filter((section) => section && (section.title || section.text))
}

const styles = StyleSheet.create({
  section: { gap: 4 },
})
