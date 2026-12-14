import React, { useEffect, useMemo, useReducer, useRef, useState } from 'react'
import { Animated, Image, PanResponder, Pressable, StyleSheet, Text, View } from 'react-native'
import { popupCarouselInitial, popupCarouselLink, popupCarouselReduce, popupCarouselSwipe } from '../../lib/popupsV3/carousel'
import { popupGestureAxis } from '../../lib/popupsV3/edges'
import { popupApplyRuntimeVariables } from '../../lib/popupsV3/markup'
import { useReduceMotion } from '../../lib/reduceMotion'
import PopupV3Text from './PopupV3Text'
import { popupFontFamily, popupFontWeight, popupResizeMode } from './popupV3Style'

/**
 * Карусель попапа v3 (элемент `slide`, DEV-4953): лента слайдов с картинкой, подписью и кнопкой,
 * стрелки, точки, свайп и автопрокрутка (логика — `lib/popupsV3/carousel.js`).
 *
 * События: тап по ссылке слайда и по кнопке-ссылке — `click`, затем ссылка через запись движка;
 * кнопка «Закрыть» — закрытие с `close`. Стрелки, точки, «Далее» и свайп кликом не считаются.
 * Горизонтальный свайп по ленте забирает жест у боттомшита (DEV-4952): его свайп-закрытие ждёт
 * вертикальной оси, а лента не отдаёт начатый жест.
 */

const SLIDE_MS = 320
const NAV_SIZE = 28

/** Ссылка слайда с витринными переменными; запрещённая схема или пусто — `null`. */
const resolveLink = (template, runtime) => popupCarouselLink(popupApplyRuntimeVariables(template, runtime))

export default function PopupV3Carousel({ element, context }) {
  const { props } = element
  const { entry, runtime, texts } = context
  const count = props.slides.length
  const [state, dispatch] = useReducer((current, action) => popupCarouselReduce(current, action, count), null, () =>
    popupCarouselInitial(props.autoplay, count),
  )
  const [width, setWidth] = useState(0)
  const reduceMotion = useReduceMotion()
  const offset = useRef(new Animated.Value(0)).current

  // Лента едет к текущему слайду; «Уменьшить движение» — сразу.
  useEffect(() => {
    const to = -state.index * width
    if (reduceMotion || width === 0) offset.setValue(to)
    else Animated.timing(offset, { toValue: to, duration: SLIDE_MS, useNativeDriver: true }).start()
  }, [state.index, width, reduceMotion, offset])

  // Автопрокрутка: по кругу раз в `intervalMs`, пока не было ручного переключения; закрытие
  // попапа (размонтирование) её останавливает.
  useEffect(() => {
    if (!state.autoplay) return undefined
    const timer = setInterval(() => dispatch({ type: 'auto' }), props.intervalMs)
    return () => clearInterval(timer)
  }, [state.autoplay, props.intervalMs])

  const axis = useRef(null)
  const pan = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponderCapture: () => {
          axis.current = null
          return false
        },
        onMoveShouldSetPanResponderCapture: (event, g) => {
          if (count < 2) return false
          if (axis.current === null) axis.current = popupGestureAxis(g.dx, g.dy)
          return axis.current === 'x'
        },
        // Начатый горизонтальный жест не отдаётся ни боттомшиту, ни прокрутке.
        onPanResponderTerminationRequest: () => false,
        onPanResponderRelease: (event, g) => {
          const step = popupCarouselSwipe(g.dx, g.dy)
          if (step) dispatch({ type: 'swipe', step })
        },
      }),
    [count],
  )

  const open = (href) => {
    const link = resolveLink(href, runtime)
    if (!link) return
    entry.event('click')
    entry.openLink(link)
  }
  const press = (button) => {
    if (button.action === 'next') dispatch({ type: 'next' })
    else if (button.action === 'close') entry.close()
    else open(button.href)
  }

  const family = popupFontFamily(props.fontFamily)
  const caption = {
    color: props.textColor,
    fontSize: props.message.fontSize,
    fontWeight: popupFontWeight(props.message.fontWeight),
    lineHeight: Math.round(props.message.fontSize * props.message.lineHeight * 100) / 100,
    textAlign: props.message.align,
    ...(family ? { fontFamily: family } : null),
  }
  return (
    <View
      style={[
        styles.slider,
        { backgroundColor: props.bgColor, borderRadius: props.radius, borderWidth: props.borderWidth, borderColor: props.borderColor },
      ]}
    >
      <View
        style={[styles.viewport, { height: props.height }]}
        onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
        {...pan.panHandlers}
      >
        <Animated.View style={[styles.track, { width: width * count, transform: [{ translateX: offset }] }]}>
          {props.slides.map((slide, index) => {
            const textOnly = !slide.imageUrl && !!slide.message
            const link = slide.linkHref
            const body = (
              <>
                {slide.imageUrl ? (
                  <Image
                    source={{ uri: slide.imageUrl }}
                    style={StyleSheet.absoluteFill}
                    resizeMode={popupResizeMode(props.fit)}
                    accessibilityLabel={slide.imageAlt || undefined}
                    accessibilityIgnoresInvertColors
                  />
                ) : null}
                {slide.message ? (
                  <View style={[textOnly ? styles.captionCenter : styles.caption, slide.button ? styles.captionAboveButton : null]}>
                    <PopupV3Text text={slide.message} runtime={runtime} style={caption} />
                  </View>
                ) : null}
              </>
            )
            return (
              <View key={index} style={[styles.slide, { width, backgroundColor: props.bgColor }]} accessibilityLabel={texts.slide && texts.slide.replace('{{number}}', String(index + 1))}>
                {link ? (
                  <Pressable style={StyleSheet.absoluteFill} accessibilityRole="link" onPress={() => open(link)}>
                    {body}
                  </Pressable>
                ) : (
                  body
                )}
                {slide.button ? (
                  <Pressable
                    onPress={() => press(slide.button)}
                    accessibilityRole="button"
                    style={({ pressed }) => [
                      styles.button,
                      { backgroundColor: props.button.bgColor, borderRadius: props.button.radius, opacity: pressed ? 0.8 : 1 },
                    ]}
                  >
                    <PopupV3Text
                      text={slide.button.text}
                      runtime={runtime}
                      numberOfLines={1}
                      style={[styles.buttonText, { color: props.button.textColor }, family ? { fontFamily: family } : null]}
                    />
                  </Pressable>
                ) : null}
              </View>
            )
          })}
        </Animated.View>
        {props.showArrows ? (
          <>
            <Pressable style={[styles.nav, styles.prev]} onPress={() => dispatch({ type: 'arrow', step: -1 })} accessibilityRole="button" accessibilityLabel={texts.previous}>
              <Text style={styles.navText}>‹</Text>
            </Pressable>
            <Pressable style={[styles.nav, styles.next]} onPress={() => dispatch({ type: 'arrow', step: 1 })} accessibilityRole="button" accessibilityLabel={texts.next}>
              <Text style={styles.navText}>›</Text>
            </Pressable>
          </>
        ) : null}
      </View>
      {props.showDots ? (
        <View style={styles.dots}>
          {props.slides.map((slide, index) => {
            const active = index === state.index
            return (
              <Pressable
                key={index}
                onPress={() => dispatch({ type: 'dot', index })}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                accessibilityLabel={texts.slide && texts.slide.replace('{{number}}', String(index + 1))}
                hitSlop={6}
                style={[styles.dot, active ? { width: 16, backgroundColor: props.textColor } : null]}
              />
            )
          })}
        </View>
      ) : null}
    </View>
  )
}

const styles = StyleSheet.create({
  slider: { overflow: 'hidden', width: '100%' },
  viewport: { overflow: 'hidden', position: 'relative' },
  track: { flexDirection: 'row', height: '100%' },
  slide: { height: '100%', overflow: 'hidden' },
  caption: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingVertical: 10, paddingHorizontal: 12, backgroundColor: 'rgba(0,0,0,0.45)' },
  captionCenter: { flex: 1, justifyContent: 'center', paddingVertical: 16, paddingHorizontal: 20 },
  captionAboveButton: { paddingBottom: 56 },
  button: { position: 'absolute', bottom: 12, alignSelf: 'center', maxWidth: '90%', paddingVertical: 8, paddingHorizontal: 18 },
  buttonText: { fontSize: 14, fontWeight: '600', lineHeight: 18, textAlign: 'center' },
  nav: {
    position: 'absolute',
    top: '50%',
    marginTop: -NAV_SIZE / 2,
    width: NAV_SIZE,
    height: NAV_SIZE,
    borderRadius: NAV_SIZE / 2,
    backgroundColor: 'rgba(15,23,42,0.55)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  prev: { left: 8 },
  next: { right: 8 },
  navText: { color: '#ffffff', fontSize: 18, lineHeight: 22 },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 6, paddingTop: 8, paddingBottom: 10 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: 'rgba(255,255,255,0.45)' },
})
