import React from 'react'
import { View, Text, StyleSheet } from 'react-native'
import { usePersonalizationTheme } from '../../theme/personalization-theme'

/**
 * OrderTotalsView — итоги заказа: заголовок, строки сумм и итог (данные — `PersonalizationOrderTotals`).
 *
 * Источник: Figma PersonalAccount / Orders / Order details (686:7267, 686:7568), блок итогов под
 * товарами. Столбец с шагом 8: разделитель, заголовок (`title`, «2 items»), строки, разделитель и
 * строка итога (`total`). Строка — подпись слева, справа значение, перед ним пометка (`note`,
 * «Courier:») через 8; все тексты 18/28. Подпись и значение делят ширину строки: значение не шире
 * половины, длинное («Free of charge, same day», крупный шрифт) переносится, прижатое вправо; подпись
 * берёт остаток, но не уже четверти строки — за край ничего не выходит. Заголовок — LG Emphasized Text/Primary; подпись — LG Default
 * Text/Primary; пометка — LG Default Text/Hint; значение и вся строка итога — LG Emphasized.
 * Разделитель 1 — Line/Generic Subtle, как у разделителей кита.
 *
 * Цвет значения — `tone` строки: neutral (по умолчанию) — Text/Primary, success / warning / danger —
 * Semantic кита. В макете скидка — success, бонусы — warning, бесплатная доставка — success.
 *
 * Все строки — от хоста, кит ничего не считает и не форматирует. Нет заголовка, строк и итога —
 * ничего не рисуется. Разделитель — только между непустыми частями, двух подряд не бывает: нет итога —
 * нет второго разделителя; нет заголовка и строк — под верхним разделителем сразу итог.
 *
 * @param {{ title?: string|null,
 *           rows?: Array<{ label: string, value: string, note?: string|null, tone?: string|null }>,
 *           total?: { label: string, value: string, note?: string|null, tone?: string|null }|null,
 *           style?: object }} props
 */
export default function OrderTotalsView({ title, rows, total, style }) {
  const theme = usePersonalizationTheme()
  const { colors } = theme
  const lines = orderTotalsRows(rows)
  const heading = hasText(title) ? title : null
  const sum = orderTotalsRow(total)
  if (!heading && lines.length === 0 && !sum) return null

  const divider = (key) => <View key={key} style={[styles.divider, { backgroundColor: colors.lineGenericSubtle }]} />
  const row = (line, emphasized, key) => (
    // Для скринридера строка — одна запись: подпись, пометка и значение.
    <View key={key} style={styles.row} accessible accessibilityLabel={[line.label, line.note, line.value].filter(Boolean).join(', ')}>
      <Text style={[emphasized ? theme.typography.lgEmphasized : theme.typography.lgDefault, styles.label, { color: colors.textPrimary }]}>
        {line.label}
      </Text>
      {line.note ? <Text style={[theme.typography.lgDefault, styles.note, { color: colors.textHint }]}>{line.note}</Text> : null}
      <Text style={[theme.typography.lgEmphasized, styles.value, { color: orderTotalsToneColor(colors, line.tone) }]}>{line.value}</Text>
    </View>
  )

  return (
    <View style={[styles.container, style]}>
      {divider('top')}
      {heading ? (
        <Text accessibilityRole="header" style={[theme.typography.lgEmphasized, { color: colors.textPrimary }]}>
          {heading}
        </Text>
      ) : null}
      {lines.map((line, index) => row(line, false, `row:${index}`))}
      {sum && (heading || lines.length > 0) ? divider('total') : null}
      {sum ? row(sum, true, 'total:row') : null}
    </View>
  )
}

/** Тона значения строки итогов и их токены цвета; neutral — цвет текста. */
const ORDER_TOTALS_TONES = {
  neutral: 'textPrimary',
  success: 'semanticSuccess',
  warning: 'semanticWarning',
  danger: 'semanticDanger',
}

/** Тон строки: известный — как есть, прочее — neutral. */
export function orderTotalsTone(tone) {
  return typeof tone === 'string' && Object.prototype.hasOwnProperty.call(ORDER_TOTALS_TONES, tone) ? tone : 'neutral'
}

/** Цвет значения строки итогов из набора `colors` (уже под схему). */
export function orderTotalsToneColor(colors, tone) {
  return colors[ORDER_TOTALS_TONES[orderTotalsTone(tone)]]
}

/** Строки, которые рисуются: с подписью или значением; пометка — только непустая строка. */
export function orderTotalsRows(rows) {
  if (!Array.isArray(rows)) return []
  return rows.map(orderTotalsRow).filter(Boolean)
}

/** Строка итогов или `null`, если в ней нечего показать. */
export function orderTotalsRow(row) {
  if (!row || typeof row !== 'object') return null
  const label = hasText(row.label) ? row.label : ''
  const value = hasText(row.value) ? row.value : ''
  if (!label && !value) return null
  return { label, value, note: hasText(row.note) ? row.note : null, tone: orderTotalsTone(row.tone) }
}

function hasText(value) {
  return typeof value === 'string' && value.length > 0
}

const styles = StyleSheet.create({
  container: { gap: 8 },
  divider: { height: 1 },
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  // Подпись берёт остаток ширины (не меньше четверти) и переносится; пометка и значение — по содержимому,
  // значение не шире половины строки и, если не помещается, переносится (вправо), а не выталкивает
  // подпись за край.
  label: { flex: 1, minWidth: '25%' },
  note: { flexShrink: 1, textAlign: 'right' },
  value: { flexShrink: 1, maxWidth: '50%', textAlign: 'right' },
})
