import React from 'react'
import { View, Text, StyleSheet } from 'react-native'
import { usePersonalizationTheme } from '../../theme/personalization-theme'
import Button from './Button'

/**
 * State — состояние экрана: иконка, заголовок, сообщение и кнопка.
 *
 * Источник: Figma Mobile SDK UI Kit, секция State (657:12298).
 * Поля 16 и 64 снизу, шаг 24; внутри — иконка 80, заголовок 2XL Emphasized 24/36, сообщение 18/28
 * Text/Secondary с шагом 8, всё по центру; кнопка — Button MD primary. Любая часть не обязательна.
 * Иконка — Neutral Subtle, у `view="success"` — Semantic/Success.
 *
 * EmptyState — прежний, одной строкой текста; он не меняется.
 *
 * @param {{ icon?: string, title?: string, message?: string, actionText?: string,
 *           onAction?: Function, view?: 'empty'|'success',
 *           renderIcon?: (svg: string, color: string, size: number) => React.ReactNode,
 *           style?: object }} props
 */
export default function State({ icon, title, message, actionText, onAction, view = 'empty', renderIcon, style }) {
  const theme = usePersonalizationTheme()
  const { colors } = theme

  return (
    <View style={[styles.container, style]}>
      {icon || title || message ? (
        <View style={styles.content}>
          {icon ? (
            <View style={styles.icon}>{renderIcon ? renderIcon(icon, stateIconColor(colors, view), ICON) : null}</View>
          ) : null}
          {title ? (
            <Text
              accessibilityRole="header"
              style={[theme.typography.xl2Emphasized, styles.text, { color: colors.textPrimary }]}
            >
              {title}
            </Text>
          ) : null}
          {message ? (
            <Text style={[theme.typography.lgDefault, styles.text, { color: colors.textSecondary }]}>{message}</Text>
          ) : null}
        </View>
      ) : null}
      {actionText ? <Button label={actionText} size="md" onPress={onAction} style={styles.button} /> : null}
    </View>
  )
}

/** Цвет иконки из набора `colors` (уже под схему). */
export function stateIconColor(colors, view) {
  return view === 'success' ? colors.semanticSuccess : colors.neutralSubtle
}

const ICON = 80

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 24,
    paddingTop: 16,
    paddingHorizontal: 16,
    paddingBottom: 64,
  },
  content: { alignSelf: 'stretch', alignItems: 'center', gap: 8 },
  icon: { width: ICON, height: ICON },
  text: { alignSelf: 'stretch', textAlign: 'center' },
  button: { alignSelf: 'center' },
})
