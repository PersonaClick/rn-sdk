import React from 'react'
import { View, Text, StyleSheet, Platform } from 'react-native'
import { fontFor, usePersonalizationTheme } from '../../theme/personalization-theme'
import { PERSONALIZATION_SPACING } from '../../constants/spacing.constants'
import { PERSONALIZATION_ELEVATION } from '../../constants/elevation.constants'

/**
 * Toast — плашка-уведомление: одна строка текста в пилюле.
 *
 * Источник: Figma Mobile SDK UI Kit, страница Components, секция Toast (367:16179),
 * компонент 367:16178. На странице Stories стоит снизу («Copied», фрейм 367:16063)
 * и сверху («Code copied to clipboard», 367:16106).
 *
 * Скругление — радиус Toast (999, то есть пилюля), фон — Background/Float, тень — Elevation 2.
 * Поля 16 по вертикали (XL) и 20 по горизонтали (2XL). Текст 18/18, начертание 500, по центру;
 * длинный переносится. В макете текст покрашен сырым #000 без переменной — здесь Text/Primary,
 * чтобы тёмная схема не теряла надпись. Высота в одну строку — 16 + 18 + 16 = 50.
 *
 * Строка 18 ниже самого шрифта: у системных шрифтов и Inter от верха до низа букв 1,17–1,21
 * кегля, то есть 21–22. Android по строке 18 срезал хвосты «g», «p», «y» у последней строки — и
 * у однострочного тоста, и у второй строки длинного. Поэтому строка взята 22 (TOAST_TEXT), а поля
 * по вертикали на ту же разницу меньше, 14 (TOAST_PADDING): однострочный тост по-прежнему
 * 14 + 22 + 14 = 50, текст в нём по центру, как в макете, а строки длинного не налезают друг на друга.
 *
 * Сама плашка ничего не показывает и не прячет: на экран её выводит ToastPresenter.
 *
 * @param {{ text: string, style?: object }} props
 */
export default function Toast({ text, style }) {
  const theme = usePersonalizationTheme()
  const { colors } = theme

  // Обрезать нечего — содержимое только текст, — поэтому тень и фон на одном View. На iOS
  // цвет тени — Shadow/Heavy из темы (0.08 в светлой, 0.5 в тёмной), как у попапа; на Android
  // тень рисует система по elevation.
  const shadow =
    Platform.OS === 'android'
      ? PERSONALIZATION_ELEVATION.e2.android
      : { ...PERSONALIZATION_ELEVATION.e2.ios, shadowColor: colors.shadowHeavy, shadowOpacity: 1 }

  return (
    <View
      style={[
        styles.pill,
        { backgroundColor: colors.backgroundFloat, borderRadius: theme.radius.toast },
        shadow,
        style,
      ]}
    >
      <Text style={[styles.text, { fontFamily: fontFor(theme, '500'), color: colors.textPrimary }]}>
        {text}
      </Text>
    </View>
  )
}

// Начертания 500 в шкале нет (там 400 и 600), кегль 18 с такой строкой — тоже, поэтому стиль задан
// здесь, как у полей и рейтинга. Строка 22, а не 18 макета: шрифт выше 18 (см. описание выше).
export const TOAST_TEXT = { fontSize: 18, lineHeight: 22 }

// Поля: 20 по бокам (2XL), по вертикали 16 (XL) без половины прибавки к строке с каждой стороны —
// однострочный тост остаётся 16 + 18 + 16 = 50.
export const TOAST_PADDING = {
  vertical: PERSONALIZATION_SPACING.xl - (TOAST_TEXT.lineHeight - TOAST_TEXT.fontSize) / 2,
  horizontal: PERSONALIZATION_SPACING.xl2,
}

const styles = StyleSheet.create({
  // По центру и по ширине текста: тост в макете всегда отцентрован.
  pill: {
    alignSelf: 'center',
    paddingVertical: TOAST_PADDING.vertical,
    paddingHorizontal: TOAST_PADDING.horizontal,
  },
  text: { ...TOAST_TEXT, fontWeight: '500', textAlign: 'center' },
})
