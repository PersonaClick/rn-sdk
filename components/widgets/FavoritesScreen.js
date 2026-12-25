import React, { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react'
import { View, FlatList, StyleSheet } from 'react-native'
import { awaitInstance } from '../../lib/facade/facade'
import { favoritesOf } from '../../lib/favorites'
import { popupsV3Of } from '../../lib/popupsV3'
import { usePersonalizationTheme } from '../../theme/personalization-theme'
import { PERSONALIZATION_ICONS } from '../../constants/icons.constants'
import PageTitle from '../design-system/PageTitle'
import ProductsList from '../design-system/ProductsList'
import State from '../design-system/State'
import Loader from '../design-system/Loader'
import {
  FAVORITES_ACTION_TEXT,
  FAVORITES_CONTINUE_TEXT,
  FAVORITES_EMPTY_TEXT,
  FAVORITES_SCREEN_NAME,
  FAVORITES_TITLE,
  favoritesBlockCode,
  favoritesView,
  refreshFavorites,
} from './favoritesSupport'

const NO_STORE = Object.freeze({ items: Object.freeze([]), ids: new Set(), loaded: false })
const noSubscription = () => () => {}

/**
 * FavoritesScreen — экран избранного: заголовок, плитка карточек товара в две колонки с залитыми
 * сердцами, пустое состояние (сердце контуром, текст, «Continue shopping») и загрузчик. Заголовок
 * прокручивается с плиткой, как у экранов категории и поиска. Макет Figma PersonalAccount /
 * Favorites (651:8256) и Favorites / No favorites (730:12669); собран из готового: PageTitle,
 * ProductsList (плитка), State, Loader.
 *
 * Источник правды — хранилище кита на устройстве (`PersonalizationFavorites.of(sdk)`): экран сразу
 * рисует его список и подписан на него, так что сердце, нажатое в другом месте (корзина), видно
 * сразу. Сердце на этом экране всегда залито; нажатие убирает товар (`remove_wish`), карточка уходит.
 *
 * `blockCode` — необязательный код блока рекомендаций с алгоритмом «Избранное»: на каждый показ
 * экрана — один запрос (`recommend(code, { extended: 1 })`, как у блока рекомендаций кита) и
 * слияние ответа с хранилищем (метка удаления — пропуск, есть — свежий снимок на том же месте,
 * новый — в конец; событий нет). Ответ блок отдаёт только по товарам в наличии и без корзины, поэтому
 * локальные товары, которых в нём нет, остаются. Ошибка или пустой ответ список не трогают: строка в
 * лог и `onError`, без экрана ошибки. Без `blockCode` сервер не трогается. Пока записи не прочитаны с
 * устройства или идёт запрос, а список пуст, — загрузчик, не пустое состояние.
 *
 * Попапы v3: на каждый показ — `PersonalizationPopups.of(sdk).screenOpened(screenName)`
 * (`favorites` по умолчанию, `null` — не сообщать). Показ — монтирование и каждый переход `active`
 * в `true`: навигации хоста, которая держит скрытые экраны смонтированными, нужно передавать, на
 * экране ли этот. Новый показ — и новый запрос блока.
 *
 * Нажатие на товар (`onProductPress`) и кнопка карточки отдают товар кита из хранилища; источник
 * перехода не ставится. Кнопка карточки («Add to cart» по умолчанию) — только с `onProductAction`;
 * `productActionText: null` убирает её и с обработчиком. «Continue shopping» — с `onContinueShopping`,
 * без него кнопки нет.
 *
 * Инстанс SDK: `sdk` явно, иначе `shopId` (или единственный зарегистрированный) через
 * `awaitInstance` фасада.
 *
 * @param {object} props см. PersonalizationFavoritesScreenProps в ui.d.ts
 */
export default function FavoritesScreen({
  sdk: sdkProp,
  shopId,
  blockCode = null,
  screenName = FAVORITES_SCREEN_NAME,
  active = true,
  title = FAVORITES_TITLE,
  emptyText = FAVORITES_EMPTY_TEXT,
  continueShoppingText = FAVORITES_CONTINUE_TEXT,
  productActionText = FAVORITES_ACTION_TEXT,
  showRating = true,
  imageAspect = 'square',
  onBack,
  onProductPress,
  onProductAction,
  onContinueShopping,
  onError,
  favoriteLabel,
  renderIcon,
  style,
}) {
  const { colors } = usePersonalizationTheme()
  const [resolvedSdk, setResolvedSdk] = useState(sdkProp ?? null)
  useEffect(() => {
    if (sdkProp) {
      setResolvedSdk(sdkProp)
      return undefined
    }
    return awaitInstance(shopId ?? null, (instance) => setResolvedSdk(instance))
  }, [sdkProp, shopId])
  const sdk = sdkProp ?? resolvedSdk

  const store = useMemo(() => (sdk ? favoritesOf(sdk) : null), [sdk])
  const subscribe = useCallback((listener) => (store ? store.subscribe(listener) : noSubscription()), [store])
  const current = useSyncExternalStore(subscribe, () => (store ? store.snapshot : NO_STORE))

  const onErrorRef = useRef(onError)
  onErrorRef.current = onError

  // Попапы v3: экран показан.
  useEffect(() => {
    if (!active || !sdk || typeof screenName !== 'string' || !screenName) return
    try {
      popupsV3Of(sdk).screenOpened(screenName)
    } catch (error) {
      console.log('[Favorites] screenOpened failed', (error && error.message) || error)
    }
  }, [active, sdk, screenName])

  // Блок «Избранное»: один запрос на показ. «Идёт запрос» — пока нет ответа этого показа для этого
  // хранилища и кода, с первого кадра показа: пустой список не мигает пустым состоянием до эффекта.
  const code = active ? favoritesBlockCode(blockCode) : null
  const [answered, setAnswered] = useState(null)
  useEffect(() => {
    if (!code) {
      setAnswered(null)
      return undefined
    }
    if (!sdk || !store) return undefined
    let alive = true
    refreshFavorites({ sdk, store, blockCode: code, onError: (error) => onErrorRef.current && onErrorRef.current(error) }).then(() => {
      if (alive) setAnswered({ store, code })
    })
    return () => {
      alive = false
    }
  }, [sdk, store, code])
  const requesting = !!code && !(answered && answered.store === store && answered.code === code)

  // Кнопка без обработчика была бы мёртвой: текст — только вместе с `onProductAction`.
  const actionText = onProductAction && productActionText ? productActionText : null
  const products = useMemo(
    () => current.items.map((item) => (actionText ? { ...item.product, actionText } : item.product)),
    [current.items, actionText],
  )
  const stored = (card) => {
    const item = current.items.find((entry) => entry.id === card.id)
    return item ? item.product : null
  }
  const view = favoritesView({ count: products.length, loaded: current.loaded, requesting })

  let grid = null
  let empty = null
  if (view === 'list') {
    grid = (
      <ProductsList
        layout="grid"
        products={products}
        imageAspect={imageAspect}
        showRating={showRating}
        onProductPress={
          onProductPress
            ? (card) => {
                const product = stored(card)
                if (product) onProductPress(product)
              }
            : undefined
        }
        onProductAction={
          onProductAction
            ? (card) => {
                const product = stored(card)
                if (product) onProductAction(product)
              }
            : undefined
        }
        favoriteIds={current.ids}
        // Здесь всё в избранном: любое нажатие на сердце убирает товар.
        onFavoriteChange={(card) => store && store.remove(card.id)}
        favoriteLabel={favoriteLabel}
        renderIcon={renderIcon}
      />
    )
  } else if (view === 'loader') {
    empty = (
      <View style={styles.center}>
        <Loader />
      </View>
    )
  } else {
    empty = (
      <State
        icon={PERSONALIZATION_ICONS.heart}
        message={emptyText}
        actionText={onContinueShopping ? continueShoppingText : undefined}
        onAction={onContinueShopping}
        renderIcon={renderIcon}
        style={styles.fill}
      />
    )
  }

  return (
    <View style={[styles.screen, { backgroundColor: colors.backgroundGeneric }, style]}>
      {/* Внешний скролл — FlatList, а не ScrollView: плитка внутри сама FlatList. Заголовок прокручивается
          вместе с плиткой, как у CategoryScreen и SearchResultsScreen; пустое и загрузчик — на всё
          оставшееся место под ним. */}
      <FlatList
        data={grid ? ONE : NONE}
        keyExtractor={() => 'favorites'}
        renderItem={() => <View style={styles.list}>{grid}</View>}
        ListHeaderComponent={<PageTitle title={title} onBack={onBack} renderIcon={renderIcon} style={styles.title} />}
        ListEmptyComponent={empty}
        contentContainerStyle={styles.content}
      />
    </View>
  )
}

const ONE = [0]
const NONE = []

const styles = StyleSheet.create({
  screen: { flex: 1 },
  // Пустое и загрузчик растягиваются на остаток высоты экрана.
  content: { flexGrow: 1 },
  // Над заголовком поля нет, по бокам 16; плитка — через 16, с полями 16 (снизу — 16 до конца прокрутки).
  title: { paddingHorizontal: 16 },
  list: { padding: 16 },
  fill: { flex: 1 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
})
