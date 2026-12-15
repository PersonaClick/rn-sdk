import React from 'react'
import { View, Text, Platform, Pressable, StyleSheet } from 'react-native'
import { fontFor, usePersonalizationTheme } from '../../theme/personalization-theme'
import { PERSONALIZATION_ELEVATION } from '../../constants/elevation.constants'
import Avatar from './Avatar'
import Badge from './Badge'

/**
 * MessageGroup — группа сообщений в списке: аватар, название, описание, время и непрочитанные.
 *
 * Источник: Figma Mobile SDK UI Kit, символ Card/Messages/Message group (688:7997).
 * Background/Card, радиус 16, поля 12, шаг 12, рамка 1 снаружи Line/Generic Subtle, тень Elevation 1.
 * Аватар SM; название 16/20 полужирное, описание 14/20 Text/Secondary; справа по высоте карточки —
 * время 12/16 Text/Hint и бейдж SM info с числом непрочитанных (0 — без него, больше 99 — «99+»).
 *
 * Скринридер читает карточку одним элементом, с числом непрочитанных.
 *
 * @param {{ title: string, details?: string, time?: string, unreadCount?: number,
 *           avatar?: { initials?: string, source?: object, view?: string }, onPress?: Function,
 *           unreadLabel?: (count: number) => string, style?: object }} props
 */
export default function MessageGroup({
  title,
  details,
  time,
  unreadCount = 0,
  avatar,
  onPress,
  unreadLabel = defaultUnreadLabel,
  style,
}) {
  const theme = usePersonalizationTheme()
  const { colors } = theme
  const badge = unreadText(unreadCount)
  const radius = theme.radius.card

  const shadow =
    Platform.OS === 'android'
      ? PERSONALIZATION_ELEVATION.e1.android
      : { ...PERSONALIZATION_ELEVATION.e1.ios, shadowColor: colors.shadowHeavy, shadowOpacity: 1 }

  const Root = onPress ? Pressable : View
  return (
    <Root
      accessible
      accessibilityRole={onPress ? 'button' : undefined}
      accessibilityLabel={[title, details, time, badge ? unreadLabel(unreadCount) : null].filter(Boolean).join(', ')}
      {...(onPress ? { onPress } : null)}
      style={[styles.card, { backgroundColor: colors.backgroundCard, borderRadius: radius }, shadow, style]}
    >
      {/* Рамка в макете снаружи и размер карточки не меняет. */}
      <View
        pointerEvents="none"
        style={[styles.border, { borderColor: colors.lineGenericSubtle, borderRadius: radius + BORDER }]}
      />
      <Avatar size="sm" initials={avatar?.initials} source={avatar?.source} view={avatar?.view} />
      <View style={styles.texts}>
        <Text style={[styles.title, { fontFamily: fontFor(theme, '600'), color: colors.textPrimary }]}>{title}</Text>
        {details ? <Text style={[theme.typography.smDefault, { color: colors.textSecondary }]}>{details}</Text> : null}
      </View>
      {time || badge ? (
        <View style={styles.side}>
          <Text style={[theme.typography.xsDefault, { color: colors.textHint }]}>{time}</Text>
          {badge ? <Badge label={badge} size="sm" view="info" style={styles.badge} /> : null}
        </View>
      ) : null}
    </Root>
  )
}

/** Текст бейджа непрочитанных; нет их — `null`. */
export function unreadText(count) {
  const number = Math.floor(Number(count))
  if (!(number > 0)) return null
  return number > 99 ? '99+' : String(number)
}

const defaultUnreadLabel = (count) => `${count} unread`

const BORDER = 1

const styles = StyleSheet.create({
  card: { flexDirection: 'row', alignItems: 'stretch', gap: 12, padding: 12 },
  border: { position: 'absolute', top: -BORDER, left: -BORDER, right: -BORDER, bottom: -BORDER, borderWidth: BORDER },
  texts: { flex: 1 },
  // Кегль 16 с интерлиньяжем 20: ступень Base — это 16/24.
  title: { fontSize: 16, lineHeight: 20, fontWeight: '600' },
  side: { alignItems: 'flex-end', justifyContent: 'space-between', gap: 4 },
  badge: { alignSelf: 'flex-end' },
})
