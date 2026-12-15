import React from 'react'
import { View, Pressable, StyleSheet } from 'react-native'
import { usePersonalizationTheme } from '../../theme/personalization-theme'

/**
 * Radio — радиокнопка дизайн-системы, 20x20.
 *
 * Источник: Figma Mobile SDK UI Kit, фрейм Radio (816:14165). Размер в макете один — MD.
 * Пустая: Background/Input с рамкой 1 Line/Input; отмеченная: Button/Primary с точкой 8
 * Text/Light Primary. Disabled: Background/Input Disabled с той же рамкой и Button/Primary Disabled
 * с точкой Text/Light Hint.
 *
 * Управляемая: единственный выбор в группе ведёт хост. Нажатие на отмеченную ничего не меняет.
 *
 * @param {{ checked?: boolean, onChange?: (checked: boolean) => void, disabled?: boolean,
 *           accessibilityLabel?: string, style?: object }} props
 */
export default function Radio({ checked = false, onChange, disabled = false, accessibilityLabel, style }) {
  const theme = usePersonalizationTheme()
  const paint = radioColors(theme.colors, { checked, disabled })

  const circle = (a11y) => (
    <View
      {...a11y}
      style={[
        styles.circle,
        { borderRadius: theme.radius.rounded, backgroundColor: paint.background },
        checked ? null : { borderWidth: 1, borderColor: paint.border },
        style,
      ]}
    >
      {checked ? (
        <View style={[styles.dot, { borderRadius: theme.radius.rounded, backgroundColor: paint.dot }]} />
      ) : null}
    </View>
  )

  const a11y = {
    accessibilityRole: 'radio',
    accessibilityState: { checked: !!checked, disabled },
    accessibilityLabel,
  }
  // Только рисунок (внутри строки с подписью) скринридеру не виден: состояние говорит строка.
  if (typeof onChange !== 'function') return circle(accessibilityLabel ? { accessible: true, ...a11y } : undefined)
  if (disabled) return circle({ accessible: true, ...a11y })

  return (
    <Pressable onPress={() => (checked ? undefined : onChange(true))} hitSlop={HIT_SLOP} {...a11y}>
      {circle()}
    </Pressable>
  )
}

/** Цвета радиокнопки из набора `colors` (уже под схему). */
export function radioColors(colors, { checked = false, disabled = false } = {}) {
  if (checked) {
    return {
      background: disabled ? colors.buttonPrimaryDisabled : colors.buttonPrimary,
      dot: disabled ? colors.textLightHint : colors.textLightPrimary,
    }
  }
  return {
    background: disabled ? colors.backgroundInputDisabled : colors.backgroundInput,
    border: colors.lineInput,
  }
}

/** Касание 44x44 вокруг круга 20x20. */
const HIT_SLOP = 12

const styles = StyleSheet.create({
  circle: { width: 20, height: 20, alignItems: 'center', justifyContent: 'center' },
  dot: { width: 8, height: 8 },
})
