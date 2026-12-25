import React from 'react'
import { View, Text, Pressable, ScrollView, StyleSheet } from 'react-native'
import { fontFor, usePersonalizationTheme } from '../../theme/personalization-theme'
import Button from './Button'
import OrderProduct from './OrderProduct'

/**
 * OrderCard — карточка заказа: состояние, товары и кнопка.
 *
 * Источник: Figma Mobile SDK UI Kit, символ Card/Order/Order info (669:19592).
 * Рамка 1 Line/Generic (занимает место: поля считаются от неё), радиус 16, без заливки, поля
 * 12/16/16/16, шаг 12. Полоса 4 слева от
 * заголовка — цвет состояния (`status`): neutral — Neutral Subtle, остальные семантические. Заголовок
 * 20/28 полужирный, доставка 16/20. Товары (OrderProduct) прокручиваются до самых краёв карточки,
 * первый и последний стоят в 16 от них. Кнопка — Button MD primary во всю ширину.
 *
 * Доставка, товары и кнопка (`onAction` с `actionText`) не обязательны. Нажатие на карточку —
 * `onPress`; для скринридера его кнопка — заголовок, а товары и кнопка под ним отдельные.
 *
 * @param {{ title: string, delivery?: string, status?: 'neutral'|'info'|'success'|'warning'|'danger',
 *           products?: Array<{ id?: string, source?: object, quantityText?: string, price: string,
 *                              accessibilityLabel?: string }>,
 *           actionText?: string, onAction?: Function, onPress?: Function,
 *           onProductPress?: (index: number) => void, style?: object }} props
 */
export default function OrderCard({
  title,
  delivery,
  status = 'neutral',
  products = [],
  actionText,
  onAction,
  onPress,
  onProductPress,
  style,
}) {
  const theme = usePersonalizationTheme()
  const { colors } = theme

  const Root = onPress ? Pressable : View

  return (
    <Root
      // Касание — по всей карточке, но не одним элементом для скринридера: товары и кнопка свои.
      {...(onPress ? { onPress, accessible: false } : null)}
      style={[styles.card, { borderColor: colors.lineGeneric, borderRadius: theme.radius.card }, style]}
    >
      <OrderStatusHead title={title} delivery={delivery} status={status} onPress={onPress} />

      {products.length > 0 ? (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.scroll}
          contentContainerStyle={styles.products}
        >
          {products.map((product, index) => (
            <OrderProduct
              // Один товар может стоять в заказе двумя строками (размеры, подарок): ключ — место и id.
              key={`${index}:${product.id}`}
              source={product.source}
              quantityText={product.quantityText}
              price={product.price}
              accessibilityLabel={product.accessibilityLabel}
              onPress={onProductPress ? () => onProductPress(index) : undefined}
            />
          ))}
        </ScrollView>
      ) : null}

      {onAction && actionText ? <Button label={actionText} size="md" onPress={onAction} style={styles.action} /> : null}
    </Root>
  )
}

/**
 * Шапка заказа: полоса 4 цвета состояния, заголовок 20/28 полужирный и доставка 16/20, шаг 12. Общая у
 * карточки заказа и экрана заказа кита; внутренняя, наружу не отдаётся. С `onPress` — кнопка для
 * скринридера. Доставка — Text/Primary, как у карточки; `deliveryHint` — Text/Hint (экран заказа).
 *
 * @param {{ title: string, delivery?: string, status?: string, deliveryHint?: boolean, onPress?: Function,
 *           style?: object }} props
 */
export function OrderStatusHead({ title, delivery, status = 'neutral', deliveryHint = false, onPress, style }) {
  const theme = usePersonalizationTheme()
  const { colors } = theme
  const Head = onPress ? Pressable : View
  return (
    <Head style={[styles.head, style]} {...(onPress ? { onPress, accessibilityRole: 'button' } : null)}>
      <View style={[styles.bar, { borderRadius: theme.radius.rounded, backgroundColor: orderStatusColor(colors, status) }]} />
      <View style={styles.titles}>
        <Text style={[styles.title, { fontFamily: fontFor(theme, '600'), color: colors.textPrimary }]}>{title}</Text>
        {delivery ? (
          <Text style={[styles.delivery, { fontFamily: fontFor(theme, '400'), color: deliveryHint ? colors.textHint : colors.textPrimary }]}>
            {delivery}
          </Text>
        ) : null}
      </View>
    </Head>
  )
}

/** Цвет полосы состояния из набора `colors` (уже под схему). Неизвестное — neutral. */
export function orderStatusColor(colors, status) {
  return colors[ORDER_STATUS_TOKENS[status] || ORDER_STATUS_TOKENS.neutral]
}

const ORDER_STATUS_TOKENS = {
  neutral: 'neutralSubtle',
  info: 'semanticInfo',
  success: 'semanticSuccess',
  warning: 'semanticWarning',
  danger: 'semanticDanger',
}

const PADDING = 16

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    overflow: 'hidden',
    gap: 12,
    paddingTop: 12,
    paddingHorizontal: PADDING,
    paddingBottom: PADDING,
  },
  head: { flexDirection: 'row', alignItems: 'stretch', gap: 12 },
  bar: { width: 4 },
  titles: { flex: 1 },
  // Кегль и интерлиньяж не со ступеней шкалы: 20/28 и 16/20.
  title: { fontSize: 20, lineHeight: 28, fontWeight: '600' },
  delivery: { fontSize: 16, lineHeight: 20, fontWeight: '400' },
  scroll: { marginHorizontal: -PADDING },
  products: { gap: 4, paddingHorizontal: PADDING },
  action: { alignSelf: 'stretch' },
})
