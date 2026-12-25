import React, { useCallback, useMemo, useRef } from 'react'
import { View, FlatList, StyleSheet } from 'react-native'
import ProductCard from './ProductCard'
import { favoriteIdSet } from './favoriteSupport'

/**
 * ProductsList — лента, плитка и список карточек товара на одном FlatList.
 *
 * Источник: Figma Mobile SDK UI Kit, секция Card — Products Carousel (203:6296)
 * и Products Grid (203:4766) в видах Grid и List.
 * Карусель — карточки carousel горизонтально с шагом 16; плитка — карточки grid
 * в две колонки с шагом 16 по обеим осям; список — карточки list столбиком с шагом 16.
 *
 * Товар: { id, name, price, source?, brand?, rating?: { value, reviews }, oldPrice?,
 * discount?, actionText?, url?, deeplink? } — строки уже отформатированы, локализация за
 * интегратором. Виджеты с данными собирают его из товара API одним маппером
 * (widgets/productSupport).
 *
 * Сердца на карточках — с `onFavoriteChange`; отмечены товары из `favoriteIds`. Набором владеет хост.
 *
 * @param {{ layout?: 'carousel'|'grid'|'list', products: Array<object>,
 *           imageAspect?: 'square'|'landscape'|'portrait', showRating?: boolean,
 *           onProductAction?: (product: object) => void,
 *           onProductPress?: (product: object) => void,
 *           favoriteIds?: Iterable<string>, onFavoriteChange?: (product: object, isFavorite: boolean) => void,
 *           favoriteLabel?: string,
 *           onFirstVisibleChanged?: (index: number) => void,
 *           renderIcon?: (svg: string, color: string, size: number) => React.ReactNode,
 *           contentContainerStyle?: object, style?: object }} props
 */
export default function ProductsList({
  layout = 'carousel',
  products = [],
  imageAspect = 'square',
  showRating = true,
  onProductAction,
  onProductPress,
  favoriteIds,
  onFavoriteChange,
  favoriteLabel,
  onFirstVisibleChanged,
  renderIcon,
  contentContainerStyle,
  style,
}) {
  const favorites = useMemo(() => favoriteIdSet(favoriteIds), [favoriteIds])
  const lastFirst = useRef(-1)
  const onViewableItemsChanged = useRef(({ viewableItems }) => {
    const first = viewableItems.length ? viewableItems[0].index : -1
    if (first >= 0 && first !== lastFirst.current) {
      lastFirst.current = first
      onFirstVisibleChanged && onFirstVisibleChanged(first)
    }
  }).current

  const renderItem = useCallback(
    ({ item }) =>
      item === GRID_FILLER ? (
        <View style={styles.gridCell} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden />
      ) : (
        <View style={layout === 'grid' ? styles.gridCell : undefined}>
          <ProductCard
            type={layout}
            source={item.source}
            imageAspect={imageAspect}
            brand={item.brand}
            name={item.name}
            rating={item.rating}
            showRating={showRating}
            price={item.price}
            oldPrice={item.oldPrice}
            discount={item.discount}
            actionText={item.actionText}
            onAction={onProductAction ? () => onProductAction(item) : undefined}
            onPress={onProductPress ? () => onProductPress(item) : undefined}
            isFavorite={favorites.has(String(item.id))}
            onFavoriteChange={onFavoriteChange ? (isFavorite) => onFavoriteChange(item, isFavorite) : undefined}
            favoriteLabel={favoriteLabel}
            renderIcon={renderIcon}
          />
        </View>
      ),
    [layout, imageAspect, showRating, onProductAction, onProductPress, favorites, onFavoriteChange, favoriteLabel, renderIcon]
  )

  const carousel = layout === 'carousel'
  // Нечётная плитка: последняя карточка — в своей колонке, а не во всю ширину ряда (пустая ячейка рядом).
  const data = useMemo(
    () => (layout === 'grid' && products.length % 2 === 1 ? [...products, GRID_FILLER] : products),
    [layout, products],
  )
  return (
    <FlatList
      key={layout}
      data={data}
      keyExtractor={(item, index) => (item === GRID_FILLER ? 'grid-filler' : item.id || String(index))}
      renderItem={renderItem}
      horizontal={carousel}
      numColumns={layout === 'grid' ? 2 : 1}
      showsHorizontalScrollIndicator={false}
      // Плитка и список сами не скроллят: их высоту задаёт содержимое,
      // прокрутка остаётся за экраном хоста.
      scrollEnabled={carousel}
      ItemSeparatorComponent={carousel ? HorizontalGap : VerticalGap}
      columnWrapperStyle={layout === 'grid' ? styles.gridRow : undefined}
      onViewableItemsChanged={carousel ? onViewableItemsChanged : undefined}
      viewabilityConfig={carousel ? VIEWABILITY : undefined}
      // Поля вокруг ленты (например у карусели в листе сторис): прокручиваются вместе с ней.
      contentContainerStyle={contentContainerStyle}
      style={style}
    />
  )
}

const VIEWABILITY = { itemVisiblePercentThreshold: 100 }
/** Пустая ячейка рядом с последней карточкой нечётной плитки. */
const GRID_FILLER = Object.freeze({ filler: true })
const HorizontalGap = () => <View style={styles.horizontalGap} />
const VerticalGap = () => <View style={styles.verticalGap} />

const styles = StyleSheet.create({
  horizontalGap: { width: 16 },
  verticalGap: { height: 16 },
  gridRow: { gap: 16 },
  gridCell: { flex: 1 },
})
