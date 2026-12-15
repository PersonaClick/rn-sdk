import React from 'react'
import { View, Text, Pressable, StyleSheet } from 'react-native'
import { usePersonalizationTheme } from '../../theme/personalization-theme'
import { PERSONALIZATION_ICONS } from '../../constants/icons.constants'
import Badge from './Badge'

/**
 * MenuItem — строка меню (кабинет, навигация).
 *
 * Источник: Figma Mobile SDK UI Kit, символ Navigation/Menuitem (679:23922).
 * Высота 32, зазор 16: иконка 32 Text/Hint, подпись LG 18/28 Text/Primary, бейдж MD primary,
 * стрелка angle-right 32 Text/Hint. Иконка, бейдж и стрелка не обязательны.
 *
 * @param {{ label: string, icon?: string, badge?: string|number, showArrow?: boolean,
 *           onPress?: Function,
 *           renderIcon?: (svg: string, color: string, size: number) => React.ReactNode,
 *           style?: object }} props
 */
export default function MenuItem({ label, icon, badge, showArrow = true, onPress, renderIcon, style }) {
  const theme = usePersonalizationTheme()
  const { colors } = theme
  const count = badge === undefined || badge === null || badge === '' ? null : String(badge)
  const spoken = count ? `${label}, ${count}` : label
  const slot = (svg) => (
    <View style={styles.icon}>{renderIcon ? renderIcon(svg, colors.textHint, ICON) : null}</View>
  )

  const row = (
    <>
      {icon ? slot(icon) : null}
      <Text style={[theme.typography.lgDefault, styles.label, { color: colors.textPrimary }]}>{label}</Text>
      {count ? <Badge label={count} size="md" view="primary" style={styles.badge} /> : null}
      {showArrow ? slot(PERSONALIZATION_ICONS.angleRight) : null}
    </>
  )

  if (typeof onPress !== 'function') {
    return (
      <View accessible accessibilityLabel={spoken} style={[styles.row, style]}>
        {row}
      </View>
    )
  }
  return (
    <Pressable
      onPress={onPress}
      hitSlop={HIT_SLOP}
      accessibilityRole="button"
      accessibilityLabel={spoken}
      style={[styles.row, style]}
    >
      {row}
    </Pressable>
  )
}

const ICON = 32
/** Строка 32 в высоту: касание — 44. */
const HIT_SLOP = { top: 6, bottom: 6 }

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 16, minHeight: ICON },
  icon: { width: ICON, height: ICON },
  label: { flex: 1 },
  badge: { alignSelf: 'center' },
})
