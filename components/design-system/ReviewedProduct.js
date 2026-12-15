import React from 'react'
import { View, Text, Pressable, StyleSheet } from 'react-native'
import { usePersonalizationTheme } from '../../theme/personalization-theme'
import ProductImage from './ProductImage'

/**
 * ReviewedProduct — товар, о котором отзыв.
 *
 * Источник: Figma Mobile SDK UI Kit, символ Card/Reviewed product (708:11004).
 * Картинка 120 со скруглением 12, справа через 12 бренд 12/16 Text/Hint (не обязателен) и название
 * 14/20, между ними 2.
 *
 * @param {{ source?: object, brand?: string, name: string, onPress?: Function, style?: object }} props
 */
export default function ReviewedProduct({ source, brand, name, onPress, style }) {
  const theme = usePersonalizationTheme()
  const { colors } = theme
  const Root = onPress ? Pressable : View

  return (
    <Root style={[styles.row, style]} {...(onPress ? { onPress, accessibilityRole: 'button' } : null)}>
      <ProductImage source={source} style={[styles.image, { borderRadius: theme.radius.buttonLg }]} />
      <View style={styles.texts}>
        {brand ? <Text style={[theme.typography.xsDefault, { color: colors.textHint }]}>{brand}</Text> : null}
        <Text style={[theme.typography.smDefault, { color: colors.textPrimary }]}>{name}</Text>
      </View>
    </Root>
  )
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  image: { width: 120, overflow: 'hidden' },
  texts: { flex: 1, gap: 2 },
})
