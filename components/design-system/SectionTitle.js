import React from 'react'
import { View, Text, StyleSheet } from 'react-native'
import { usePersonalizationTheme } from '../../theme/personalization-theme'
import { PERSONALIZATION_ICONS } from '../../constants/icons.constants'
import Button from './Button'

/**
 * SectionTitle — заголовок секции экрана.
 *
 * Источник: Figma Mobile SDK UI Kit, символ _Title/Section (679:21932).
 * Название — XL Emphasized 20/32, справа кнопка «Show all» (Button SM ghost с angle-large-right);
 * без `actionText` её нет. У блока товаров (ProductsBlock) заголовок другой — 24/36.
 *
 * @param {{ title: string, actionText?: string, onAction?: Function,
 *           renderIcon?: (svg: string, color: string, size: number) => React.ReactNode,
 *           style?: object }} props
 */
export default function SectionTitle({ title, actionText, onAction, renderIcon, style }) {
  const theme = usePersonalizationTheme()

  return (
    <View style={[styles.row, style]}>
      <Text
        accessibilityRole="header"
        style={[theme.typography.xlEmphasized, styles.title, { color: theme.colors.textPrimary }]}
      >
        {title}
      </Text>
      {actionText ? (
        <Button
          label={actionText}
          size="sm"
          view="ghost"
          iconEnd={PERSONALIZATION_ICONS.angleLargeRight}
          renderIcon={renderIcon}
          onPress={onAction}
        />
      ) : null}
    </View>
  )
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  title: { flex: 1 },
})
