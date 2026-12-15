import React from 'react'
import { View, Text, Pressable } from 'react-native'
import { usePersonalizationTheme } from '../../theme/personalization-theme'
import ProductImage from './ProductImage'

/**
 * CategoryCard — карточка категории: квадратная картинка и название.
 *
 * Источник: Figma Mobile SDK UI Kit, символ Card/Catalog category (734:21084).
 * Занимает данную ширину; картинка со скруглением 10, под ней через 4 название 16/24 полужирное,
 * длинное переносится.
 *
 * @param {{ title: string, source?: object, onPress?: Function, style?: object }} props
 */
export default function CategoryCard({ title, source, onPress, style }) {
  const theme = usePersonalizationTheme()
  const Root = onPress ? Pressable : View

  return (
    <Root style={[{ gap: 4 }, style]} {...(onPress ? { onPress, accessibilityRole: 'button' } : null)}>
      <ProductImage source={source} style={{ borderRadius: theme.radius.buttonMd, overflow: 'hidden' }} />
      <Text style={[theme.typography.baseEmphasized, { color: theme.colors.textPrimary }]}>{title}</Text>
    </Root>
  )
}
