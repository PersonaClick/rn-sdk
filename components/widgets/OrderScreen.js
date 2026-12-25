import React, { useEffect, useState } from 'react'
import { View, ScrollView, StyleSheet } from 'react-native'
import { awaitInstance } from '../../lib/facade/facade'
import { popupsV3Of } from '../../lib/popupsV3'
import { usePersonalizationTheme } from '../../theme/personalization-theme'
import { PERSONALIZATION_ICONS } from '../../constants/icons.constants'
import { PERSONALIZATION_SPACING } from '../../constants/spacing.constants'
import PageTitle from '../design-system/PageTitle'
import { OrderStatusHead } from '../design-system/OrderCard'
import OrderProduct from '../design-system/OrderProduct'
import OrderTotalsView from '../design-system/OrderTotalsView'
import Button from '../design-system/Button'
import { ORDER_SCREEN_NAME, orderButtons, orderItems, orderProducts, orderTexts, orderTitle } from './ordersSupport'

/**
 * OrderScreen — заказ покупателя: заголовок «Order #345», состояние, товары, итоги и кнопки
 * действий. Макет Figma PersonalAccount / Orders / Order details (686:7267 — завершённый, 686:7568 —
 * текущий); собран из готового: PageTitle, шапка карточки заказа без рамки (полоса цвета `status`,
 * `statusText`, `delivery` — Text/Hint, в отличие от карточки), OrderProduct, OrderTotalsView, Button.
 *
 * Заказ — готовый `order` хоста (тот, что пришёл в списке), экран ничего не загружает. Заголовок —
 * `titleFormat` («Order #%s») с `number`, без него — с `id`. Товары прокручиваются вбок до правого
 * края; бейдж количества — функция хоста `quantityText`, как у экрана заказов; нажатие —
 * `onProductClick(order, item)`. Итоги — `order.totals` (нет — блока нет).
 *
 * Панель снизу закреплена: «Repeat» (`onRepeat`), «Return» (`onReturn`), «Cancel» (`onCancel`) —
 * Secondary MD с иконкой, поровну по ширине; длинная подпись обрезается многоточием, иконка стоит
 * рядом с ней по центру кнопки. Кнопка — только с обработчиком: что можно сделать с
 * заказом, решает хост; ни одного — нет панели. Содержимое прокручивается над панелью и под неё не
 * уходит.
 *
 * Показ — монтирование и каждый переход `active` в `true`: на каждый —
 * `PersonalizationPopups.of(sdk).screenOpened(screenName)` (`order` по умолчанию, `null` — не
 * сообщать). Инстанс SDK нужен только для этого: `sdk` явно, иначе `shopId` через `awaitInstance`
 * фасада, и только если есть код. Безопасную зону экран не держит — его рамкой занимается хост.
 *
 * @param {object} props см. PersonalizationOrderScreenProps в ui.d.ts
 */
export default function OrderScreen({
  sdk: sdkProp,
  shopId,
  screenName = ORDER_SCREEN_NAME,
  active = true,
  order,
  onBack,
  onProductClick,
  onRepeat,
  onReturn,
  onCancel,
  quantityText,
  renderIcon,
  style,
  ...rest
}) {
  const { colors } = usePersonalizationTheme()
  const texts = orderTexts(rest)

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
      console.log('[Order] screenOpened failed', (error && error.message) || error)
    }
  }, [active, sdk, screenName])

  const known = !!order && typeof order === 'object'
  const items = orderItems(order)
  const products = orderProducts(order, quantityText)
  const buttons = known ? orderButtons({ onRepeat, onReturn, onCancel }, texts) : []
  const totals = known && order.totals && typeof order.totals === 'object' ? order.totals : null

  return (
    <View style={[styles.screen, { backgroundColor: colors.backgroundGeneric }, style]}>
      <ScrollView contentContainerStyle={styles.content}>
        <PageTitle title={orderTitle(order, texts.titleFormat)} onBack={onBack} renderIcon={renderIcon} style={styles.title} />
        {known ? (
          <View style={styles.body}>
            <OrderStatusHead
              title={typeof order.statusText === 'string' ? order.statusText : ''}
              delivery={typeof order.delivery === 'string' && order.delivery ? order.delivery : undefined}
              status={order.status || 'neutral'}
              deliveryHint
            />
            {products.length > 0 ? (
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                style={styles.strip}
                contentContainerStyle={styles.products}
              >
                {products.map((product, index) => (
                  <OrderProduct
                    key={`${index}:${product.id}`}
                    source={product.source}
                    quantityText={product.quantityText}
                    price={product.price}
                    accessibilityLabel={product.accessibilityLabel}
                    onPress={onProductClick ? () => onProductClick(order, items[index]) : undefined}
                  />
                ))}
              </ScrollView>
            ) : null}
            {totals ? <OrderTotalsView title={totals.title} rows={totals.rows} total={totals.total} /> : null}
          </View>
        ) : null}
      </ScrollView>
      {buttons.length > 0 ? (
        <View style={[styles.panel, { backgroundColor: colors.backgroundGeneric }]}>
          {buttons.map((button) => (
            <Button
              key={button.id}
              label={button.label}
              size="md"
              view="secondary"
              iconStart={PERSONALIZATION_ICONS[button.icon]}
              renderIcon={renderIcon}
              onPress={() => button.handler(order)}
              style={styles.button}
            />
          ))}
        </View>
      ) : null}
    </View>
  )
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { flexGrow: 1 },
  title: { paddingHorizontal: PERSONALIZATION_SPACING.paddingX },
  // Поля 16 (снизу — до конца прокрутки, над панелью), между блоками — 16.
  body: { padding: PERSONALIZATION_SPACING.paddingX, gap: PERSONALIZATION_SPACING.gapY },
  // Товары — до краёв экрана, первый в 16 от левого.
  strip: { marginHorizontal: -PERSONALIZATION_SPACING.paddingX },
  products: { gap: PERSONALIZATION_SPACING.sm, paddingHorizontal: PERSONALIZATION_SPACING.paddingX },
  // Под прокруткой, не поверх неё: содержимое под панель не уходит.
  panel: { flexDirection: 'row', padding: PERSONALIZATION_SPACING.paddingX, gap: PERSONALIZATION_SPACING.gapX },
  button: { flex: 1 },
})
