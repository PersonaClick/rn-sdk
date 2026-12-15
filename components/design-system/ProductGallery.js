import React, { useEffect, useState } from 'react'
import { View, Pressable, StyleSheet } from 'react-native'
import { usePersonalizationTheme } from '../../theme/personalization-theme'
import Badge from './Badge'
import Dots from './Dots'
import HeartBadge from './HeartBadge'
import Pager, { clampPage, photoLabel } from './Pager'
import ProductImage from './ProductImage'

/**
 * ProductGallery — фото товара: листаемые квадратные картинки, бейдж, сердце и точки.
 *
 * Источник: Figma Mobile SDK UI Kit, символ Product/Details (817:19561).
 * Картинки во всю ширину, скругление 12; бейдж SM в 12 от левого и нижнего края, сердце LG в 12 от
 * правого и верхнего — они стоят на месте, пока картинки листаются. Под ними через 4 точки-полоски (Dots).
 * Одна картинка — без точек и листания, ни одной — заглушка.
 *
 * Сердце — с `onFavoriteChange`. `selectedIndex` ставит страницу, листание пальцем зовёт
 * `onIndexChange`.
 *
 * @param {{ images?: Array<object>, selectedIndex?: number, onIndexChange?: (index: number) => void,
 *           badgeText?: string, badgeView?: string, isFavorite?: boolean,
 *           onFavoriteChange?: (isFavorite: boolean) => void, onImagePress?: (index: number) => void,
 *           favoriteLabel?: string, imageLabel?: (number: number, count: number) => string,
 *           renderIcon?: (svg: string, color: string, size: number) => React.ReactNode,
 *           style?: object }} props
 */
export default function ProductGallery({
  images = [],
  selectedIndex,
  onIndexChange,
  badgeText,
  badgeView = 'warning',
  isFavorite = false,
  onFavoriteChange,
  onImagePress,
  favoriteLabel,
  imageLabel = photoLabel,
  renderIcon,
  style,
}) {
  const theme = usePersonalizationTheme()
  const [index, setIndex] = useState(selectedIndex ?? 0)
  useEffect(() => {
    if (selectedIndex !== undefined && selectedIndex !== null) setIndex(selectedIndex)
  }, [selectedIndex])
  const count = images.length
  const page = clampPage(index, count)

  const change = (next) => {
    setIndex(next)
    if (onIndexChange) onIndexChange(next)
  }

  const renderPage = (position) => {
    const Page = onImagePress ? Pressable : View
    return (
      <Page
        accessible
        accessibilityRole={onImagePress ? 'imagebutton' : 'image'}
        accessibilityLabel={imageLabel(position + 1, count)}
        {...(onImagePress ? { onPress: () => onImagePress(position) } : null)}
      >
        <ProductImage source={images[position]} style={styles.page} />
      </Page>
    )
  }

  return (
    <View style={[styles.column, style]}>
      <View style={[styles.frame, { borderRadius: theme.radius.buttonLg }]}>
        {count > 0 ? <Pager count={count} index={page} onIndexChange={change} renderPage={renderPage} style={styles.fill} /> : <ProductImage />}
        {badgeText ? (
          <View pointerEvents="none" style={styles.badge}>
            <Badge label={badgeText} size="sm" view={badgeView} />
          </View>
        ) : null}
        {onFavoriteChange ? (
          <HeartBadge
            size="lg"
            checked={isFavorite}
            onChange={onFavoriteChange}
            accessibilityLabel={favoriteLabel}
            renderIcon={renderIcon}
            style={styles.heart}
          />
        ) : null}
      </View>
      {count > 1 ? <Dots count={count} selectedIndex={page} /> : null}
    </View>
  )
}

const INSET = 12

const styles = StyleSheet.create({
  column: { gap: 4 },
  frame: { aspectRatio: 1, overflow: 'hidden' },
  fill: { flex: 1 },
  // Скругляет рамка галереи, не страницы: при перелистывании между ними нет зазоров.
  page: { borderRadius: 0 },
  badge: { position: 'absolute', start: INSET, bottom: INSET, maxWidth: '75%' },
  heart: { position: 'absolute', end: INSET, top: INSET },
})
