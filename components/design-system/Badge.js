import React from 'react'
import { View, Text, StyleSheet } from 'react-native'
import { fontFor, usePersonalizationTheme } from '../../theme/personalization-theme'

/**
 * Badge — бейдж дизайн-системы.
 *
 * Источник: Figma Mobile SDK UI Kit, секция Badge (686:6803).
 *
 * Внимание: типографика бейджа не совпадает со ступенями PERSONALIZATION_TYPOGRAPHY —
 * кегль берётся с одной ступени, интерлиньяж с другой (20/24, 16/20, 14/16).
 * Поэтому размеры заданы здесь явно, а не переиспользуются.
 *
 * Бейдж с одной цифрой — квадрат (40, 28, 20): уже своей высоты он не бывает.
 *
 * Вид: warning — по умолчанию; primary — Brand/Primary; secondary — Neutral Subtle с тёмным
 * текстом; success, danger, info — своим семантическим цветом (danger — и бейдж скидки на
 * карточке товара, 126:2263).
 *
 * @param {{ label: string, size?: 'sm'|'md'|'lg',
 *           view?: 'warning'|'danger'|'primary'|'secondary'|'success'|'info', style?: object }} props
 */
export default function Badge({ label, size = 'lg', view = 'warning', style }) {
  const theme = usePersonalizationTheme()
  const metrics = BADGE_SIZES[size] || BADGE_SIZES.lg
  const paint = badgeColors(theme.colors, view)

  return (
    <View
      style={[
        styles.container,
        {
          minWidth: metrics.lineHeight + metrics.padV * 2,
          paddingHorizontal: metrics.padH,
          paddingVertical: metrics.padV,
          borderRadius: theme.radius[metrics.radius],
          backgroundColor: paint.background,
        },
        style,
      ]}
    >
      {/* Плашка в одну строку: в тесноте подпись укорачивается, а не ломается по буквам. */}
      <Text
        numberOfLines={1}
        style={{
          fontFamily: fontFor(theme, '600'),
          fontSize: metrics.fontSize,
          lineHeight: metrics.lineHeight,
          fontWeight: '600',
          color: paint.text,
        }}
      >
        {label}
      </Text>
    </View>
  )
}

/** Цвета бейджа вида `view` из набора `colors` (уже под схему). Неизвестный вид — как warning. */
export function badgeColors(colors, view) {
  return {
    background: colors[BADGE_BACKGROUNDS[view] || BADGE_BACKGROUNDS.warning],
    text: view === 'secondary' ? colors.textPrimary : colors.textLightPrimary,
  }
}

const BADGE_BACKGROUNDS = {
  warning: 'semanticWarning',
  danger: 'semanticDanger',
  primary: 'brandPrimary',
  secondary: 'neutralSubtle',
  success: 'semanticSuccess',
  info: 'semanticInfo',
}

export const BADGE_SIZES = {
  lg: { padH: 12, padV: 8, radius: 'buttonLg', fontSize: 20, lineHeight: 24 },
  md: { padH: 8, padV: 4, radius: 'buttonMd', fontSize: 16, lineHeight: 20 },
  sm: { padH: 4, padV: 2, radius: 'buttonSm', fontSize: 14, lineHeight: 16 },
}

const styles = StyleSheet.create({
  container: { alignSelf: 'flex-start', alignItems: 'center', justifyContent: 'center' },
})
