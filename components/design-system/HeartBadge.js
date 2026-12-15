import React from 'react'
import { View, Pressable, StyleSheet } from 'react-native'
import { usePersonalizationTheme } from '../../theme/personalization-theme'
import { PERSONALIZATION_ICONS } from '../../constants/icons.constants'

/**
 * HeartBadge — сердце «в избранном» на карточке товара: MD — 24, LG — 32.
 *
 * Источник: Figma Mobile SDK UI Kit, секция Badge, символ Badge/Favorites (669:18405). Не путать с
 * PinnedBadge — звездой закреплённой сторис.
 * По умолчанию — сердце Background/Generic с внутренней рамкой 2 Line/Generic; отмеченное —
 * Semantic/Danger без рамки.
 *
 * Нажимается только с `onChange`; касание — 44x44 (`hitSlop` — для карточек кита, где сердце стоит
 * у края). Иконки рисует хост через renderIcon: рамка —
 * отдельный контур (тоже одна заливка), которого в наборе PERSONALIZATION_ICONS нет.
 *
 * @param {{ checked?: boolean, onChange?: (checked: boolean) => void, size?: 'md'|'lg',
 *           accessibilityLabel?: string, hitSlop?: number|object,
 *           renderIcon?: (svg: string, color: string, size: number) => React.ReactNode,
 *           style?: object }} props
 */
export default function HeartBadge({
  checked = false,
  onChange,
  size = 'md',
  accessibilityLabel = 'Favorites',
  hitSlop,
  renderIcon,
  style,
}) {
  const { colors } = usePersonalizationTheme()
  const side = HEART_SIZES[size] || HEART_SIZES.md
  const box = [{ width: side, height: side }, style]

  const heart = renderIcon
    ? heartLayers(colors, checked, size).map(({ svg, color }, index) => (
        <View key={index} style={styles.layer}>
          {renderIcon(svg, color, side)}
        </View>
      ))
    : null

  if (typeof onChange !== 'function') {
    return <View style={box}>{heart}</View>
  }
  return (
    <Pressable
      onPress={() => onChange(!checked)}
      hitSlop={hitSlop ?? (TOUCH_TARGET - side) / 2}
      accessibilityRole="togglebutton"
      accessibilityState={{ checked: !!checked }}
      accessibilityLabel={accessibilityLabel}
      style={box}
    >
      {heart}
    </Pressable>
  )
}

/** Слои сердца снизу вверх: заливка и, если не отмечено, рамка поверх неё. */
export function heartLayers(colors, checked, size = 'md') {
  if (checked) return [{ svg: PERSONALIZATION_ICONS.heartFill, color: colors.semanticDanger }]
  return [
    { svg: PERSONALIZATION_ICONS.heartFill, color: colors.backgroundGeneric },
    { svg: HEART_BORDERS[size] || HEART_BORDERS.md, color: colors.lineGeneric },
  ]
}

/**
 * Внутренняя рамка 2 сердца heart-fill: его контур и тот же контур, сдвинутый внутрь на 2 (обход
 * в другую сторону — дыра). Рамку полупрозрачным цветом штрихом не нарисовать: иконку красит одна
 * заливка.
 */
const HEART_BORDER_MD =
  '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"> <path d="M12.0585 4.15052C14.6186 1.61649 18.7665 1.61649 21.3266 4.15052C23.8907 6.68876 23.8908 10.8071 21.3266 13.3453L20.7399 13.9247V13.9262L13.4281 21.1639C12.6386 21.9453 11.3612 21.9453 10.5717 21.1639L2.67324 13.3453C0.108907 10.8071 0.108935 6.68877 2.67324 4.15052C5.23329 1.61653 9.38048 1.6166 11.9406 4.15052L11.9992 4.20838L12.0585 4.15052ZM13.08 5.89L12.44 6.16L11.74 6.19L11.08 5.98L10.58 5.62L10.14 5.23L9.78 4.97L9.29 4.7L8.73 4.48L8.11 4.32L7.46 4.25L6.79 4.28L6.16 4.39L5.51 4.61L4.9 4.92L4.34 5.34L3.84 5.83L3.43 6.39L3.11 6.99L2.89 7.62L2.77 8.3L2.75 8.72L2.77 9.18L2.83 9.6L2.93 10.01L3.07 10.41L3.25 10.8L3.47 11.18L3.73 11.54L4.08 11.93L12 19.75L20.15 11.68L20.57 11.12L20.88 10.52L21.1 9.88L21.23 9.21L21.24 8.5L21.15 7.82L20.95 7.15L20.66 6.54L20.27 5.96L19.78 5.44L19.23 5.01L18.62 4.67L17.99 4.43L17.3 4.29L16.59 4.25L15.89 4.32L15.19 4.5L14.57 4.77L13.98 5.13L13.46 5.58Z" fill="black"/> </svg>'

/** Тот же контур для сердца 32: рамка 2 — это 1.5 в рамке 24. */
const HEART_BORDER_LG =
  '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"> <path d="M12.0585 4.15052C14.6186 1.61649 18.7665 1.61649 21.3266 4.15052C23.8907 6.68876 23.8908 10.8071 21.3266 13.3453L20.7399 13.9247V13.9262L13.4281 21.1639C12.6386 21.9453 11.3612 21.9453 10.5717 21.1639L2.67324 13.3453C0.108907 10.8071 0.108935 6.68877 2.67324 4.15052C5.23329 1.61653 9.38048 1.6166 11.9406 4.15052L11.9992 4.20838L12.0585 4.15052ZM12.81 5.47L12.33 5.67L11.81 5.7L11.31 5.54L10.93 5.26L10.4 4.79L9.83 4.42L9.31 4.16L8.76 3.96L8.07 3.81L7.32 3.75L6.57 3.8L5.86 3.96L5.15 4.22L4.49 4.6L3.87 5.08L3.36 5.63L2.93 6.24L2.6 6.92L2.38 7.63L2.26 8.38L2.25 8.85L2.28 9.32L2.36 9.79L2.48 10.24L2.64 10.69L2.84 11.1L3.09 11.51L3.36 11.87L3.73 12.28L11.63 20.1L11.8 20.21L11.99 20.25L12.2 20.21L12.37 20.1L20.53 12.01L21.01 11.36L21.37 10.65L21.61 9.92L21.74 9.12L21.73 8.34L21.62 7.61L21.39 6.88L21.05 6.21L20.6 5.58L20.07 5.02L19.48 4.58L18.81 4.21L18.1 3.95L17.32 3.79L16.55 3.75L15.8 3.83L15.03 4.03L14.34 4.32L13.68 4.73L13.11 5.22Z" fill="black"/> </svg>'

export const HEART_BORDERS = { md: HEART_BORDER_MD, lg: HEART_BORDER_LG }

export const HEART_SIZES = { md: 24, lg: 32 }
const TOUCH_TARGET = 44

const styles = StyleSheet.create({
  layer: { ...StyleSheet.absoluteFillObject },
})
