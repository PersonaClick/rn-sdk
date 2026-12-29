import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { AccessibilityInfo, Animated, BackHandler, PanResponder, Platform, Pressable, StyleSheet, View, useWindowDimensions } from 'react-native'
import { popupFrameLayout } from '../../lib/popupsV3/design'
import {
  createPopupAutoHide,
  popupGestureAxis,
  popupModelText,
  popupScrollAtEdge,
  popupSwipeCloses,
  popupSwipeDirection,
  popupSwipeShift,
} from '../../lib/popupsV3/edges'
import { useReduceMotion } from '../../lib/reduceMotion'
import ToastPresenter from '../design-system/ToastPresenter'
import PopupV3Frame from './PopupV3Frame'
import { useElementContext, useKeyboardInset } from './popupV3Hooks'
import { PopupSafeArea, usePopupInsets } from './popupV3Insets'

/**
 * Боттомшит и тост попапов v3 (DEV-4952, контракт «Боттомшит и тост»).
 *
 * - Боттомшит прижат к низу (`offsetY`), по центру, скруглены верхние углы, не выше 90% экрана;
 *   нижнее поле содержимого — с безопасной зоной. Затемнение и блокировка фона — по умолчанию
 *   (тогда слой кладёт его в `Modal`). Закрывают свайп вниз, тап по затемнению, кнопка, «назад».
 * - Тост — у края `placement` с отступом `offsetY` от безопасной зоны, фон не держит. Закрывают
 *   свайп к своему краю, автоскрытие (`autoHideSeconds`; палец на тосте и фокус в поле — пауза),
 *   кнопка, «назад». Объявляется скринридером.
 * - Появление 0,25 с: боттомшит выезжает снизу, тост — от своего края с проявлением. «Уменьшить
 *   движение» — без анимации.
 * - Свайп: рамка идёт за пальцем только к краю закрытия; порог — `popupSwipeCloses`, иначе пружина.
 *   Ось жеста фиксируется по первому сдвигу: горизонтальный (карусель) не закрывает. Прокрутка
 *   содержимого — сначала до края. Свайп из поля ввода не закрывает.
 *
 * Тост переезжает между корнем и `Modal` (открылась или закрылась модалка) с перемонтированием,
 * поэтому таймер автоскрытия и «уже появился» живут в `edgeStates` по id записи, а не в состоянии
 * компонента. Слой чистит их, когда запись ушла с экрана.
 */

const APPEAR_MS = 250
const LEAVE_MS = 160

const edgeStates = new Map()

function edgeState(entry, seconds) {
  let state = edgeStates.get(entry.id)
  if (!state) {
    state = { appeared: false, autoHide: createPopupAutoHide({ seconds, onHide: () => entry.close() }) }
    edgeStates.set(entry.id, state)
  }
  return state
}

/** Слой: записи `ids` на экране, состояние остальных (таймеры) — в утиль. */
export function pruneEdgeState(ids) {
  edgeStates.forEach((state, id) => {
    if (ids.indexOf(id) !== -1) return
    state.autoHide.stop()
    edgeStates.delete(id)
  })
}

export default function PopupV3Edge({ entry }) {
  const window = useWindowDimensions()
  const areaRef = useRef(null)
  const keyboard = useKeyboardInset(areaRef)
  const insets = usePopupInsets()
  const reduceMotion = useReduceMotion()
  const [area, setArea] = useState(null)
  const sheet = entry.popup.layout === 'bottom_sheet'
  const direction = popupSwipeDirection(entry.popup)
  const top = direction === 'up'
  const sign = top ? -1 : 1
  const frame = popupFrameLayout(entry.model.frame, {
    layout: entry.popup.layout,
    screenWidth: window.width,
    screenHeight: window.height,
    areaHeight: area ? area.height - keyboard : window.height,
  })
  const state = edgeState(entry, frame.autoHideSeconds)
  const closeRef = useRef(entry.close)
  closeRef.current = entry.close

  // Поля ввода: фокус — пауза автоскрытия, касание поля — этот жест не закрывает.
  const fromInput = useRef(false)
  // При переносе в Modal общий таймер остаётся. У каждой копии свои причины
  // паузы, чтобы очистка старой не снимала фокус и касания новой.
  const pauses = useMemo(() => ({ focus: Symbol('focus'), touch: Symbol('touch') }), [])
  const edge = useMemo(
    () => ({
      inputFocus: (focused) => (focused ? state.autoHide.pause(pauses.focus) : state.autoHide.resume(pauses.focus)),
      inputTouch: () => {
        fromInput.current = true
      },
    }),
    [state, pauses],
  )
  const { context, toast } = useElementContext(entry, window.height, edge)

  useEffect(() => {
    state.autoHide.start()
    return () => {
      state.autoHide.resume(pauses.focus)
      state.autoHide.resume(pauses.touch)
    }
  }, [state, pauses])

  // Тост объявляется скринридером: на Android — live region, на iOS — объявлением.
  useEffect(() => {
    if (sheet || Platform.OS !== 'ios' || state.announced) return
    state.announced = true
    const text = popupModelText(entry.model)
    if (text && AccessibilityInfo.announceForAccessibility) AccessibilityInfo.announceForAccessibility(text)
  }, [sheet, state, entry.model])

  // «Назад» закрывает оба макета. Боттомшит в `Modal` закрывает её onRequestClose.
  useEffect(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      closeRef.current()
      return true
    })
    return () => subscription.remove()
  }, [])

  // Появление: от края на высоту рамки с отступом, после первого замера рамки.
  const appear = useRef(new Animated.Value(state.appeared ? 1 : 0)).current
  const drag = useRef(new Animated.Value(0)).current
  const [distance, setDistance] = useState(null)
  const frameHeight = useRef(0)
  const onFrameLayout = (event) => {
    frameHeight.current = event.nativeEvent.layout.height
    if (distance !== null) return
    setDistance(frameHeight.current + frame.offsetY + 24)
    if (state.appeared) return
    state.appeared = true
    if (reduceMotion) appear.setValue(1)
    else Animated.timing(appear, { toValue: 1, duration: APPEAR_MS, useNativeDriver: true }).start()
  }

  // Потерявшему жест обработчику может не прийти touchEnd. Пауза фокуса независима.
  const touchEnd = useCallback(() => {
    fromInput.current = false
    state.autoHide.resume(pauses.touch)
  }, [state, pauses])

  const scroll = useRef(null)
  const gesture = useRef(null)
  const pan = useMemo(() => {
    const claims = (g) => {
      if (!gesture.current || fromInput.current) return false
      if (gesture.current.axis === null) gesture.current.axis = popupGestureAxis(g.dx, g.dy)
      if (gesture.current.axis !== 'y') return false
      if (!popupScrollAtEdge(scroll.current, direction)) {
        gesture.current.scrolling = true
        return false
      }
      if (popupSwipeShift(g.dy, direction) <= 0) return false
      // RN обнуляет dy при grant. Сохраняем сдвиг захвата, исключая прокрутку до края.
      gesture.current.captureDy = gesture.current.scrolling ? 0 : g.dy
      return true
    }
    const shiftFor = (g) => popupSwipeShift(gesture.current.initialDy + g.dy, direction)
    const back = () => Animated.spring(drag, { toValue: 0, useNativeDriver: true }).start()
    const cancel = () => {
      gesture.current = null
      drag.setValue(0)
      touchEnd()
    }
    return PanResponder.create({
      onStartShouldSetPanResponderCapture: () => {
        gesture.current = {
          axis: null,
          startedAt: Date.now(),
          initialDy: 0,
          scrolling: !popupScrollAtEdge(scroll.current, direction),
        }
        return false
      },
      onMoveShouldSetPanResponderCapture: (event, g) => claims(g),
      onMoveShouldSetPanResponder: (event, g) => claims(g),
      onPanResponderGrant: () => {
        // RN вызывает grant до согласия ScrollView. Двигаем рамку только после передачи.
        if (!gesture.current) return
        gesture.current.initialDy = gesture.current.captureDy || 0
        if (gesture.current.scrolling) gesture.current.startedAt = Date.now()
      },
      onPanResponderMove: (event, g) => {
        if (gesture.current) drag.setValue(sign * shiftFor(g))
      },
      onPanResponderRelease: (event, g) => {
        if (!gesture.current) return
        const shift = shiftFor(g)
        const elapsed = Date.now() - gesture.current.startedAt
        gesture.current = null
        if (!popupSwipeCloses(shift, frameHeight.current, elapsed)) {
          back()
          return
        }
        state.autoHide.stop()
        if (reduceMotion) closeRef.current()
        else {
          const away = sign * (frameHeight.current + frame.offsetY + 48)
          Animated.timing(drag, { toValue: away, duration: LEAVE_MS, useNativeDriver: true }).start(() => closeRef.current())
        }
      },
      onPanResponderReject: cancel,
      onPanResponderTerminate: cancel,
    })
  }, [direction, sign, drag, state, reduceMotion, frame.offsetY, touchEnd])

  const translateY = Animated.add(appear.interpolate({ inputRange: [0, 1], outputRange: [sign * (distance || 0), 0] }), drag)
  const hidden = distance === null && !state.appeared
  // Нижнее поле боттомшита — с безопасной зоной (без клавиатуры), сам он — у края экрана.
  const bottomInset = sheet && insets ? insets.bottom : 0
  const areaInsets = sheet && insets ? { ...insets, bottom: 0 } : insets
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
      {frame.blocksBackground ? (
        <Pressable
          style={[StyleSheet.absoluteFill, { backgroundColor: frame.overlayColor || 'transparent' }]}
          onPress={frame.overlayColor ? entry.close : undefined}
          accessible={false}
        />
      ) : null}
      <PopupSafeArea insets={areaInsets} style={styles.fill} pointerEvents="box-none">
        <View ref={areaRef} style={styles.fill} pointerEvents="box-none" onLayout={(event) => setArea(event.nativeEvent.layout)}>
          {area ? (
            <Animated.View
              pointerEvents="box-none"
              style={[
                styles.slot,
                top ? { top: frame.offsetY } : { bottom: frame.offsetY + keyboard },
                { opacity: hidden ? 0 : sheet ? 1 : appear, transform: [{ translateY }] },
              ]}
            >
              <View
                {...pan.panHandlers}
                onLayout={onFrameLayout}
                onTouchStart={() => state.autoHide.pause(pauses.touch)}
                onTouchEnd={touchEnd}
                onTouchCancel={touchEnd}
                accessibilityViewIsModal={sheet && frame.overlayColor !== null}
                accessibilityLiveRegion={sheet ? undefined : 'polite'}
              >
                <PopupV3Frame
                  frame={frame}
                  model={entry.model}
                  context={context}
                  scrollState={scroll}
                  contentInsetBottom={keyboard > 0 ? 0 : bottomInset}
                />
              </View>
            </Animated.View>
          ) : null}
        </View>
      </PopupSafeArea>
      <ToastPresenter ref={toast} insets={insets || undefined} />
    </View>
  )
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  slot: { position: 'absolute', left: 0, right: 0, alignItems: 'center' },
})
