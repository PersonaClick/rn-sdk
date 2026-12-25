import React from 'react'
import { View, Text, Pressable, StyleSheet } from 'react-native'
import { fontFor, usePersonalizationTheme } from '../../theme/personalization-theme'

/**
 * ButtonGroup — группа кнопок (сегментированный переключатель).
 *
 * Источник: Figma Mobile SDK UI Kit, секция Button Group: фрейм Base Button (185:5315) — сегмент,
 * фрейм Base (652:11207) — сама группа.
 *
 * Сегмент — иконка (`icon`) или текст (`label`); число сегментов не ограничено. Вид primary:
 * активный — Brand/Primary с Text/Light Primary; secondary: активный — Button/Secondary Focus с
 * Text/Primary. Неактивный в обоих — прозрачный, Text/Hint.
 *
 * Иконки отдаются исходниками SVG, отрисовку задаёт потребитель через renderIcon.
 * У элемента есть отдельный activeIcon: в макете Grid оставляет ту же иконку,
 * а List подменяет её на залитую.
 *
 * `fullWidth` — группа на всю ширину, сегменты делят её поровну (вкладки экрана заказов кабинета);
 * без него группа по содержимому.
 *
 * Для скринридера сегмент — кнопка с отметкой «выбрано»; подпись иконки даёт хост
 * (`accessibilityLabel` элемента).
 *
 * @param {{ items: Array<{ icon?: string, activeIcon?: string, label?: string, accessibilityLabel?: string }>,
 *           selectedIndex?: number, size?: 'md'|'sm', view?: 'primary'|'secondary', fullWidth?: boolean,
 *           onSelect?: (index: number) => void,
 *           renderIcon?: (svg: string, color: string, size: number) => React.ReactNode,
 *           style?: object }} props
 */
export default function ButtonGroup({
  items = [],
  selectedIndex = 0,
  size = 'md',
  view = 'primary',
  fullWidth = false,
  onSelect,
  renderIcon,
  style,
}) {
  const theme = usePersonalizationTheme()
  const { colors } = theme
  const metrics = BUTTON_GROUP_SIZES[size] || BUTTON_GROUP_SIZES.md
  const side = metrics.iconSize + metrics.padding * 2

  return (
    <View
      style={[
        styles.container,
        fullWidth && styles.fullWidth,
        { borderRadius: theme.radius[metrics.containerRadius], backgroundColor: colors.buttonSecondary },
        style,
      ]}
    >
      {items.map((item, index) => {
        const active = index === selectedIndex
        const paint = buttonGroupColors(colors, { view, active })
        const text = typeof item.label === 'string' && item.label.length > 0
        const svg = active ? item.activeIcon || item.icon : item.icon
        // Касание не ниже 44: сегмент рисуется 36, 28 или 24 в высоту.
        const slop = (TOUCH_TARGET - (text ? metrics.text.lineHeight + metrics.padding * 2 : side)) / 2
        return (
          <Pressable
            key={index}
            onPress={() => onSelect && onSelect(index)}
            hitSlop={{ top: slop, bottom: slop }}
            accessibilityRole="button"
            accessibilityState={{ selected: active }}
            accessibilityLabel={item.accessibilityLabel || (text ? item.label : undefined)}
            style={[
              styles.segment,
              fullWidth && styles.fill,
              text
                ? { paddingVertical: metrics.padding, paddingHorizontal: metrics.paddingText }
                : { width: side, height: side },
              { borderRadius: theme.radius[metrics.radius], backgroundColor: paint.background },
            ]}
          >
            {text ? (
              <Text
                numberOfLines={1}
                style={[metrics.text, styles.label, { fontFamily: fontFor(theme, '600'), color: paint.content }]}
              >
                {item.label}
              </Text>
            ) : renderIcon ? (
              renderIcon(svg, paint.content, metrics.iconSize)
            ) : null}
          </Pressable>
        )
      })}
    </View>
  )
}

/** Цвета сегмента вида `view` из набора `colors` (уже под схему). */
export function buttonGroupColors(colors, { view = 'primary', active = false } = {}) {
  if (!active) return { background: colors.backgroundTransparent, content: colors.textHint }
  return view === 'secondary'
    ? { background: colors.buttonSecondaryFocus, content: colors.textPrimary }
    : { background: colors.brandPrimary, content: colors.textLightPrimary }
}

const TOUCH_TARGET = 44

export const BUTTON_GROUP_SIZES = {
  // Отступ сегмента: 6 в MD и 2 в SM, обоих значений нет в шкале спейсингов.
  md: {
    containerRadius: 'buttonMd',
    radius: 'segmentedMd',
    padding: 6,
    paddingText: 16,
    iconSize: 24,
    text: { fontSize: 16, lineHeight: 24 },
  },
  sm: {
    containerRadius: 'buttonSm',
    radius: 'segmentedSm',
    padding: 2,
    paddingText: 12,
    iconSize: 20,
    text: { fontSize: 14, lineHeight: 24 },
  },
}

const styles = StyleSheet.create({
  container: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    padding: 2,
  },
  fullWidth: { alignSelf: 'stretch' },
  segment: { alignItems: 'center', justifyContent: 'center' },
  // Сегмент на всю ширину: доля поровну, сторона иконки — только высота.
  fill: { flex: 1 },
  label: { fontWeight: '600', textAlign: 'center' },
})
