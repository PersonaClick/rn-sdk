import React from 'react'
import { View, Text, StyleSheet } from 'react-native'
import { fontFor, usePersonalizationTheme } from '../../theme/personalization-theme'
import { PERSONALIZATION_ICONS } from '../../constants/icons.constants'
import Avatar from './Avatar'
import TintedIconButton from './TintedIconButton'

/**
 * PageTitle — заголовок экрана: «назад», название, действия и крестик.
 *
 * Источник: Figma Mobile SDK UI Kit, символы _Title/Page (679:21903) и _Title/Page/Details
 * (688:7858). Высота 40, зазор 4; кнопки — Button MD ghost 40. Название — XL Emphasized 20/32.
 * С `avatar` или `description` — вид Details: аватар SM, название 20/20 и под ним описание 14/16
 * Text/Hint. Заголовок блока (Title) — тот же кегль 20/32, но без кнопок «назад» и крестика.
 *
 * «Назад» (Text/Primary) и крестик (Text/Hint) рисуются, когда заданы `onBack` и `onClose`;
 * `actions` — узел между названием и крестиком.
 *
 * @param {{ title: string, description?: string, avatar?: { initials?: string, source?: object, view?: string },
 *           onBack?: Function, onClose?: Function, actions?: React.ReactNode, backLabel?: string,
 *           closeLabel?: string,
 *           renderIcon?: (svg: string, color: string, size: number) => React.ReactNode,
 *           style?: object }} props
 */
export default function PageTitle({
  title,
  description,
  avatar,
  onBack,
  onClose,
  actions,
  backLabel = 'Back',
  closeLabel = 'Close',
  renderIcon,
  style,
}) {
  const theme = usePersonalizationTheme()
  const { colors } = theme
  return (
    <View style={[styles.row, style]}>
      {onBack ? (
        <TintedIconButton
          icon={PERSONALIZATION_ICONS.angleLargeLeft}
          color={colors.textPrimary}
          label={backLabel}
          onPress={onBack}
          renderIcon={renderIcon}
        />
      ) : null}
      {avatar || description ? (
        <View style={styles.details}>
          {/* Имя рядом скринридер прочитает сам. */}
          {avatar ? (
            <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
              <Avatar size="sm" initials={avatar.initials} source={avatar.source} view={avatar.view} />
            </View>
          ) : null}
          <View style={styles.texts}>
            <Text
              accessibilityRole="header"
              numberOfLines={1}
              style={[styles.detailsTitle, { fontFamily: fontFor(theme, '600'), color: colors.textPrimary }]}
            >
              {title}
            </Text>
            {description ? (
              <Text
                numberOfLines={1}
                style={[styles.description, { fontFamily: fontFor(theme, '400'), color: colors.textHint }]}
              >
                {description}
              </Text>
            ) : null}
          </View>
        </View>
      ) : (
        <Text
          accessibilityRole="header"
          numberOfLines={1}
          style={[theme.typography.xlEmphasized, styles.title, { color: colors.textPrimary }]}
        >
          {title}
        </Text>
      )}
      {actions}
      {onClose ? (
        <TintedIconButton
          icon={PERSONALIZATION_ICONS.crossLarge}
          color={colors.textHint}
          label={closeLabel}
          onPress={onClose}
          renderIcon={renderIcon}
        />
      ) : null}
    </View>
  )
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 4, minHeight: 40 },
  title: { flex: 1 },
  details: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8 },
  texts: { flex: 1, justifyContent: 'center', gap: 4 },
  // Кегль и интерлиньяж не со ступеней шкалы: 20/20 и 14/16.
  detailsTitle: { fontSize: 20, lineHeight: 20, fontWeight: '600' },
  description: { fontSize: 14, lineHeight: 16, fontWeight: '400' },
})
