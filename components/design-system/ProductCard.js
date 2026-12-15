import React from 'react'
import { View, Text, Pressable, StyleSheet } from 'react-native'
import { fontFor, usePersonalizationTheme } from '../../theme/personalization-theme'
import ProductImage from './ProductImage'
import Rating from './Rating'
import Badge from './Badge'
import Button from './Button'
import HeartBadge from './HeartBadge'

/**
 * ProductCard — карточка товара.
 *
 * Источник: Figma Mobile SDK UI Kit, секция Card, фрейм Product (126:2263):
 * carousel — колонка 220, grid — колонка на всю ширину ячейки, list — строка с картинкой
 * шириной 120 и ценой с кнопкой внизу справа. Пропорция картинки — imageAspect: на
 * странице ProductCard (88:69) карточка нарисована с 4:3, 1:1 и 3:4, и её высота идёт
 * за картинкой.
 * У трёх типов разные типографика названия и цены и скругление картинки (carousel 12 Button LG,
 * grid 10 Button MD, list 8 Button SM), поэтому они заданы в таблице. Старая цена у всех 14/20
 * Text/Hint, зачёркнута, через 8 на базовой линии цены (у list — под ценой).
 *
 * Собрана из готовых блоков: ProductImage, Rating, Badge (скидка, вид danger), Button.
 * Рейтинг рисуется, только если он передан и не выключен флагом showRating: в API рейтинга
 * нет, поэтому виджеты с данными выключают его по умолчанию.
 *
 * Сердце (HeartBadge MD) — в правом верхнем углу картинки, отступ 4, у всех трёх типов; рисуется с
 * `onFavoriteChange`. Бейдж скидки колонок — в левом нижнем углу картинки, тоже на 4, с сердцем и
 * без него; у list он рядом с ценой.
 * Нажатие на сердце карточку не открывает: оно стоит поверх неё, а не внутри, и для скринридера это
 * отдельный переключатель.
 *
 * @param {{ type?: 'carousel'|'grid'|'list', source?: object,
 *           imageAspect?: 'square'|'landscape'|'portrait', brand?: string, name: string,
 *           rating?: { value: string, reviews: number }, showRating?: boolean,
 *           price: string, oldPrice?: string,
 *           discount?: string, actionText?: string, onAction?: Function, onPress?: Function,
 *           isFavorite?: boolean, onFavoriteChange?: (isFavorite: boolean) => void,
 *           favoriteLabel?: string,
 *           renderIcon?: (svg: string, color: string, size: number) => React.ReactNode,
 *           style?: object }} props
 */
export default function ProductCard({
  type = 'carousel',
  source,
  imageAspect = 'square',
  brand,
  name,
  rating,
  showRating = true,
  price,
  oldPrice,
  discount,
  actionText,
  onAction,
  onPress,
  isFavorite = false,
  onFavoriteChange,
  favoriteLabel,
  renderIcon,
  style,
}) {
  const theme = usePersonalizationTheme()
  const { colors } = theme
  const metrics = TYPES[type] || TYPES.carousel

  const nameBlock = (gap) => (
    <View style={{ gap }}>
      {brand ? (
        <Text style={[theme.typography.xsDefault, { color: colors.textSecondary }]}>{brand}</Text>
      ) : null}
      <Text
        style={[theme.typography[metrics.name], { color: colors.textPrimary }]}
        numberOfLines={2}
      >
        {name}
      </Text>
    </View>
  )
  const ratingRow = rating && showRating ? (
    <Rating value={rating.value} reviews={rating.reviews} renderIcon={renderIcon} />
  ) : null
  // Цены не ломаются посреди числа: не влезают рядом — старая цена уходит на свою строку.
  const priceText = (
    <Text style={[theme.typography[metrics.price], { color: colors.textPrimary }]} numberOfLines={1}>
      {price}
    </Text>
  )
  const oldPriceText = oldPrice ? (
    <Text
      numberOfLines={1}
      style={[
        theme.typography[metrics.oldPrice],
        { fontFamily: fontFor(theme, '400'), color: colors.textHint, textDecorationLine: 'line-through' },
      ]}
    >
      {oldPrice}
    </Text>
  ) : null
  const discountBadge = discount ? <Badge label={discount} size="sm" view="danger" /> : null
  const image = <ProductImage source={source} aspect={imageAspect} style={[styles.image, { borderRadius: theme.radius[metrics.imageRadius] }, metrics.image]} />
  const action = actionText ? (
    <Button label={actionText} size="md" view="primary" onPress={onAction} style={metrics.button} />
  ) : null

  // List: картинка шириной 120 слева, справа колонка — название с рейтингом сверху,
  // цена с кнопкой снизу. Высота строки — большее из картинки и текста.
  // Нажатие на карточку целиком (не на кнопку) — открыть товар.
  const Root = onPress ? Pressable : View

  const hasHeart = typeof onFavoriteChange === 'function'
  // С сердцем стиль хоста — у обёртки: сердце стоит от угла карточки внутри её полей.
  const framed = (card, frame, corner) =>
    hasHeart ? (
      <View style={[frame, style]}>
        <View style={styles.heartFrame}>
          {card}
          <HeartBadge
            checked={isFavorite}
            onChange={onFavoriteChange}
            accessibilityLabel={favoriteLabel}
            hitSlop={HEART_HIT_SLOP}
            renderIcon={renderIcon}
            style={[styles.heart, corner]}
          />
        </View>
      </View>
    ) : (
      card
    )

  if (type === 'list') {
    return framed(
      <Root onPress={onPress} style={[styles.listRow, hasHeart ? null : style]}>
        {image}
        <View style={styles.listColumn}>
          <View style={{ gap: 4 }}>
            {nameBlock(2)}
            {ratingRow}
          </View>
          <View style={styles.listBottom}>
            <View style={styles.listPrice}>
              <View style={styles.priceLine}>
                {priceText}
                {discountBadge}
              </View>
              {oldPriceText}
            </View>
            {action}
          </View>
        </View>
      </Root>,
      null,
      styles.listHeart,
    )
  }

  // Carousel и Grid: картинка, название, рейтинг, цена, кнопка — колонкой с шагом 8.
  // У колонок скидка лежит на картинке внизу слева, отступ 4.
  // Колонка из двух групп: верх (картинка, название, рейтинг) и низ (цена, кнопка).
  // В ряду или карусели карточки тянутся до самой высокой, и лишнее уходит между
  // группами — цена с кнопкой у соседей остаются на одной линии, даже когда название
  // ушло на две строки. В макете такой случай не нарисован: там названия в одну строку.
  const carousel = type === 'carousel' && styles.carousel
  return framed(
    <Root onPress={onPress} style={[styles.column, ...(hasHeart ? [] : [carousel, style])]}>
      <View style={styles.group}>
        <View>
          {image}
          {discountBadge ? <View style={styles.imageBadge}>{discountBadge}</View> : null}
        </View>
        {nameBlock(2)}
        {ratingRow}
      </View>
      <View style={styles.group}>
        <View style={styles.priceRow}>
          {priceText}
          {oldPriceText}
        </View>
        {action}
      </View>
    </Root>,
    [styles.heartFrame, carousel],
    styles.columnHeart,
  )
}

/** Отступ сердца и скидки колонок от углов картинки. */
const HEART_INSET = 4
/** Касание сердца 44x44, не выходя за карточку: у угла места нет, оно растёт внутрь. */
const HEART_HIT_SLOP = { top: HEART_INSET, bottom: 16, left: 16, right: 16 }

const TYPES = {
  carousel: { name: 'baseDefault', price: 'xlEmphasized', oldPrice: 'smDefault', imageRadius: 'buttonLg', button: { alignSelf: 'stretch' } },
  grid: { name: 'baseDefault', price: 'lgEmphasized', oldPrice: 'smDefault', imageRadius: 'buttonMd', button: { alignSelf: 'stretch' } },
  // Кнопка у правого края; не влезла рядом с ценой — переносится под неё туда же.
  list: {
    name: 'smDefault',
    price: 'baseEmphasized',
    oldPrice: 'smDefault',
    imageRadius: 'buttonSm',
    image: { width: 120 },
    button: { marginLeft: 'auto', alignSelf: 'center', flexShrink: 1 },
  },
}

const styles = StyleSheet.create({
  column: { gap: 8, flexGrow: 1, justifyContent: 'space-between' },
  group: { gap: 8 },
  carousel: { width: 220 },
  image: { overflow: 'hidden' },
  imageBadge: { position: 'absolute', bottom: HEART_INSET, start: HEART_INSET },
  heartFrame: { flexGrow: 1 },
  heart: { position: 'absolute', top: HEART_INSET },
  columnHeart: { end: HEART_INSET },
  // Картинка списка — 120, сердце — 24.
  listHeart: { start: 120 - 24 - HEART_INSET },
  // Длинные цены («799 990 ₽» и «1 574 990 ₽») в колонку плитки рядом не влезают: wrap-reverse
  // поднимает старую цену строкой над ценой, и цена с кнопкой остаются на линии соседей.
  priceRow: { flexDirection: 'row', flexWrap: 'wrap-reverse', alignItems: 'baseline', columnGap: 8 },
  listRow: { flexDirection: 'row', gap: 12 },
  listColumn: { flex: 1, justifyContent: 'space-between' },
  // В узкой колонке (360 dp, крупный шрифт) цена, бейдж и кнопка в строку не влезают:
  // бейдж переносится под цену, кнопка — под блок цены.
  listBottom: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: 4, rowGap: 8 },
  listPrice: { flexShrink: 1 },
  priceLine: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: 8, rowGap: 4 },
})
