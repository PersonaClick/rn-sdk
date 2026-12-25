import React, { useCallback, useEffect, useRef, useState } from 'react'
import { View, Text, ScrollView, StyleSheet } from 'react-native'
import { awaitInstance } from '../../lib/facade/facade'
import { popupsV3Of } from '../../lib/popupsV3'
import { usePersonalizationTheme } from '../../theme/personalization-theme'
import { PERSONALIZATION_ICONS } from '../../constants/icons.constants'
import { PERSONALIZATION_SPACING } from '../../constants/spacing.constants'
import PageTitle from '../design-system/PageTitle'
import ButtonGroup from '../design-system/ButtonGroup'
import OrderCard from '../design-system/OrderCard'
import State from '../design-system/State'
import EmptyState from '../design-system/EmptyState'
import Button from '../design-system/Button'
import Loader from '../design-system/Loader'
import {
  ORDERS_SCREEN_NAME,
  defaultOrdersTab,
  loadOrders,
  orderItems,
  orderProducts,
  ordersOf,
  ordersTexts,
  ordersView,
  splitOrders,
} from './ordersSupport'

const NO_ORDERS = Object.freeze([])
const LOADING = Object.freeze({ status: 'loading', orders: NO_ORDERS })

/**
 * OrdersScreen — заказы покупателя: заголовок, вкладки Current / Finished и карточки заказов. Макет
 * Figma PersonalAccount / Orders / Current (672:20183), Finished (667:16275) и No orders (651:8254);
 * собран из готового: PageTitle, ButtonGroup (Secondary MD, текст, на всю ширину), OrderCard, State,
 * EmptyState (ошибка), Loader. Заголовок прокручивается с содержимым, как у остальных экранов кита.
 *
 * Заказы — только от хоста: история заказов API требует секрет магазина, кит его не хранит и не
 * шлёт. `loadOrders` — загрузчик хоста (промис массива `PersonalizationOrder`); статусы, даты и
 * способ получения — строки хоста, кит их не форматирует. Вкладка заказа — `finished`; порядок — как
 * отдал хост. По умолчанию открыта Current, а если текущих нет и завершённые есть — Finished; выбор
 * пользователя держится и после перезагрузки. Пустая вкладка — короткий текст по центру области списка
 * (LG Default, Text/Hint), без иконки и кнопки; заказов нет совсем — State без вкладок: иконка bags,
 * текст и «Place an order» (только с `onStartShopping`). Без загрузчика экран заказов не знает и
 * показывает Loader, а не «заказов нет»; загрузчик, заданный уже показанному экрану, который ещё ничего
 * не загрузил, запускает загрузку сразу.
 *
 * Карточка: `statusText`, `delivery`, полоса цвета `status`, товары (бейдж количества — функция хоста
 * `quantityText`, по умолчанию «1 pc», «2 pcs», меньше 1 — без бейджа; цена хоста) и кнопка
 * `actionText` — только вместе с `onOrderAction`. Нажатие на карточку — `onOrderClick(order)`, на
 * товар — `onProductClick(order, item)`.
 *
 * Показ — монтирование и каждый переход `active` в `true`: на каждый — загрузка заново (статусы
 * меняются) и `PersonalizationPopups.of(sdk).screenOpened(screenName)` (`orders` по умолчанию, `null`
 * — не сообщать). Первая загрузка — Loader; её ошибка — текст и «Retry», как у экрана подписок, и
 * `onError`. Перезагрузка — только после ответа загрузчика хоста: пока она идёт, загруженное остаётся на
 * экране; её сбой загруженное не прячет — только `onError`. Ответ прежней загрузки после новой
 * отбрасывается.
 *
 * Инстанс SDK нужен экрану только для кода экрана: `sdk` явно, иначе `shopId` (или единственный
 * зарегистрированный) через `awaitInstance` фасада, и только если есть код; без инстанса экран
 * работает и ничего не сообщает. Безопасную зону экран не держит — его рамкой занимается хост.
 *
 * @param {object} props см. PersonalizationOrdersScreenProps в ui.d.ts
 */
export default function OrdersScreen({
  sdk: sdkProp,
  shopId,
  screenName = ORDERS_SCREEN_NAME,
  active = true,
  loadOrders: loader,
  onBack,
  onOrderClick,
  onProductClick,
  onOrderAction,
  onStartShopping,
  onError,
  quantityText,
  renderIcon,
  style,
  ...rest
}) {
  const theme = usePersonalizationTheme()
  const { colors } = theme
  const texts = ordersTexts(rest)

  // Инстанс нужен только для кода экрана: без кода его не ищем.
  const reports = typeof screenName === 'string' && screenName.length > 0
  const [resolvedSdk, setResolvedSdk] = useState(sdkProp ?? null)
  useEffect(() => {
    if (sdkProp) {
      setResolvedSdk(sdkProp)
      return undefined
    }
    if (!reports) return undefined
    return awaitInstance(shopId ?? null, (instance) => setResolvedSdk(instance))
  }, [sdkProp, shopId, reports])
  const sdk = sdkProp ?? resolvedSdk

  // Попапы v3: экран показан.
  useEffect(() => {
    if (!active || !sdk || !reports) return
    try {
      popupsV3Of(sdk).screenOpened(screenName)
    } catch (error) {
      console.log('[Orders] screenOpened failed', (error && error.message) || error)
    }
  }, [active, sdk, screenName])

  const loaderRef = useRef(loader)
  loaderRef.current = loader
  const onErrorRef = useRef(onError)
  onErrorRef.current = onError
  const reportError = useCallback((error) => {
    try {
      if (onErrorRef.current) onErrorRef.current(error)
    } catch (e) {
      // Колбэк хоста не ломает экран.
    }
  }, [])

  // Загрузка: 'loading' (первая) | 'content' | 'error'. 'content' — только ответ загрузчика хоста.
  // Номер запуска отбрасывает ответы прежних.
  const [state, setState] = useState(LOADING)
  const run = useRef(0)
  const alive = useRef(true)
  useEffect(() => {
    alive.current = true
    return () => {
      alive.current = false
    }
  }, [])
  // Запускалась ли загрузка с загрузчиком хоста (иначе загрузчик, заданный показанному экрану, грузит сразу).
  const loadedWithLoader = useRef(false)
  const load = useCallback(() => {
    const current = ++run.current
    const hostLoader = loaderRef.current
    loadedWithLoader.current = typeof hostLoader === 'function'
    // Без загрузчика заказов экран не знает: Loader, а не «заказов нет»; первая настоящая загрузка
    // потом — первая, с Loader и ошибкой с «Retry».
    if (typeof hostLoader !== 'function') {
      setState(LOADING)
      return
    }
    // Ответ загрузчика хоста остаётся, пока идёт перезагрузка; без него — Loader.
    setState((previous) => (previous.status === 'content' ? previous : LOADING))
    loadOrders(hostLoader).then(
      (list) => {
        if (!alive.current || current !== run.current) return
        setState({ status: 'content', orders: ordersOf(list) })
      },
      (error) => {
        if (!alive.current || current !== run.current) return
        console.log('[Orders] loadOrders failed', (error && error.message) || error)
        // Сбой перезагрузки загруженное не прячет.
        setState((previous) => (previous.status === 'content' ? previous : { status: 'error', orders: NO_ORDERS }))
        reportError(error)
      },
    )
  }, [reportError])

  // Показ: загрузка заново на каждый.
  useEffect(() => {
    if (active) load()
  }, [active, load])

  // Загрузчик задан уже показанному экрану, который с загрузчиком ещё не грузил (хост часто задаёт
  // свойства после показа): загрузка сразу, не дожидаясь следующего показа. Смена одного загрузчика
  // на другой загрузку не запускает.
  const hasLoader = typeof loader === 'function'
  useEffect(() => {
    if (active && hasLoader && !loadedWithLoader.current) load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hasLoader])

  // Вкладка пользователя; пока её нет — по умолчанию для загруженного.
  const [picked, setPicked] = useState(null)
  const view = ordersView(state)

  let body
  if (view === 'list') {
    const tabs = splitOrders(state.orders)
    const tab = picked ?? defaultOrdersTab(tabs)
    const shown = tabs[tab]
    body = (
      <View style={styles.body}>
        <ButtonGroup
          items={[{ label: texts.currentText }, { label: texts.finishedText }]}
          selectedIndex={tab === 'finished' ? 1 : 0}
          size="md"
          view="secondary"
          fullWidth
          onSelect={(index) => setPicked(index === 1 ? 'finished' : 'current')}
        />
        {shown.length > 0 ? (
          shown.map((order) => {
            const items = orderItems(order)
            const actionText = onOrderAction && typeof order.actionText === 'string' && order.actionText ? order.actionText : undefined
            return (
              <OrderCard
                key={order.id}
                title={typeof order.statusText === 'string' ? order.statusText : ''}
                delivery={typeof order.delivery === 'string' && order.delivery ? order.delivery : undefined}
                status={order.status || 'neutral'}
                products={orderProducts(order, quantityText)}
                actionText={actionText}
                onAction={actionText ? () => onOrderAction(order) : undefined}
                onPress={onOrderClick ? () => onOrderClick(order) : undefined}
                onProductPress={onProductClick ? (index) => onProductClick(order, items[index]) : undefined}
              />
            )
          })
        ) : (
          <View style={styles.noOrders}>
            <Text style={[theme.typography.lgDefault, styles.noOrdersText, { color: colors.textHint }]}>
              {tab === 'finished' ? texts.noFinishedText : texts.noCurrentText}
            </Text>
          </View>
        )}
      </View>
    )
  } else if (view === 'empty') {
    body = (
      <State
        icon={PERSONALIZATION_ICONS.bags}
        message={texts.emptyText}
        actionText={onStartShopping ? texts.startShoppingText : undefined}
        onAction={onStartShopping}
        renderIcon={renderIcon}
        style={styles.fill}
      />
    )
  } else if (view === 'error') {
    body = (
      <View style={styles.error}>
        <EmptyState message={texts.errorText} style={styles.errorMessage} />
        <Button
          label={texts.retryText}
          size="md"
          view="secondary"
          iconStart={PERSONALIZATION_ICONS.arrowRotateCw}
          renderIcon={renderIcon}
          onPress={load}
          style={styles.retry}
        />
      </View>
    )
  } else {
    body = (
      <View style={styles.center}>
        <Loader />
      </View>
    )
  }

  return (
    <View style={[styles.screen, { backgroundColor: colors.backgroundGeneric }, style]}>
      <ScrollView contentContainerStyle={styles.content}>
        <PageTitle title={texts.title} onBack={onBack} renderIcon={renderIcon} style={styles.title} />
        {body}
      </ScrollView>
    </View>
  )
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  // Загрузчик, ошибка и пустые состояния — на остаток высоты под заголовком.
  content: { flexGrow: 1 },
  title: { paddingHorizontal: PERSONALIZATION_SPACING.paddingX },
  // Поля 16 (снизу — до конца прокрутки), между вкладками и карточками — 16.
  body: { flexGrow: 1, padding: PERSONALIZATION_SPACING.paddingX, gap: PERSONALIZATION_SPACING.gapY },
  fill: { flexGrow: 1 },
  // Пустая вкладка: текст по центру остатка области списка.
  noOrders: { flexGrow: 1, alignItems: 'center', justifyContent: 'center' },
  noOrdersText: { textAlign: 'center' },
  center: { flexGrow: 1, alignItems: 'center', justifyContent: 'center' },
  // Как у ошибки экрана подписок: текст EmptyState и «Retry» под ним.
  error: { paddingBottom: 92, alignItems: 'center', gap: PERSONALIZATION_SPACING.xl },
  errorMessage: { paddingBottom: 0, alignSelf: 'stretch' },
  // Кнопка кита прижимается к началу колонки (alignSelf flex-start): «Retry» — по центру под текстом.
  retry: { alignSelf: 'center' },
})
