import React from 'react'
import { View, Text, Platform, StyleSheet } from 'react-native'
import { usePersonalizationTheme } from '../../theme/personalization-theme'
import { PERSONALIZATION_ELEVATION } from '../../constants/elevation.constants'

/**
 * Message — входящее сообщение: пузырь с хвостиком слева внизу.
 *
 * Источник: Figma Mobile SDK UI Kit, символ Card/Messages/Message (688:8276).
 * Background/Card, радиусы 16 кроме нижнего левого, тень Elevation 1, поля 12. Заголовок 12/16
 * полужирный, текст 12/16 Text/Secondary, время 12/16 Text/Hint отдельной строкой справа. Пузырь по
 * ширине текста, не шире 85 % места; хвостик выступает на 8, и под него слева оставлено столько же.
 * Исходящих в макете нет.
 *
 * Хвостик — квадрат 9 с вырезанной четвертью круга радиуса 8 (путь макета): его рисует толстая рамка
 * круга, обрезанная квадратом, так что исходник SVG и renderIcon не нужны. Справа налево он
 * зеркалится сам: отступы заданы от начала строки.
 *
 * @param {{ text: string, title?: string, time?: string, style?: object }} props
 */
export default function Message({ text, title, time, style }) {
  const theme = usePersonalizationTheme()
  const { colors } = theme
  const radius = theme.radius.card

  const shadow =
    Platform.OS === 'android'
      ? PERSONALIZATION_ELEVATION.e1.android
      : { ...PERSONALIZATION_ELEVATION.e1.ios, shadowColor: colors.shadowHeavy, shadowOpacity: 1 }

  return (
    <View style={[styles.row, style]}>
      <View
        accessible
        style={[
          styles.bubble,
          { backgroundColor: colors.backgroundCard, borderRadius: radius, borderBottomStartRadius: 0 },
          shadow,
        ]}
      >
        {title ? <Text style={[theme.typography.xsEmphasized, { color: colors.textPrimary }]}>{title}</Text> : null}
        <Text style={[theme.typography.xsDefault, { color: colors.textSecondary }]}>{text}</Text>
        {time ? <Text style={[theme.typography.xsDefault, styles.time, { color: colors.textHint }]}>{time}</Text> : null}
        <View pointerEvents="none" style={styles.tail}>
          <View style={[styles.tailRing, { borderColor: colors.backgroundCard }]} />
        </View>
      </View>
    </View>
  )
}

const TAIL = 9
/** Хвостик заходит под пузырь на 1. */
const TAIL_OUT = 8
/** Вырез хвостика: круг радиуса 8 с центром в (0, 1). */
const CUT = 8
const CUT_Y = 1
/** Рамка шире расстояния от выреза до дальнего угла квадрата. */
const RING = 8

const styles = StyleSheet.create({
  row: { alignItems: 'flex-start' },
  bubble: { marginStart: TAIL_OUT, maxWidth: '85%', padding: 12 },
  time: { alignSelf: 'flex-end' },
  tail: {
    position: 'absolute',
    start: -TAIL_OUT,
    bottom: 0,
    width: TAIL,
    height: TAIL,
    overflow: 'hidden',
  },
  tailRing: {
    position: 'absolute',
    start: -(CUT + RING),
    top: CUT_Y - (CUT + RING),
    width: (CUT + RING) * 2,
    height: (CUT + RING) * 2,
    borderRadius: CUT + RING,
    borderWidth: RING,
  },
})
