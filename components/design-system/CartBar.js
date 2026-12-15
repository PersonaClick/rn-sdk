import React from 'react'
import { View, Text, StyleSheet } from 'react-native'
import { usePersonalizationTheme } from '../../theme/personalization-theme'
import Button from './Button'
import ModalBar from './ModalBar'

/**
 * CartBar — итог корзины внизу экрана: подпись, сумма и кнопка.
 *
 * Источник: Figma Mobile SDK UI Kit, символ Modal/Template/Shopping cart (665:13604).
 * ModalBar, в обеих схемах тёмный целиком: подпись 16/24 Text/Secondary, под ней сумма 20/32 полужирная
 * и прежняя сумма 16/24 полужирная Text/Hint (не зачёркнута), справа Button MD primary. Не влезает в
 * строку — кнопка уходит под текст, к его началу. `actionEnabled={false}` выключает кнопку.
 *
 * @param {{ caption?: string, total: string, oldTotal?: string, actionText?: string, actionEnabled?: boolean,
 *           onAction?: Function, style?: object }} props
 */
export default function CartBar({ caption, total, oldTotal, actionText, actionEnabled = true, onAction, style }) {
  return (
    <ModalBar style={[styles.bar, style]}>
      <CartBarTexts caption={caption} total={total} oldTotal={oldTotal} />
      {actionText ? (
        <Button label={actionText} size="md" disabled={!actionEnabled} onPress={onAction} style={styles.action} />
      ) : null}
    </ModalBar>
  )
}

/** Тексты отдельным компонентом: тёмную схему даёт ModalBar своему содержимому. */
function CartBarTexts({ caption, total, oldTotal }) {
  const theme = usePersonalizationTheme()
  const { colors } = theme
  return (
    <View style={styles.texts}>
      {caption ? <Text style={[theme.typography.baseDefault, { color: colors.textSecondary }]}>{caption}</Text> : null}
      <View style={styles.totals}>
        <Text style={[theme.typography.xlEmphasized, { color: colors.textPrimary }]}>{total}</Text>
        {oldTotal ? <Text style={[theme.typography.baseEmphasized, { color: colors.textHint }]}>{oldTotal}</Text> : null}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  bar: { flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 12 },
  texts: { flexShrink: 1 },
  totals: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'baseline', columnGap: 8 },
  action: { alignSelf: 'center' },
})
