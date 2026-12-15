import React, { useEffect, useState } from 'react'
import { View, Image, Modal, Platform, StatusBar, StyleSheet } from 'react-native'
import { PersonalizationColorSchemeProvider, usePersonalizationTheme } from '../../theme/personalization-theme'
import { PERSONALIZATION_ICONS } from '../../constants/icons.constants'
import Button from './Button'
import Dots from './Dots'
import Pager, { clampPage, photoLabel } from './Pager'
import { MODAL_ORIENTATIONS, useModalInsets } from './modalInsets'

/**
 * ReviewPhotoViewer — просмотр фото отзыва на весь экран.
 *
 * Источник: Figma Mobile SDK UI Kit, символ Card/Review/Preview uploaded photo (730:11980).
 * Чёрный в обеих схемах, статус-бар светлый. Фото вписаны по ширине и стоят по центру между верхней
 * безопасной зоной и нижним блоком. «Назад» — кнопка MD secondary поверх тёмного в 16 от левого края и
 * безопасной зоны. Нижний блок 144 (и под ним 64 или безопасная зона, если она больше): точки-полоски и через
 * 32 кнопка удаления Semantic/Danger — она с `onRemove`. У одного фото точек нет. Масштаба нет.
 *
 * Открытием владеет хост: `visible` и `onClose` (кнопка «назад», системное «назад»). Удаление —
 * `onRemove(index)`, новый список даёт хост; опустел — зовётся `onClose`. `selectedIndex` — с какого
 * фото открыть, новое значение при открытом просмотре листает к нему.
 *
 * @param {{ visible?: boolean, photos?: Array<object>, selectedIndex?: number,
 *           onIndexChange?: (index: number) => void, onRemove?: (index: number) => void, onClose?: Function,
 *           insets?: { top?: number, bottom?: number }, backLabel?: string, removeLabel?: string,
 *           photoLabel?: (number: number, count: number) => string,
 *           renderIcon?: (svg: string, color: string, size: number) => React.ReactNode }} props
 */
export default function ReviewPhotoViewer({ visible = false, photos = [], onClose, ...rest }) {
  const empty = photos.length === 0
  useEffect(() => {
    if (visible && empty && onClose) onClose()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible, empty])

  const shown = useLightStatusBar(visible && !empty)
  return (
    <Modal
      visible={shown}
      transparent
      statusBarTranslucent
      navigationBarTranslucent
      animationType="fade"
      onRequestClose={onClose}
      supportedOrientations={MODAL_ORIENTATIONS}
    >
      {/* Содержимое живёт, пока просмотр открыт: следующее открытие начинается с selectedIndex. */}
      {shown ? (
        <PersonalizationColorSchemeProvider scheme="dark">
          <Viewer {...rest} photos={photos} onClose={onClose} />
        </PersonalizationColorSchemeProvider>
      ) : null}
    </Modal>
  )
}

/**
 * Светлый статус-бар, пока `active`; возвращает, можно ли показывать модалку. На Android окно модалки
 * берёт вид статус-бара у экрана один раз, при показе, — поэтому сперва он, а окно через мгновение.
 */
function useLightStatusBar(active) {
  const [ready, setReady] = useState(false)
  useEffect(() => {
    if (!active) return undefined
    const entry = StatusBar.pushStackEntry({ barStyle: 'light-content' })
    const timer = setTimeout(() => setReady(true), STATUS_BAR_DELAY)
    return () => {
      clearTimeout(timer)
      setReady(false)
      StatusBar.popStackEntry(entry)
    }
  }, [active])
  return active && (ready || Platform.OS !== 'android')
}

/** Сколько ждать статус-бар на Android, мс: вызов модуля и кадр на отрисовку. */
export const STATUS_BAR_DELAY = 50

function Viewer({
  photos,
  selectedIndex = 0,
  onIndexChange,
  onRemove,
  onClose,
  insets,
  backLabel = 'Back',
  removeLabel = 'Remove photo',
  photoLabel: labelOf = photoLabel,
  renderIcon,
}) {
  const { colors } = usePersonalizationTheme()
  const { top, bottom, onLayout, probe } = useModalInsets(insets)
  const [index, setIndex] = useState(selectedIndex)
  useEffect(() => setIndex(selectedIndex), [selectedIndex])
  const count = photos.length
  const page = clampPage(index, count)

  const change = (next) => {
    setIndex(next)
    if (onIndexChange) onIndexChange(next)
  }

  return (
    <View accessibilityViewIsModal onLayout={onLayout} style={[styles.screen, { backgroundColor: colors.brandBlack }]}>
      {probe}
      <View style={[styles.photos, { paddingTop: top }]}>
        <Pager
          count={count}
          index={page}
          onIndexChange={change}
          renderPage={(position) => <ViewerPhoto source={photos[position]} label={labelOf(position + 1, count)} />}
          style={styles.pager}
        />
      </View>
      <View style={styles.panel}>
        {count > 1 ? <Dots count={count} selectedIndex={page} onDark /> : null}
        {onRemove ? (
          <Button
            size="md"
            iconStart={PERSONALIZATION_ICONS.trashCanAlt}
            renderIcon={renderIcon}
            onPress={() => onRemove(page)}
            accessibilityLabel={removeLabel}
            hitSlop={2}
            style={[styles.remove, { backgroundColor: colors.semanticDanger }]}
          />
        ) : null}
      </View>
      <View style={{ height: Math.max(BOTTOM_SPACE, bottom) }} />
      <Button
        size="md"
        view="secondary"
        onDark
        iconStart={PERSONALIZATION_ICONS.angleLargeLeft}
        renderIcon={renderIcon}
        onPress={onClose}
        accessibilityLabel={backLabel}
        hitSlop={2}
        style={[styles.back, { top: top + BACK_INSET }]}
      />
    </View>
  )
}

/** Фото вписано целиком; не загрузилось — заглушка. */
function ViewerPhoto({ source, label }) {
  const { colors } = usePersonalizationTheme()
  const [failed, setFailed] = useState(false)
  return (
    <View accessible accessibilityRole="image" accessibilityLabel={label} style={styles.page}>
      {failed ? (
        <View style={[styles.placeholder, { backgroundColor: colors.neutral50 }]} />
      ) : (
        <Image source={source} resizeMode="contain" onError={() => setFailed(true)} style={styles.photo} />
      )}
    </View>
  )
}

const BOTTOM_SPACE = 64
const BACK_INSET = 16

const styles = StyleSheet.create({
  screen: { flex: 1 },
  photos: { flex: 1 },
  pager: { flex: 1 },
  page: { flex: 1, justifyContent: 'center' },
  // Размер явно: у локального ресурса Image подставляет размер файла в начало стиля.
  photo: { width: '100%', height: '100%' },
  placeholder: { width: '100%', aspectRatio: 1 },
  panel: { height: 144, alignItems: 'center', justifyContent: 'center', gap: 32 },
  remove: { alignSelf: 'center' },
  back: { position: 'absolute', start: BACK_INSET },
})
