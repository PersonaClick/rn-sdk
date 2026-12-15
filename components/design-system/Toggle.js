import React, { useEffect, useRef } from 'react'
import { View, Animated, I18nManager, Pressable, StyleSheet } from 'react-native'
import { usePersonalizationTheme } from '../../theme/personalization-theme'
import { PERSONALIZATION_OPACITY } from '../../constants/opacity.constants'

/**
 * Toggle — переключатель «включено / выключено».
 *
 * Источник: Figma Mobile SDK UI Kit, секция Toggle (730:12974).
 * MD — 56x32 с кружком 24, SM — 42x24 с кружком 16, поля 4. Включён: Brand/Primary с кружком
 * Text/Light Primary; выключен: Neutral Subtle с кружком Text/Hint. Disabled — весь контрол
 * прозрачностью Disabled (0.55), цвета те же.
 *
 * Управляемый: `checked` даёт хост, кружок доезжает анимацией. Без `onChange` — только рисунок
 * (состояние скринридер всё равно читает).
 *
 * @param {{ checked?: boolean, onChange?: (checked: boolean) => void, size?: 'md'|'sm',
 *           disabled?: boolean, accessibilityLabel?: string, style?: object }} props
 */
export default function Toggle({
  checked = false,
  onChange,
  size = 'md',
  disabled = false,
  accessibilityLabel,
  style,
}) {
  const theme = usePersonalizationTheme()
  const metrics = TOGGLE_SIZES[size] || TOGGLE_SIZES.md
  const paint = toggleColors(theme.colors, checked)

  const position = useRef(new Animated.Value(checked ? 1 : 0)).current
  useEffect(() => {
    const animation = Animated.timing(position, { toValue: checked ? 1 : 0, duration: TOGGLE_DURATION, useNativeDriver: true })
    animation.start()
    return () => animation.stop()
  }, [checked, position])
  // Кружок едет к концу строки: в RTL ряд начинается справа.
  const travel = toggleTravel(size) * (I18nManager.isRTL ? -1 : 1)

  const track = [
    styles.track,
    {
      width: metrics.width,
      height: metrics.height,
      borderRadius: theme.radius.rounded,
      backgroundColor: paint.track,
      opacity: disabled ? PERSONALIZATION_OPACITY.disabled : 1,
    },
    style,
  ]
  const knob = (
    <Animated.View
      style={{
        width: metrics.knob,
        height: metrics.knob,
        borderRadius: theme.radius.rounded,
        backgroundColor: paint.knob,
        transform: [{ translateX: position.interpolate({ inputRange: [0, 1], outputRange: [0, travel] }) }],
      }}
    />
  )
  const props = {
    accessibilityRole: 'switch',
    accessibilityState: { checked: !!checked, disabled },
    accessibilityLabel,
    // Прозрачность — всего контрола разом: без этого Android гасит дорожку и кружок по отдельности,
    // и дорожка просвечивает сквозь кружок.
    needsOffscreenAlphaCompositing: disabled,
  }

  if (disabled || typeof onChange !== 'function') {
    return (
      <View accessible style={track} {...props}>
        {knob}
      </View>
    )
  }
  return (
    <Pressable onPress={() => onChange(!checked)} hitSlop={toggleHitSlop(size)} style={track} {...props}>
      {knob}
    </Pressable>
  )
}

/** Цвета переключателя из набора `colors` (уже под схему). */
export function toggleColors(colors, checked) {
  return checked
    ? { track: colors.brandPrimary, knob: colors.textLightPrimary }
    : { track: colors.neutralSubtle, knob: colors.textHint }
}

/** Сколько проезжает кружок. */
export function toggleTravel(size) {
  const { width, knob } = TOGGLE_SIZES[size] || TOGGLE_SIZES.md
  return width - PADDING * 2 - knob
}

/** Касание не меньше 44x44. */
export function toggleHitSlop(size) {
  const { width, height } = TOGGLE_SIZES[size] || TOGGLE_SIZES.md
  const vertical = Math.max(0, (44 - height) / 2)
  const horizontal = Math.max(0, (44 - width) / 2)
  return { top: vertical, bottom: vertical, left: horizontal, right: horizontal }
}

const PADDING = 4

export const TOGGLE_SIZES = {
  md: { width: 56, height: 32, knob: 24 },
  sm: { width: 42, height: 24, knob: 16 },
}

/** Ход кружка, мс. */
export const TOGGLE_DURATION = 150

const styles = StyleSheet.create({
  track: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', padding: PADDING },
})
