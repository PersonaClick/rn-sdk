import React from 'react'
import { View, Text, Pressable, StyleSheet, useWindowDimensions } from 'react-native'
import { usePersonalizationTheme } from '../../theme/personalization-theme'
import { PERSONALIZATION_ICONS } from '../../constants/icons.constants'
import ProgressBar from './ProgressBar'
import { starColor } from './Rating'

/**
 * RatingBars — сколько отзывов с каждой оценкой: пять строк от 5 до 1.
 *
 * Источник: Figma Mobile SDK UI Kit, страница ProductReviews (Product reviews).
 * Строки 28 без зазора: цифра 18/28 Text/Hint и через 2 звезда 16 Semantic/Warning Subtle, через 8 полоса
 * (ProgressBar) во всё свободное место, через 8 число 18/28 полужирное Text/Primary, по правому краю.
 * Цифры и числа всех строк одной ширины — поэтому внутри колонки, а не ряды. Доля — число к сумме,
 * у нулевой суммы полосы пустые.
 *
 * Скринридер читает строку целиком («5 stars, 11 reviews»); с `onRowPress` она нажимается.
 *
 * @param {{ counts?: Array<number>, onRowPress?: (stars: number) => void,
 *           rowLabel?: (stars: number, count: number) => string,
 *           renderIcon?: (svg: string, color: string, size: number) => React.ReactNode,
 *           style?: object }} props  `counts` — [5★, 4★, 3★, 2★, 1★]
 */
export default function RatingBars({ counts = [], onRowPress, rowLabel = defaultRowLabel, renderIcon, style }) {
  const theme = usePersonalizationTheme()
  const { colors } = theme
  const { fontScale } = useWindowDimensions()
  const rows = ratingRows(counts)
  // Крупный шрифт делает строку выше: у колонок она одна и та же.
  const cell = [styles.cell, { height: ROW * Math.max(1, fontScale || 1) }]

  const column = (render, columnStyle) => (
    <View style={columnStyle}>
      {rows.map((row) => (
        <View key={row.stars} style={cell}>
          {render(row)}
        </View>
      ))}
    </View>
  )

  return (
    <View style={style}>
      <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={styles.columns}>
        <View style={styles.stars}>
          {column((row) => (
            <Text style={[theme.typography.lgDefault, { color: colors.textHint }]}>{row.stars}</Text>
          ))}
          {column(() => (
            <View style={styles.star}>
              {renderIcon ? renderIcon(PERSONALIZATION_ICONS.starFill, starColor(colors, true), STAR) : null}
            </View>
          ))}
        </View>
        {column((row) => <ProgressBar value={row.share} />, styles.bars)}
        {column((row) => (
          <Text style={[theme.typography.lgEmphasized, styles.count, { color: colors.textPrimary }]}>{row.count}</Text>
        ))}
      </View>
      <View style={StyleSheet.absoluteFill}>
        {rows.map((row) => {
          const label = rowLabel(row.stars, row.count)
          return onRowPress ? (
            <Pressable
              key={row.stars}
              onPress={() => onRowPress(row.stars)}
              accessibilityRole="button"
              accessibilityLabel={label}
              style={styles.row}
            />
          ) : (
            <View key={row.stars} accessible accessibilityLabel={label} style={styles.row} />
          )
        })}
      </View>
    </View>
  )
}

/** Строки от 5 звёзд до 1: число отзывов и доля от всех. Негодное число — 0. */
export function ratingRows(counts) {
  const numbers = STARS.map((_, index) => {
    const count = Number(counts?.[index])
    return Number.isFinite(count) && count > 0 ? count : 0
  })
  const sum = numbers.reduce((total, count) => total + count, 0)
  return STARS.map((stars, index) => ({ stars, count: numbers[index], share: sum > 0 ? numbers[index] / sum : 0 }))
}

/** «5 stars, 11 reviews». */
export function defaultRowLabel(stars, count) {
  return `${stars} ${stars === 1 ? 'star' : 'stars'}, ${count} ${count === 1 ? 'review' : 'reviews'}`
}

const STARS = [5, 4, 3, 2, 1]
const ROW = 28
const STAR = 16

const styles = StyleSheet.create({
  columns: { flexDirection: 'row', gap: 8 },
  stars: { flexDirection: 'row', gap: 2 },
  bars: { flex: 1 },
  cell: { justifyContent: 'center' },
  star: { width: STAR, height: STAR },
  count: { textAlign: 'right' },
  row: { flex: 1 },
})
