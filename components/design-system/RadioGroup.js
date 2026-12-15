import React from 'react'
import { View, StyleSheet } from 'react-native'
import { PERSONALIZATION_SPACING } from '../../constants/spacing.constants'
import RadioWithLabel from './RadioWithLabel'

/**
 * RadioGroup — список радиокнопок с подписями, где выбран один вариант.
 *
 * В макете группы нет, строки — RadioWithLabel; шаг между ними 12, как у чекбоксов в фильтрах.
 * Управляемый: выбранный вариант (`value`) ведёт хост. Нажатие на выбранный ничего не меняет;
 * выключается вариант (`disabled` у него) или вся группа.
 *
 * Для скринридера — группа радиокнопок (`accessibilityLabel` — её подпись), каждая строка —
 * радиокнопка со своим состоянием.
 *
 * @param {{ items: Array<{ id: string|number, title: string, disabled?: boolean }>,
 *           value?: string|number|null, onChange?: (value: string|number) => void,
 *           size?: 'md'|'sm', disabled?: boolean, accessibilityLabel?: string, style?: object }} props
 */
export default function RadioGroup({
  items = [],
  value,
  onChange,
  size = 'md',
  disabled = false,
  accessibilityLabel,
  style,
}) {
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel={accessibilityLabel} style={[styles.list, style]}>
      {items.map((item) => (
        <RadioWithLabel
          key={item.id}
          label={item.title}
          size={size}
          checked={item.id === value}
          disabled={disabled || !!item.disabled}
          onChange={onChange ? () => onChange(item.id) : undefined}
        />
      ))}
    </View>
  )
}

const styles = StyleSheet.create({
  list: { gap: PERSONALIZATION_SPACING.lg },
})
