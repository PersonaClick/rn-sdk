import React, { useCallback, useMemo, useRef } from 'react'
import { Animated, Image, Pressable, StyleSheet, View } from 'react-native'
import { PERSONALIZATION_ICONS } from '../../constants/icons.constants'
import Button from './Button'
import StoryTextBlock from './StoryTextBlock'
import { StoryPollCard } from './StoryPoll'
import StoryWidgetCard from './StoryWidget'
import { storyIconRenderer } from './storyIcons'
import { useStoryFontFamily } from './storyFonts'
import { storyAnimationStyle, storyButtonBorder, storyElementAnimation } from './storyAppearance'
import { parseStoryPoll } from './storyPollSupport'
import { parseStoryWidget } from './storyWidgetSupport'
import { hasText, storyTextBlockProps } from './storySupport'
import { storyCanvasStyle, storyFrameStyle, storyImageElement } from './storyLayout'

/**
 * StoryCanvas — холст свободной раскладки слайда сторис v3 (DEV-4949, `stories-layout` JS SDK).
 * Внутренняя часть StorySlide: 400×711, вписан в окно (`width × height`) по центру и масштабирован
 * целиком (`storyCanvasStyle`), так что кегли, поля, скругления и рамки элементов растут с шириной
 * холста. Элементы (`layers` из `storySlideLayout`) — абсолютно по рамке в % холста, в порядке слоёв:
 * первый снизу.
 *
 * - `text_block` — блок шириной `w`, выравнивание по `text_align`; с промокодом — копирует его по тапу,
 *   без него касания проходят к слайду;
 * - `button` — кнопка кита размером с рамку, текст по центру;
 * - `products` — пилюля «Used products» размером с рамку; карусель — шторка внизу слайда, как раньше;
 * - `image` — картинка `contain` / `cover` со скруглением, касания проходят к слайду, как у фона;
 * - `poll` — карточка опроса шириной `w` (только с транспортом опросов);
 * - `widget` — карточка виджета по `widget_type` (только с транспортом виджетов, DEV-4962).
 *
 * Анимации появления — у всего, кроме `products`, по часам слайда `elapsed` (null — без анимаций).
 */
export default function StoryCanvas({
  layers,
  width,
  height,
  touches,
  elapsed,
  storyId,
  slideId,
  texts,
  renderIcon,
  sheetOpen,
  onSheetToggle,
  onButtonPress,
  onCopy,
  pollTransport,
  pollStorage,
  widgetSend,
  onWidgetAnswer,
  onHold,
  onFocus,
}) {
  const style = storyCanvasStyle(width, height)
  const scale = style ? style.transform[0].scale : 1
  // Карточки опросов и виджетов холста держат слайд вместе: пауза, пока держит хоть одна.
  const holds = useRef(new Set())
  const focuses = useRef(new Set())
  const callbacks = useRef({ onHold, onFocus })
  callbacks.current = { onHold, onFocus }
  const report = useCallback((set, key, on, name) => {
    const before = set.size > 0
    if (on) set.add(key)
    else set.delete(key)
    const after = set.size > 0
    if (before !== after && callbacks.current[name]) callbacks.current[name](after)
  }, [])
  const parsed = useMemo(
    () =>
      layers.map((layer) => ({
        ...layer,
        poll: layer.element.type === 'poll' ? parseStoryPoll(layer.element) : null,
        widget: layer.element.type === 'widget' ? parseStoryWidget(layer.element) : null,
      })),
    [layers],
  )
  if (!style) return null

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents={touches}>
      <View style={style} pointerEvents="box-none" testID="story-canvas">
        {parsed.map((layer) => {
          const { element, frame, index } = layer
          const key = `${index}:${element.type}`
          switch (element.type) {
            case 'text_block':
              return <CanvasTextBlock key={key} element={element} frame={frame} elapsed={elapsed} onCopy={onCopy} />
            case 'button':
              return hasText(element.title) ? (
                <CanvasLayer key={key} element={element} frame={frame} elapsed={elapsed}>
                  <Button
                    label={element.title}
                    size="lg"
                    onPress={() => onButtonPress(element)}
                    style={[styles.button, storyButtonBorder(element), styles.buttonFill]}
                  />
                </CanvasLayer>
              ) : null
            case 'products':
              return Array.isArray(element.products) && element.products.length ? (
                <View key={key} style={storyFrameStyle(frame)} pointerEvents="box-none">
                  <Button
                    label={
                      sheetOpen
                        ? element.labels?.hide_carousel || element.labels?.hideCarousel || texts.hideProductsText
                        : element.labels?.show_carousel || element.labels?.showCarousel || texts.showProductsText
                    }
                    size="sm"
                    view="secondary"
                    rounded
                    iconEnd={sheetOpen ? PERSONALIZATION_ICONS.angleLargeDown : PERSONALIZATION_ICONS.angleLargeUp}
                    renderIcon={storyIconRenderer(renderIcon)}
                    onPress={() => onSheetToggle(!sheetOpen)}
                    style={[styles.button, styles.buttonFill]}
                  />
                </View>
              ) : null
            case 'image':
              return <CanvasImage key={key} element={element} frame={frame} elapsed={elapsed} />
            case 'poll':
              return layer.poll && pollTransport ? (
                <StoryPollCard
                  key={key}
                  poll={layer.poll}
                  storyId={storyId}
                  slideId={slideId}
                  transport={pollTransport}
                  storage={pollStorage}
                  texts={texts}
                  frame={frame}
                  scale={scale}
                  onHold={(on) => report(holds.current, key, on, 'onHold')}
                  onFocus={(on) => report(focuses.current, key, on, 'onFocus')}
                  elapsed={elapsed}
                />
              ) : null
            case 'widget':
              return layer.widget && widgetSend ? (
                <StoryWidgetCard
                  key={key}
                  widget={layer.widget}
                  storyId={storyId}
                  storage={pollStorage}
                  send={(params) => widgetSend(layer.widget, params)}
                  texts={texts}
                  frame={frame}
                  onHold={(on) => report(holds.current, key, on, 'onHold')}
                  onAnswer={(payload, params) => onWidgetAnswer && onWidgetAnswer(layer.widget, payload, params)}
                  elapsed={elapsed}
                />
              ) : null
            default:
              return null
          }
        })}
      </View>
    </View>
  )
}

/** Элемент по рамке с анимацией появления (DEV-4948): Animated.View на месте элемента. */
function CanvasLayer({ element, frame, elapsed, pointerEvents = 'box-none', children }) {
  const appear = useMemo(() => storyAnimationStyle(storyElementAnimation(element), elapsed), [element, elapsed])
  return (
    <Animated.View style={[storyFrameStyle(frame), appear]} pointerEvents={pointerEvents}>
      {children}
    </Animated.View>
  )
}

/** Текст-блок шириной рамки; промокод (C12) копируется по тапу, иначе касания проходят к слайду. */
function CanvasTextBlock({ element, frame, elapsed, onCopy }) {
  const block = useMemo(() => storyTextBlockProps(element, true), [element])
  const font = useStoryFontFamily(block ? block.fontFamily : undefined, block ? block.fontType : undefined)
  if (!block) return null
  const content = (
    <StoryTextBlock
      text={block.text}
      fontSize={block.fontSize}
      lineHeight={block.lineHeight}
      color={block.color}
      backgroundColor={block.backgroundColor}
      backgroundOpacity={block.backgroundOpacity}
      align={block.align}
      bold={block.bold}
      italic={block.italic}
      fontFamily={font.fontFamily}
      boldWeight={block.fontFamily && font.fontFamily === block.fontFamily ? '700' : undefined}
    />
  )
  return (
    <>
      {font.probe}
      <CanvasLayer element={element} frame={frame} elapsed={elapsed} pointerEvents={block.promocode ? 'box-none' : 'none'}>
        {block.promocode ? (
          <Pressable onPress={() => onCopy(block.promocode, element)} accessibilityRole="button" accessibilityLabel={block.text}>
            {content}
          </Pressable>
        ) : (
          content
        )}
      </CanvasLayer>
    </>
  )
}

/** Картинка `image`: `contain` / `cover`, скругление в px холста; не нажимается. */
function CanvasImage({ element, frame, elapsed }) {
  const image = useMemo(() => storyImageElement(element), [element])
  if (!image) return null
  return (
    <CanvasLayer element={element} frame={frame} elapsed={elapsed} pointerEvents="none">
      <Image
        source={{ uri: image.uri }}
        resizeMode={image.fit}
        style={[styles.image, image.borderRadius ? { borderRadius: image.borderRadius } : null]}
        accessibilityIgnoresInvertColors
      />
    </CanvasLayer>
  )
}

const styles = StyleSheet.create({
  // Кнопка кита стоит `alignSelf: 'flex-start'` и берёт высоту по полям: на холсте — размер рамки.
  button: { alignSelf: 'stretch' },
  buttonFill: { width: '100%', height: '100%', paddingVertical: 0 },
  image: { width: '100%', height: '100%', overflow: 'hidden' },
})
