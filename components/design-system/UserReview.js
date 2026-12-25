import React from 'react'
import { View, Text, StyleSheet } from 'react-native'
import { usePersonalizationTheme } from '../../theme/personalization-theme'
import ReviewContent from './ReviewContent'
import ReviewedProduct from './ReviewedProduct'
import ReviewStars from './ReviewStars'
import Status from './Status'

/**
 * UserReview — свой отзыв в кабинете.
 *
 * Источник: Figma Mobile SDK UI Kit, символ Card/Review/User review (708:11098).
 * Колонка с шагом 12: товар (ReviewedProduct), ряд «звёзды SM и дата», рекомендация, разделы и фото
 * (ReviewPhotos без правки). Дата и время 14/20 Text/Secondary, между ними черта Text/Hint; без времени
 * черты нет. Любая часть не обязательна.
 *
 * `statusText` — состояние отзыва («On moderation»), в макете его нет: Status SM цвета `status` своей
 * строкой под звёздами с датой. Без текста вид прежний.
 *
 * @param {{ product?: { source?: object, brand?: string, name: string }, rating?: number, date?: string,
 *           time?: string, statusText?: string, status?: 'success'|'danger'|'warning'|'info'|'disabled',
 *           recommendation?: string, sections?: Array<{ title?: string, text?: string }>,
 *           photos?: Array<object>, onProductPress?: Function, onPhotoPress?: (index: number) => void,
 *           ratingLabel?: string, photoLabel?: (number: number, count: number) => string,
 *           renderIcon?: (svg: string, color: string, size: number) => React.ReactNode,
 *           style?: object }} props
 */
export default function UserReview({
  product,
  rating,
  date,
  time,
  statusText,
  status = 'info',
  recommendation,
  sections,
  photos,
  onProductPress,
  onPhotoPress,
  ratingLabel,
  photoLabel,
  renderIcon,
  style,
}) {
  const theme = usePersonalizationTheme()
  const { colors } = theme
  const text = [theme.typography.smDefault, { color: colors.textSecondary }]
  const rated = typeof rating === 'number'

  return (
    <View style={[styles.column, style]}>
      {product ? (
        <ReviewedProduct source={product.source} brand={product.brand} name={product.name} onPress={onProductPress} />
      ) : null}
      {rated || date || time ? (
        <View style={styles.rating}>
          {rated ? (
            <ReviewStars rating={rating} size="sm" accessibilityLabel={ratingLabel} renderIcon={renderIcon} style={styles.stars} />
          ) : (
            <View />
          )}
          <View style={styles.date}>
            {date ? <Text style={text}>{date}</Text> : null}
            {date && time ? <Text style={[theme.typography.smDefault, { color: colors.textHint }]}>|</Text> : null}
            {time ? <Text style={text}>{time}</Text> : null}
          </View>
        </View>
      ) : null}
      {statusText ? <Status size="sm" status={status} label={statusText} /> : null}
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
  column: { gap: 12 },
  // Крупному шрифту дата уходит под звёзды.
  rating: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', columnGap: 12, rowGap: 4 },
  stars: { alignSelf: 'center' },
  date: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 4 },
})
