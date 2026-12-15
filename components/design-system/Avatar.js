import React, { useEffect, useState } from 'react'
import { View, Text, Image, StyleSheet } from 'react-native'
import { usePersonalizationTheme } from '../../theme/personalization-theme'

/**
 * Avatar — аватар: картинка или инициалы.
 *
 * Источник: Figma Mobile SDK UI Kit, секция Avatar (688:8058).
 * LG — 80, радиус 12, инициалы 30/40; MD — 60, радиус 10, 24/36; SM — 40, радиус 8, 18/28.
 * Инициалы полужирные Text/Secondary на подложке вида `view`: Neutral Subtle (по умолчанию) или
 * Subtle своей семантики. Картинка обрезается по центру с тем же радиусом; пока её нет (или не
 * загрузилась) — инициалы.
 *
 * @param {{ initials?: string, source?: object, size?: 'lg'|'md'|'sm',
 *           view?: 'neutral'|'info'|'success'|'warning'|'danger',
 *           accessibilityLabel?: string, style?: object }} props
 */
export default function Avatar({ initials, source, size = 'lg', view = 'neutral', accessibilityLabel, style }) {
  const theme = usePersonalizationTheme()
  const { colors } = theme
  const metrics = AVATAR_SIZES[size] || AVATAR_SIZES.lg
  const radius = theme.radius[metrics.radius]

  // Загрузилась — инициалы убираются (у картинки бывает прозрачный фон), не загрузилась —
  // остаются; новая картинка пробуется заново.
  const uri = avatarUri(source)
  const [image, setImage] = useState('loading')
  useEffect(() => setImage('loading'), [uri])

  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={accessibilityLabel || initials || undefined}
      style={[
        styles.box,
        { width: metrics.side, height: metrics.side, borderRadius: radius, backgroundColor: avatarColor(colors, view) },
        style,
      ]}
    >
      {initials && !(source && image === 'loaded') ? (
        <Text numberOfLines={1} style={[theme.typography[metrics.typography], { color: colors.textSecondary }]}>
          {initials}
        </Text>
      ) : null}
      {source && image !== 'failed' ? (
        <Image
          source={source}
          resizeMode="cover"
          onLoad={() => setImage('loaded')}
          onError={() => setImage('failed')}
          style={[styles.image, { width: metrics.side, height: metrics.side, borderRadius: radius }]}
        />
      ) : null}
    </View>
  )
}

/** Подложка вида `view` из набора `colors` (уже под схему). Неизвестный вид — neutral. */
export function avatarColor(colors, view) {
  return colors[AVATAR_TOKENS[view] || AVATAR_TOKENS.neutral]
}

const AVATAR_TOKENS = {
  neutral: 'neutralSubtle',
  info: 'semanticInfoSubtle',
  success: 'semanticSuccessSubtle',
  warning: 'semanticWarningSubtle',
  danger: 'semanticDangerSubtle',
}

/** Чем картинка отличается от другой: адрес, а у локального ресурса — он сам. */
export function avatarUri(source) {
  return source && typeof source === 'object' && 'uri' in source ? source.uri : source
}

export const AVATAR_SIZES = {
  lg: { side: 80, radius: 'buttonLg', typography: 'xl3Emphasized' },
  md: { side: 60, radius: 'buttonMd', typography: 'xl2Emphasized' },
  sm: { side: 40, radius: 'buttonSm', typography: 'lgEmphasized' },
}

const styles = StyleSheet.create({
  box: { alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  // Размер явно: у локального ресурса Image подставляет размер файла в начало стиля.
  image: { position: 'absolute', top: 0, left: 0 },
})
