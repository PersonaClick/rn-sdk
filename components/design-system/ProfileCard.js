import React from 'react'
import { View, Text, StyleSheet } from 'react-native'
import { usePersonalizationTheme } from '../../theme/personalization-theme'
import { PERSONALIZATION_ICONS } from '../../constants/icons.constants'
import Avatar from './Avatar'
import TintedIconButton from './TintedIconButton'

/**
 * ProfileCard — покупатель в кабинете: аватар, имя, данные и кнопка «изменить».
 *
 * Источник: Figma Mobile SDK UI Kit, символ Card/User profile (679:23856).
 * Ряд с шагом 16: аватар LG, имя XL Emphasized 20/32, под ним данные 14/20 Text/Hint, кнопка MD ghost с
 * pen-paper. Данные не обязательны, кнопка — с `onEdit`.
 *
 * @param {{ name: string, details?: string, avatar?: { initials?: string, source?: object, view?: string },
 *           onEdit?: Function, editLabel?: string,
 *           renderIcon?: (svg: string, color: string, size: number) => React.ReactNode,
 *           style?: object }} props
 */
export default function ProfileCard({ name, details, avatar, onEdit, editLabel = 'Edit', renderIcon, style }) {
  const theme = usePersonalizationTheme()
  const { colors } = theme

  return (
    <View style={[styles.row, style]}>
      {/* Имя рядом скринридер прочитает сам. */}
      <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        <Avatar size="lg" initials={avatar?.initials} source={avatar?.source} view={avatar?.view} />
      </View>
      <View style={styles.texts}>
        <Text style={[theme.typography.xlEmphasized, { color: colors.textPrimary }]}>{name}</Text>
        {details ? <Text style={[theme.typography.smDefault, { color: colors.textHint }]}>{details}</Text> : null}
      </View>
      {onEdit ? (
        <TintedIconButton
          icon={PERSONALIZATION_ICONS.penPaper}
          color={colors.textPrimary}
          label={editLabel}
          onPress={onEdit}
          renderIcon={renderIcon}
          style={styles.edit}
        />
      ) : null}
    </View>
  )
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  texts: { flex: 1 },
  edit: { alignSelf: 'center' },
})
