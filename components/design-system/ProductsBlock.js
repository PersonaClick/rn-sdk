import React, { useState } from 'react'
import { View, StyleSheet } from 'react-native'
import { PERSONALIZATION_ICONS } from '../../constants/icons.constants'
import Title from './Title'
import Button from './Button'
import Dots from './Dots'
import ProductsList from './ProductsList'

/**
 * ProductsBlock — блок товаров: заголовок, товары, у карусели — точки. Товары даёт хост;
 * блок рекомендаций с данными SDK (widgets/RecommenderBlock) рисуется им же.
 *
 * Источник: Figma Mobile SDK UI Kit, секция Card — Recommender/Carousel (90:655),
 * Recommender/Grid (126:1944), Recommender/List (126:2551).
 * Поля 16, заголовок, товары и точки через 16. У карусели заголовок с кнопкой «Show all» и
 * точки-полоски под лентой; лента прокручивается до краёв блока, первая карточка стоит в 16 от края.
 * У плитки и списка только заголовок. Пустой заголовок — без строки заголовка (и без «Show all»).
 *
 * Собран из Title, Button, ProductsList, Dots.
 *
 * @param {{ layout?: 'carousel'|'grid'|'list', title?: string, showAllText?: string,
 *           onShowAll?: Function, showDots?: boolean, products: Array<object>,
 *           imageAspect?: 'square'|'landscape'|'portrait', showRating?: boolean,
 *           onProductAction?: (product: object) => void,
 *           onProductPress?: (product: object) => void,
 *           favoriteIds?: Iterable<string>, onFavoriteChange?: (product: object, isFavorite: boolean) => void,
 *           favoriteLabel?: string,
 *           renderIcon?: (svg: string, color: string, size: number) => React.ReactNode,
 *           style?: object }} props
 */
export default function ProductsBlock({
  layout = 'carousel',
  title,
  showAllText,
  onShowAll,
  showDots = false,
  products = [],
  imageAspect = 'square',
  showRating = true,
  onProductAction,
  onProductPress,
  favoriteIds,
  onFavoriteChange,
  favoriteLabel,
  renderIcon,
  style,
}) {
  const [page, setPage] = useState(0)
  const carousel = layout === 'carousel'

  return (
    <View style={[styles.block, style]}>
      {title ? (
        <Title
          style={styles.inset}
          title={title}
          trailing={
            carousel && showAllText ? (
              <Button
                label={showAllText}
                size="sm"
                view="ghost"
                iconEnd={PERSONALIZATION_ICONS.angleLargeRight}
                renderIcon={renderIcon}
                onPress={onShowAll}
              />
            ) : null
          }
        />
      ) : null}
      <ProductsList
        layout={layout}
        products={products}
        imageAspect={imageAspect}
        showRating={showRating}
        onProductAction={onProductAction}
        onProductPress={onProductPress}
        favoriteIds={favoriteIds}
        onFavoriteChange={onFavoriteChange}
        favoriteLabel={favoriteLabel}
        onFirstVisibleChanged={carousel ? setPage : undefined}
        // Лента прокручивается под край: поле у её содержимого. Плитка и список не прокручиваются, и
        // поле — у самого списка: вложенный в вертикальный список хоста VirtualizedList рисует себя
        // обычным View и contentContainerStyle теряет.
        contentContainerStyle={carousel ? styles.inset : undefined}
        style={carousel ? undefined : styles.inset}
        renderIcon={renderIcon}
      />
      {carousel && showDots ? <Dots count={products.length} selectedIndex={page} style={styles.inset} /> : null}
    </View>
  )
}

const styles = StyleSheet.create({
  block: { gap: 16, paddingVertical: 16 },
  inset: { paddingHorizontal: 16 },
})
