import React from 'react'
import { View, Text, Pressable, StyleSheet } from 'react-native'
import { usePersonalizationTheme } from '../../theme/personalization-theme'
import Badge from './Badge'
import ProductImage from './ProductImage'

/**
 * OrderProduct — товар заказа, 100 в ширину.
 *
 * Источник: Figma Mobile SDK UI Kit, символ Card/Order/Product preview (669:19563).
 * Картинка 100 (радиус 8) с бейджем количества SM secondary в 4 от левого и нижнего края, под ней
 * через 4 цена 16/24 полужирная.
 *
 * @param {{ source?: object, quantityText?: string, price: string, onPress?: Function,
 *           accessibilityLabel?: string, style?: object }} props
 */
export default function OrderProduct({ source, quantityText, price, onPress, accessibilityLabel, style }) {
  const theme = usePersonalizationTheme()
  const { colors } = theme
  const Root = onPress ? Pressable : View

  return (
    <Root
      style={[styles.card, style]}
      {...(onPress ? { onPress, accessibilityRole: 'button', accessibilityLabel } : null)}
    >
      <View>
        <ProductImage source={source} style={{ borderRadius: theme.radius.buttonSm, overflow: 'hidden' }} />
        {quantityText ? <Badge label={quantityText} size="sm" view="secondary" style={styles.badge} /> : null}
      </View>
      <Text style={[theme.typography.baseEmphasized, { color: colors.textPrimary }]}>{price}</Text>
    </Root>
  )
}

const styles = StyleSheet.create({
  card: { width: 100, gap: 4 },
  // Длинное количество не шире картинки.
  badge: { position: 'absolute', start: 4, bottom: 4, maxWidth: 92 },
})
