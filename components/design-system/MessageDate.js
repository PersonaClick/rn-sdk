import React from 'react'
import { Text, StyleSheet } from 'react-native'
import { usePersonalizationTheme } from '../../theme/personalization-theme'

/**
 * MessageDate — дата в ленте сообщений: по центру, SM 14/20 Text/Hint.
 *
 * Источник: Figma Mobile SDK UI Kit, символ Title/Message date (688:8310). Дату форматирует хост.
 *
 * @param {{ date: string, style?: object }} props
 */
export default function MessageDate({ date, style }) {
  const theme = usePersonalizationTheme()
  return (
    <Text style={[theme.typography.smDefault, styles.date, { color: theme.colors.textHint }, style]}>{date}</Text>
  )
}

const styles = StyleSheet.create({
  date: { textAlign: 'center' },
})
