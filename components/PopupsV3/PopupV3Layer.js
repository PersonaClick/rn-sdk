import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Animated, BackHandler, Modal, PanResponder, Pressable, StyleSheet, View, useWindowDimensions } from 'react-native'
import { popupFrameLayout, popupFrameOverlay } from '../../lib/popupsV3/design'
import { popupsV3Entries, setPopupsV3RootToast, subscribePopupsV3 } from '../../lib/popupsV3/presenter'
import ToastPresenter from '../design-system/ToastPresenter'
import { GameNestedHost } from '../Games/GameContainer'
import PopupV3Edge, { pruneEdgeState } from './PopupV3Edge'
import PopupV3Frame from './PopupV3Frame'
import { useElementContext, useKeyboardInset } from './popupV3Hooks'
import { PopupSafeArea, usePopupInsets } from './popupV3Insets'

/**
 * Слой попапов v3 в `<SdkPopupOverlay>`: рисует то, что показал движок (presenter).
 *
 * - modal и fullscreen — нативная `Modal` поверх приложения: затемнение (тап по нему и «назад»
 *   закрывают), фон заблокирован; фуллскрин — рамка на весь экран внутри безопасных зон;
 * - banner — в корне приложения, сверху или снизу с отступами `offsetX/offsetY`; касания вне него
 *   уходят в приложение, если нет затемнения и блокировки фона; свайп к краю закрывает;
 * - bottom_sheet и toast (DEV-4952) — `PopupV3Edge`. Боттомшит, который держит экран (затемнение
 *   или блокировка), — в своей `Modal`, иначе в корне. Тост всегда сверху: если открыта `Modal`
 *   попапа, он рисуется внутри неё (iOS не покажет вид корня поверх `Modal`), иначе — в корне
 *   поверх баннеров.
 *
 * Тост «Скопировано» баннера группы (на экране приложения) — тостом в корне слоя.
 *
 * Игра SDK (кнопка «Игра») открывается внутри `Modal` попапа (иначе на iOS не появится); попап, закрытый
 * под игрой (`parked`), оставляет пустую `Modal` под ней, пока игра на экране.
 *
 * Рамка не выше доступной области (экран минус безопасные зоны, клавиатура и поля макета), лишнее
 * содержимое прокручивается внутри. Клавиатура вычитается из области по её событиям (на новых
 * Android окно под клавиатуру не сжимается: edge-to-edge).
 */

const BANNER_SLIDE = 220
const SWIPE_DISTANCE = 40

/** Модалка и фуллскрин; `children` — тост поверх (DEV-4952), `onBack` — «назад» закрывает сначала его. */
function PopupV3Modal({ entry, children, onBack }) {
  const window = useWindowDimensions()
  const areaRef = useRef(null)
  const keyboard = useKeyboardInset(areaRef)
  const insets = usePopupInsets()
  const [area, setArea] = useState(null)
  const { context, toast } = useElementContext(entry, window.height)
  const fullscreen = entry.popup.layout === 'fullscreen'
  const frame = popupFrameLayout(entry.model.frame, {
    layout: entry.popup.layout,
    screenWidth: window.width,
    screenHeight: window.height,
    areaHeight: area ? area.height - keyboard : window.height,
  })
  // Закрыт под игрой — та же `Modal` без попапа: игра в ней остаётся на месте.
  return (
    <Modal
      visible
      transparent
      animationType="fade"
      statusBarTranslucent
      navigationBarTranslucent
      onRequestClose={entry.parked ? IGNORE : onBack || entry.close}
      supportedOrientations={MODAL_ORIENTATIONS}
    >
      {entry.parked ? null : (
        <View style={[styles.fill, { backgroundColor: fullscreen ? frame.bgColor : frame.overlayColor || 'transparent' }]}>
          {fullscreen ? null : (
            <Pressable style={StyleSheet.absoluteFill} onPress={frame.overlayColor ? entry.close : undefined} accessible={false} />
          )}
          <PopupSafeArea insets={insets} style={styles.fill} pointerEvents="box-none">
            <View
              ref={areaRef}
              style={[styles.fill, fullscreen ? null : styles.center, { paddingBottom: keyboard }]}
              pointerEvents="box-none"
              onLayout={(event) => setArea(event.nativeEvent.layout)}
            >
              {area ? <PopupV3Frame frame={frame} model={entry.model} context={context} fill={fullscreen} /> : null}
            </View>
          </PopupSafeArea>
          <ToastPresenter ref={toast} insets={insets || undefined} />
          {children}
        </View>
      )}
      <GameNestedHost key="game" popupEntry={entry.id} />
    </Modal>
  )
}

const IGNORE = () => {}

const MODAL_ORIENTATIONS = ['portrait', 'portrait-upside-down', 'landscape', 'landscape-left', 'landscape-right']

/** Боттомшит, который держит экран: в своей `Modal`, анимация появления — своя. */
function PopupV3SheetModal({ entry, children, onBack }) {
  return (
    <Modal
      visible
      transparent
      animationType="none"
      statusBarTranslucent
      navigationBarTranslucent
      onRequestClose={entry.parked ? IGNORE : onBack || entry.close}
      supportedOrientations={MODAL_ORIENTATIONS}
    >
      {entry.parked ? null : <PopupV3Edge entry={entry} />}
      {entry.parked ? null : children}
      <GameNestedHost key="game" popupEntry={entry.id} />
    </Modal>
  )
}

/** Попап держит экран своей `Modal`: модалка, фуллскрин, боттомшит с затемнением или блокировкой. */
export function popupV3UsesModal(entry) {
  if (entry.slot !== 'modal') return false
  if (entry.popup.layout !== 'bottom_sheet') return true
  return popupFrameOverlay(entry.model.frame, 'bottom_sheet').blocksBackground
}

/** Баннер сверху или снизу. */
function PopupV3Banner({ entry }) {
  const window = useWindowDimensions()
  const areaRef = useRef(null)
  const keyboard = useKeyboardInset(areaRef)
  const insets = usePopupInsets()
  const [area, setArea] = useState(null)
  const { context, toast } = useElementContext(entry, window.height)
  const top = entry.popup.placement !== 'bottom'
  const frame = popupFrameLayout(entry.model.frame, {
    layout: 'banner',
    screenWidth: window.width,
    screenHeight: window.height,
    areaHeight: area ? area.height - keyboard : window.height,
  })

  const appear = useRef(new Animated.Value(0)).current
  const drag = useRef(new Animated.Value(0)).current
  useEffect(() => {
    Animated.timing(appear, { toValue: 1, duration: BANNER_SLIDE, useNativeDriver: true }).start()
  }, [appear])

  const closeRef = useRef(entry.close)
  closeRef.current = entry.close
  // Пока содержимое прокручивается, вертикальный жест — прокрутка, а не закрытие.
  const scrollable = useRef(false)
  const onScrollableChange = useCallback((value) => {
    scrollable.current = value
  }, [])
  const pan = useMemo(() => {
    const towardEdge = (dy) => (top ? Math.min(0, dy) : Math.max(0, dy))
    return PanResponder.create({
      onMoveShouldSetPanResponder: (event, gesture) =>
        !scrollable.current &&
        Math.abs(gesture.dy) > 8 &&
        Math.abs(gesture.dy) > Math.abs(gesture.dx) &&
        (top ? gesture.dy < 0 : gesture.dy > 0),
      onPanResponderMove: (event, gesture) => drag.setValue(towardEdge(gesture.dy)),
      onPanResponderRelease: (event, gesture) => {
        const distance = Math.abs(towardEdge(gesture.dy))
        const fast = top ? gesture.vy < -0.5 : gesture.vy > 0.5
        if (distance > SWIPE_DISTANCE || fast) {
          Animated.timing(drag, { toValue: top ? -400 : 400, duration: 160, useNativeDriver: true }).start(() => closeRef.current())
        } else {
          Animated.spring(drag, { toValue: 0, useNativeDriver: true }).start()
        }
      },
      onPanResponderTerminate: () => Animated.spring(drag, { toValue: 0, useNativeDriver: true }).start(),
    })
  }, [top, drag])

  // «Назад» закрывает только баннер, который держит экран (затемнение или блокировка фона).
  useEffect(() => {
    if (!frame.blocksBackground) return undefined
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      closeRef.current()
      return true
    })
    return () => subscription.remove()
  }, [frame.blocksBackground])

  const translateY = Animated.add(
    appear.interpolate({ inputRange: [0, 1], outputRange: [top ? -40 : 40, 0] }),
    drag,
  )
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
      {frame.blocksBackground ? (
        <Pressable
          style={[StyleSheet.absoluteFill, { backgroundColor: frame.overlayColor || 'transparent' }]}
          onPress={frame.overlayColor ? entry.close : undefined}
          accessible={false}
        />
      ) : null}
      <PopupSafeArea insets={insets} style={styles.fill} pointerEvents="box-none">
        <View ref={areaRef} style={styles.fill} pointerEvents="box-none" onLayout={(event) => setArea(event.nativeEvent.layout)}>
          {area ? (
            <Animated.View
              pointerEvents="box-none"
              style={[
                styles.bannerSlot,
                top ? { top: frame.offsetY } : { bottom: frame.offsetY + keyboard },
                { opacity: appear, transform: [{ translateY }] },
              ]}
            >
              <View {...pan.panHandlers}>
                <PopupV3Frame frame={frame} model={entry.model} context={context} onScrollableChange={onScrollableChange} />
              </View>
            </Animated.View>
          ) : null}
        </View>
      </PopupSafeArea>
      <ToastPresenter ref={toast} insets={insets || undefined} />
    </View>
  )
}

/** Слой: каждый показанный попап — своей модалкой, баннером, боттомшитом или тостом. */
export default function PopupV3Layer() {
  const [entries, setEntries] = useState(popupsV3Entries)
  useEffect(() => {
    setEntries(popupsV3Entries())
    return subscribePopupsV3(() => setEntries(popupsV3Entries()))
  }, [])
  // Тост баннеров групп на экране приложения: у них нет своего корня поверх экрана.
  const rootToast = useRef(null)
  useEffect(() => setPopupsV3RootToast((text) => rootToast.current && rootToast.current.show(text)), [])
  useEffect(() => {
    pruneEdgeState(entries.map((entry) => entry.id))
  }, [entries])
  const toastEntry = entries.find((entry) => entry.slot === 'toast' && !entry.parked) || null
  const host = toastEntry ? entries.find((entry) => !entry.parked && popupV3UsesModal(entry)) || null : null
  const toast = toastEntry ? <PopupV3Edge key={toastEntry.id} entry={toastEntry} /> : null
  // «Назад» в `Modal` с тостом закрывает сначала тост.
  const onBack = toastEntry ? () => toastEntry.close() : undefined
  return (
    <>
      {entries.map((entry) => {
        if (entry.slot === 'toast') return null
        const nested = entry === host ? toast : null
        if (entry.popup.layout === 'bottom_sheet') {
          return popupV3UsesModal(entry) ? (
            <PopupV3SheetModal key={entry.id} entry={entry} onBack={nested ? onBack : undefined}>
              {nested}
            </PopupV3SheetModal>
          ) : (
            <PopupV3Edge key={entry.id} entry={entry} />
          )
        }
        return entry.slot === 'modal' ? (
          <PopupV3Modal key={entry.id} entry={entry} onBack={nested ? onBack : undefined}>
            {nested}
          </PopupV3Modal>
        ) : (
          <PopupV3Banner key={entry.id} entry={entry} />
        )
      })}
      {toastEntry && !host ? toast : null}
      <ToastPresenter ref={rootToast} />
    </>
  )
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  center: { alignItems: 'center', justifyContent: 'center' },
  bannerSlot: { position: 'absolute', left: 0, right: 0, alignItems: 'center' },
})
