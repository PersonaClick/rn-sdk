import React from 'react'
import { View, Text, StyleSheet } from 'react-native'
import { usePersonalizationTheme } from '../../theme/personalization-theme'
import { PERSONALIZATION_ICONS } from '../../constants/icons.constants'
import TintedIconButton from './TintedIconButton'

/**
 * Title — заголовок блока.
 *
 * Источник: Figma Mobile SDK UI Kit, секция Title (167:3802), символ _Title/Section (679:21932):
 * название XL Emphasized 20/32 Text/Primary на всю ширину, шаг 4.
 * Все четыре заголовка на странице — один и тот же ряд «слева иконка, заголовок,
 * справа управление», отличается только содержимое по краям:
 * Recommender block (157:5176) — кнопка «Show all», Category (167:3812) — группа кнопок,
 * Filters (204:8340) — кнопка-крестик. Поэтому края здесь — произвольные узлы, а не фиксированные
 * варианты. Заголовок выдачи и категории — SearchResultsTitle.
 *
 * Стрелка «вниз» у заголовка категории (Title/Page/Category, 733:20353) — справа от названия, перед
 * `trailing`: кнопка MD ghost с angle-large-down Text/Hint. Рисуется с `onSubcategories`.
 *
 * @param {{ title: string, leading?: React.ReactNode, trailing?: React.ReactNode,
 *           onSubcategories?: Function, subcategoriesLabel?: string,
 *           renderIcon?: (svg: string, color: string, size: number) => React.ReactNode,
 *           style?: object }} props
 */
export default function Title({
  title,
  leading,
  trailing,
  onSubcategories,
  subcategoriesLabel = 'Subcategories',
  renderIcon,
  style,
}) {
  const theme = usePersonalizationTheme()
  const { colors } = theme
  return (
    <View style={[styles.row, style]}>
      {leading}
      <Text
        accessibilityRole="header"
        style={[theme.typography.xlEmphasized, styles.title, { color: colors.textPrimary }]}
      >
        {title}
      </Text>
      {onSubcategories ? (
        <TintedIconButton
          icon={PERSONALIZATION_ICONS.angleLargeDown}
          color={colors.textHint}
          label={subcategoriesLabel}
          onPress={onSubcategories}
          renderIcon={renderIcon}
        />
      ) : null}
      {trailing}
    </View>
  )
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  title: { flex: 1 },
})
