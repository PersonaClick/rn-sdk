import React from 'react'
import { View, StyleSheet } from 'react-native'
import { PersonalizationColorSchemeProvider, usePersonalizationTheme } from '../../theme/personalization-theme'
import { PERSONALIZATION_SPACING } from '../../constants/spacing.constants'

/**
 * ModalBar — нижняя плашка: Background/Modal, верхние углы 24 (радиус Modal), поля 16/20, шаг 20,
 * содержимое — дочерние узлы в ряд, обрезаются по скруглению.
 *
 * Источник: Figma Mobile SDK UI Kit, символ Modal/Template/Shopping cart (665:13604). В макете плашка
 * тёмная в обеих темах, поэтому и она, и компоненты кита внутри берут тёмный набор (переопределения
 * темы хоста для него действуют). Тени и места на экране у неё нет — это за хостом.
 *
 * @param {{ children?: React.ReactNode, style?: object }} props
 */
export default function ModalBar(props) {
  return (
    <PersonalizationColorSchemeProvider scheme="dark">
      <ModalBarContent {...props} />
    </PersonalizationColorSchemeProvider>
  )
}

function ModalBarContent({ children, style }) {
  const { colors, radius } = usePersonalizationTheme()
  return (
    <View style={[styles.bar, modalBarCorners(radius), { backgroundColor: colors.backgroundModal }, style]}>
      {children}
    </View>
  )
}

/** Верхние углы нижней плашки (и предупреждения, AlertBar): радиус Modal, содержимое обрезается. */
export function modalBarCorners(radius) {
  return { borderTopLeftRadius: radius.modal, borderTopRightRadius: radius.modal, overflow: 'hidden' }
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: PERSONALIZATION_SPACING.gapModal,
    paddingVertical: PERSONALIZATION_SPACING.xl,
    paddingHorizontal: PERSONALIZATION_SPACING.paddingModal,
  },
})
