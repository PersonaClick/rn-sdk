import React, { useEffect, useMemo, useRef, useState } from 'react'
import { Animated, Easing, StyleSheet, Text, View } from 'react-native'
import { useReduceMotion } from '../../lib/reduceMotion'
import { POPUP_WHEEL_IDLE_TURN, popupWheelAngle, popupWheelTarget } from '../../lib/popupsV3/wheel'
import { PopupV3ButtonFace } from './PopupV3Basic'
import PopupV3Text from './PopupV3Text'
import { popupFontFamily, popupTextStyle } from './popupV3Style'

/**
 * Колесо фортуны попапа v3 (элемент `wheel`, DEV-4955): диск из секторов, указатель сверху,
 * кнопка «Крутить» и результат под ней. Логика попытки — в контроллере записи
 * (`entry.wheel`, `lib/popupsV3/wheel.js`), здесь только картинка и анимация:
 *
 * - пока ждём ответ сервера, диск медленно вращается (оборот за 0,9 с);
 * - ответ — к центру выпавшего сектора за `durationMs` с замедлением в конце; `repeat`, поздний
 *   ответ и «Уменьшить движение» — сразу на сектор; `sector_index: null` — диск остаётся;
 * - секторы рисуются без SVG: половина круга, повёрнутая внутри окна-половины, даёт клин сектора.
 */

const ROTATE = { inputRange: [0, 360], outputRange: ['0deg', '360deg'], extrapolate: 'extend' }
const SPIN_EASING = Easing.bezier(0.2, 0.8, 0.2, 1)
// Пропорции SVG компилятора (viewBox 200): подпись на 0.62 радиуса, кегль 9, ступица r=12, обводка 1.5.
const LABEL_RADIUS = 0.62
const LABEL_FONT = 9 / 200
const HUB = 24 / 200
const STROKE = 1.5 / 200

function Sector({ index, count, size, color }) {
  const half = size / 2
  const step = 360 / count
  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, { transform: [{ rotate: `${index * step}deg` }] }]}>
      <View style={{ position: 'absolute', left: half, top: 0, width: half, height: size, overflow: 'hidden' }}>
        <View style={{ position: 'absolute', left: -half, top: 0, width: size, height: size, transform: [{ rotate: `${step}deg` }] }}>
          <View style={{ position: 'absolute', left: 0, top: 0, width: half, height: size, backgroundColor: color, borderTopLeftRadius: half, borderBottomLeftRadius: half }} />
        </View>
      </View>
    </View>
  )
}

function Disc({ sectors, size, borderColor }) {
  const half = size / 2
  const count = sectors.length
  const step = 360 / count
  const stroke = Math.max(1, size * STROKE)
  const fontSize = Math.max(8, size * LABEL_FONT)
  const labelWidth = size * 0.36
  return (
    <View style={{ width: size, height: size, borderRadius: half, overflow: 'hidden' }}>
      {sectors.map((sector, index) => (
        <Sector key={`s-${sector.id}-${index}`} index={index} count={count} size={size} color={sector.color} />
      ))}
      {sectors.map((sector, index) => (
        <View key={`b-${sector.id}-${index}`} pointerEvents="none" style={[StyleSheet.absoluteFill, { transform: [{ rotate: `${index * step}deg` }] }]}>
          <View style={{ position: 'absolute', left: half - stroke / 2, top: 0, width: stroke, height: half, backgroundColor: borderColor }} />
        </View>
      ))}
      {sectors.map((sector, index) =>
        sector.label ? (
          <View key={`l-${sector.id}-${index}`} pointerEvents="none" style={[StyleSheet.absoluteFill, { transform: [{ rotate: `${index * step + step / 2}deg` }] }]}>
            <Text
              numberOfLines={1}
              style={[
                styles.label,
                { left: half - labelWidth / 2, width: labelWidth, top: half - half * LABEL_RADIUS - fontSize * 0.65, fontSize, lineHeight: fontSize * 1.3 },
              ]}
            >
              {sector.label}
            </Text>
          </View>
        ) : null,
      )}
      <View pointerEvents="none" style={[StyleSheet.absoluteFill, { borderRadius: half, borderWidth: stroke / 2, borderColor }]} />
      <View
        pointerEvents="none"
        style={{ position: 'absolute', left: half - (size * HUB) / 2, top: half - (size * HUB) / 2, width: size * HUB, height: size * HUB, borderRadius: size, backgroundColor: borderColor }}
      />
    </View>
  )
}

function useWheelState(wheel) {
  const [state, setState] = useState(() => wheel.state())
  useEffect(() => {
    setState(wheel.state())
    return wheel.subscribe(setState)
  }, [wheel])
  return state
}

export default function PopupV3Wheel({ element, context }) {
  const { props, box } = element
  const { entry, texts } = context
  const wheel = useMemo(() => entry.wheel(element.id, props), [entry, element.id, props])
  const state = useWheelState(wheel)
  const reduceMotion = useReduceMotion()
  const [size, setSize] = useState(props.size)
  const rotation = useRef(new Animated.Value(0)).current
  const idle = useRef(false)
  const landed = useRef(null)
  const count = props.sectors.length

  // Пока ждём ответ — медленное вращение по обороту; ответ или ошибка его снимают.
  useEffect(() => {
    if (state.phase !== 'waiting' || reduceMotion) return undefined
    idle.current = true
    const turn = (from) => {
      if (!idle.current) return
      Animated.timing(rotation, { toValue: from + 360, duration: POPUP_WHEEL_IDLE_TURN, easing: Easing.linear, useNativeDriver: true }).start(({ finished }) => {
        if (finished) turn(from + 360)
      })
    }
    rotation.stopAnimation((current) => turn(Number(current) || 0))
    return () => {
      idle.current = false
      rotation.stopAnimation()
    }
  }, [state.phase, reduceMotion, rotation])

  useEffect(() => {
    const landing = state.landing
    if (!landing || landed.current === landing) return
    // Колесо уже стояло на секторе до монтирования (попап перерисовали) — без анимации.
    const replay = landed.current === null && state.phase === 'done'
    landed.current = landing
    idle.current = false
    rotation.stopAnimation((current) => {
      if (landing.index === null) return
      if (landing.animate && !replay) {
        Animated.timing(rotation, {
          toValue: popupWheelTarget(current, landing.index, count),
          duration: props.durationMs,
          easing: SPIN_EASING,
          useNativeDriver: true,
        }).start()
      } else {
        rotation.setValue(popupWheelAngle(landing.index, count))
      }
    })
  }, [state.landing, state.phase, rotation, count, props.durationMs])

  useEffect(() => () => rotation.stopAnimation(), [rotation])

  const runtime = useMemo(
    () => (state.prize !== null && state.prize !== undefined ? { ...context.runtime, wheel_prize: state.prize } : context.runtime),
    [context.runtime, state.prize],
  )
  const busy = state.phase !== 'idle' && state.phase !== 'late'
  const message = state.message
  const family = popupFontFamily(box.fontFamily)

  return (
    <View style={styles.wheel} accessibilityLabel={texts && texts.wheel}>
      <View
        style={{ width: props.size, maxWidth: '100%', aspectRatio: 1 }}
        onLayout={(event) => {
          const width = Math.round(event.nativeEvent.layout.width)
          if (width > 0 && width !== size) setSize(width)
        }}
      >
        <Animated.View testID="popup-wheel-disc" style={{ width: size, height: size, transform: [{ rotate: rotation.interpolate(ROTATE) }] }}>
          <Disc sectors={props.sectors} size={size} borderColor={props.borderColor} />
        </Animated.View>
        <View pointerEvents="none" style={[styles.pointer, { borderTopColor: props.pointerColor }]} />
      </View>
      <PopupV3ButtonFace
        button={props.button}
        text={props.buttonText}
        runtime={runtime}
        disabled={busy}
        onPress={() => wheel.press({ animate: !reduceMotion })}
      />
      {message && message.text ? (
        <View accessibilityLiveRegion="polite">
          <PopupV3Text
            text={message.text}
            runtime={runtime}
            style={[popupTextStyle(box), styles.result, family ? { fontFamily: family } : null]}
          />
        </View>
      ) : null}
    </View>
  )
}

const styles = StyleSheet.create({
  wheel: { alignItems: 'center', gap: 10 },
  label: { position: 'absolute', color: '#111827', fontWeight: '700', textAlign: 'center' },
  pointer: {
    position: 'absolute',
    top: -4,
    left: '50%',
    marginLeft: -10,
    width: 0,
    height: 0,
    borderLeftWidth: 10,
    borderRightWidth: 10,
    borderTopWidth: 18,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
  },
  result: { fontWeight: '600', textAlign: 'center' },
})
