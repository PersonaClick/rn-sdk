import React from 'react'
import { View, StyleSheet } from 'react-native'
import { PERSONALIZATION_ICONS } from '../../constants/icons.constants'
import ProductsList from './ProductsList'
import EmptyState from './EmptyState'
import State from './State'
import Loader from './Loader'
import Count from './Count'
import Button from './Button'

/**
 * Catalog — экран каталога: заголовок, плитка или список товаров, внизу лоадер,
 * счётчик и кнопка «загрузить ещё».
 *
 * Источник: Figma Mobile SDK UI Kit, секция Card — Search results (167:4477) и
 * Category (167:4856). Оба одной формы, разница только в заголовке: у выдачи
 * SearchResultsTitle, у категории Title с переключателем вида. Поэтому заголовок
 * здесь — слот, а не вариант. Три нижних элемента в макете скрываемые
 * (showLoader, showCount, showLoadMore); во фреймах с лоадером (296:3544, 299:6606)
 * счётчика и кнопки нет — на время загрузки лоадер встаёт на их место. Заголовок и товары через 16
 * (у заголовка выдачи ещё его поле 8), низ — через 16 и своё поле 16 сверху, счётчик и кнопка
 * через 16.
 *
 * Пустая выдача — Search Results/Empty State (319:7743), Catalog/No results (733:20257): заголовок
 * тот же, вместо плитки State — лупа 80 Neutral Subtle и сообщение 18/28. Показывается, когда задан
 * emptyText и товаров нет.
 *
 * Ошибка загрузки в макете не нарисована, поэтому собрана из тех же деталей: текст errorText
 * в EmptyState и под ним кнопка retryText того же вида, что «загрузить ещё». Показывается
 * вместо плитки и пустого состояния, когда задан errorText и товаров нет.
 *
 * @param {{ header?: React.ReactNode, layout?: 'grid'|'list', products: Array<object>,
 *           imageAspect?: 'square'|'landscape'|'portrait', showRating?: boolean,
 *           onProductAction?: (product: object) => void, onProductPress?: (product: object) => void,
 *           favoriteIds?: Iterable<string>, onFavoriteChange?: (product: object, isFavorite: boolean) => void,
 *           favoriteLabel?: string,
 *           emptyText?: string, errorText?: string, retryText?: string, onRetry?: Function,
 *           loading?: boolean,
 *           count?: { prefix: string, shown: number, separator: string, total: number },
 *           loadMoreText?: string, onLoadMore?: Function,
 *           renderIcon?: (svg: string, color: string, size: number) => React.ReactNode,
 *           style?: object }} props
 */
export default function Catalog({
  header,
  layout = 'grid',
  products = [],
  imageAspect = 'square',
  showRating = true,
  onProductAction,
  onProductPress,
  favoriteIds,
  onFavoriteChange,
  favoriteLabel,
  emptyText,
  errorText,
  retryText,
  onRetry,
  loading = false,
  count,
  loadMoreText,
  onLoadMore,
  renderIcon,
  style,
}) {
  return (
    <View style={[styles.column, style]}>
      {header}
      {products.length === 0 && errorText ? (
        <View style={styles.error}>
          <EmptyState message={errorText} style={styles.errorMessage} />
          {retryText ? (
            <Button
              label={retryText}
              size="md"
              view="secondary"
              iconStart={PERSONALIZATION_ICONS.arrowRotateCw}
              renderIcon={renderIcon}
              onPress={onRetry}
              style={styles.retry}
            />
          ) : null}
        </View>
      ) : products.length === 0 && emptyText ? (
        <State icon={PERSONALIZATION_ICONS.magnifier} message={emptyText} renderIcon={renderIcon} style={styles.empty} />
      ) : (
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
          renderIcon={renderIcon}
        />
      )}
      {loading || (count && !loading) || (loadMoreText && !loading) ? (
        <View style={styles.footer}>
          {loading ? <Loader /> : null}
          {count && !loading ? (
            <Count prefix={count.prefix} shown={count.shown} separator={count.separator} total={count.total} />
          ) : null}
          {loadMoreText && !loading ? (
            <Button
              label={loadMoreText}
              size="md"
              view="secondary"
              iconStart={PERSONALIZATION_ICONS.arrowRotateCw}
              renderIcon={renderIcon}
              onPress={onLoadMore}
              style={styles.loadMore}
            />
          ) : null}
        </View>
      ) : null}
    </View>
  )
}

const styles = StyleSheet.create({
  column: { gap: 16 },
  // Поле 16 над низом: от товаров до счётчика 32, как в макете.
  footer: { gap: 16, paddingTop: 16 },
  // Поле State сверху — уже шаг колонки.
  empty: { paddingTop: 0 },
  loadMore: { alignSelf: 'stretch' },
  // Тот же вертикальный отступ 92, что у EmptyState, но вокруг текста с кнопкой.
  error: { paddingBottom: 92, alignItems: 'center', gap: 16 },
  errorMessage: { paddingBottom: 0, alignSelf: 'stretch' },
  // Кнопка кита прижимается к началу колонки (alignSelf flex-start): «Retry» — по центру под текстом.
  retry: { alignSelf: 'center' },
})
