import React from 'react'
import { View, Text, Pressable, StyleSheet } from 'react-native'
import { PersonalizationColorSchemeProvider, usePersonalizationTheme } from '../../theme/personalization-theme'
import { PERSONALIZATION_ICONS } from '../../constants/icons.constants'
import { PERSONALIZATION_SPACING } from '../../constants/spacing.constants'
import { modalBarCorners } from './ModalBar'

/**
 * AlertBar — плашка-предупреждение внизу экрана: иконка, текст и крестик.
 *
 * Источник: Figma Mobile SDK UI Kit, символ Modal/Template/Subscription alert (730:17478).
 * Поля 16/20, шаг 8, верхние углы 24 (радиус Modal): exclamation-circle 48 Semantic/Warning Heavy,
 * текст Base 16/24 Text/Secondary, cross 32 Text/Secondary; обе иконки — слоем прозрачностью 65 %.
 * В макете плашка тёмная в обеих темах, поэтому цвета всегда берутся из тёмного набора
 * (переопределения темы хоста для него действуют).
 *
 * Крестик рисуется, когда задан `onClose`. Скринридер на Android объявляет текст сам.
 *
 * @param {{ message: string, onClose?: Function, closeLabel?: string,
 *           renderIcon?: (svg: string, color: string, size: number) => React.ReactNode,
 *           style?: object }} props
 */
export default function AlertBar(props) {
  return (
    <PersonalizationColorSchemeProvider scheme="dark">
      <AlertBarContent {...props} />
    </PersonalizationColorSchemeProvider>
  )
}

function AlertBarContent({ message, onClose, closeLabel = 'Close', renderIcon, style }) {
  const theme = usePersonalizationTheme()
  const { colors } = theme

  return (
    <View style={[styles.bar, modalBarCorners(theme.radius), { backgroundColor: colors.backgroundModal }, style]}>
      <View style={styles.body}>
        <View style={styles.icon}>
          {renderIcon ? renderIcon(PERSONALIZATION_ICONS.exclamationCircle, colors.semanticWarningHeavy, ICON) : null}
        </View>
        <Text
          accessibilityRole="alert"
          accessibilityLiveRegion="polite"
          style={[theme.typography.baseDefault, styles.text, { color: colors.textSecondary }]}
        >
          {message}
        </Text>
      </View>
      {onClose ? (
        <Pressable
          onPress={onClose}
          hitSlop={CROSS_HIT_SLOP}
          accessibilityRole="button"
          accessibilityLabel={closeLabel}
          style={styles.cross}
        >
          {renderIcon ? renderIcon(PERSONALIZATION_ICONS.cross, colors.textSecondary, CROSS) : null}
        </Pressable>
      ) : null}
    </View>
  )
}

const ICON = 48
const CROSS = 32
/** Прозрачность иконок — слоя, а не цвета; токена у неё нет. */
const ICON_OPACITY = 0.65
/** Касание 44x44 вокруг крестика 32. */
const CROSS_HIT_SLOP = 6

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: PERSONALIZATION_SPACING.md,
    paddingVertical: PERSONALIZATION_SPACING.xl,
    paddingHorizontal: PERSONALIZATION_SPACING.paddingModal,
  },
  body: { flex: 1, flexDirection: 'row', alignItems: 'flex-start', gap: PERSONALIZATION_SPACING.md },
  icon: { width: ICON, height: ICON, opacity: ICON_OPACITY },
  text: { flex: 1 },
  cross: { width: CROSS, height: CROSS, opacity: ICON_OPACITY },
})
