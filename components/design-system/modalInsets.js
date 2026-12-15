import React, { useState } from 'react'
import { View, Dimensions, Platform, StatusBar, StyleSheet, useWindowDimensions } from 'react-native'
// Core SafeAreaView по пути, как в ToastPresenter: геттер в индексе `react-native` пишет
// предупреждение об устаревании. На Android это обычный View.
import SafeAreaView from 'react-native/Libraries/Components/SafeAreaView/SafeAreaView'
import { systemBottomInset } from './storyNative'

/**
 * Размер корня нативной модалки (рисуется от верхнего края экрана) и занятые системой края:
 * `insets` хоста, а без них — замер core SafeAreaView на iOS, статус-бар и навигационная панель на
 * Android. Внутренний.
 *
 * `onLayout` вешается на корень модалки, `probe` кладётся в него первым ребёнком.
 *
 * @param {{ top?: number, bottom?: number }} [insets]
 */
export function useModalInsets(insets) {
  const window = useWindowDimensions()
  const [frame, setFrame] = useState(null)
  const [safe, setSafe] = useState(null)
  const size = frame || window
  const edges = insets || (Platform.OS === 'android' ? androidInsets(size.height) : safe) || {}

  return {
    size,
    top: edges.top || 0,
    bottom: edges.bottom || 0,
    onLayout: (event) => setFrame(event.nativeEvent.layout),
    probe:
      !insets && Platform.OS === 'ios' ? (
        <SafeAreaView style={StyleSheet.absoluteFill} pointerEvents="none">
          <View
            style={styles.fill}
            onLayout={({ nativeEvent: { layout } }) =>
              setSafe({ top: layout.y, bottom: Math.max(0, size.height - layout.y - layout.height) })
            }
          />
        </SafeAreaView>
      ) : null,
  }
}

/** Системные панели на Android: нижняя — только когда модалка рисуется под ней (высотой с экран). */
function androidInsets(height) {
  const under = height >= Dimensions.get('screen').height - 2
  return { top: StatusBar.currentHeight || 0, bottom: under ? systemBottomInset() || 0 : 0 }
}

export const MODAL_ORIENTATIONS = ['portrait', 'portrait-upside-down', 'landscape', 'landscape-left', 'landscape-right']

const styles = StyleSheet.create({
  fill: { flex: 1 },
})
