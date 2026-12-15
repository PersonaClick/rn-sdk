import React from 'react'
import { View, Text, StyleSheet } from 'react-native'
import { fontFor, usePersonalizationTheme } from '../../theme/personalization-theme'
import { fieldTextColor, fieldTextStyle } from './FieldLabel'

/**
 * FieldMessage — сообщение под полем ввода: подсказка или текст ошибки.
 *
 * Источник: Figma Mobile SDK UI Kit, символ Message (665:14927).
 * Кегли и цвета — как у подписи поля, начертание обычное; поле сверху 4.
 *
 * Текст ошибки скринридер на Android объявляет сам (live region).
 *
 * @param {{ message: string, size?: 'lg'|'md'|'sm', state?: 'default'|'danger'|'disabled',
 *           style?: object }} props
 */
export default function FieldMessage({ message, size = 'lg', state = 'default', style }) {
  const theme = usePersonalizationTheme()

  return (
    <View style={[styles.row, style]}>
      <Text
        accessibilityLiveRegion={state === 'danger' ? 'polite' : 'none'}
        style={[
          styles.text,
          fieldTextStyle(size),
          { fontFamily: fontFor(theme, '400'), color: fieldTextColor(theme.colors, state) },
        ]}
      >
        {message}
      </Text>
    </View>
  )
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', paddingTop: 4 },
  text: { flexShrink: 1, fontWeight: '400' },
})
