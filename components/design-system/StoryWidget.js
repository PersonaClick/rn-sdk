import React, { useEffect, useMemo, useRef, useState } from 'react'
import { AccessibilityInfo, Animated, Pressable, ScrollView, Text, View } from 'react-native'
import { fontFor, usePersonalizationTheme } from '../../theme/personalization-theme'
import { STORY_TAP_SLOP } from './storyViewerState'
import { storyAnimationStyle, storyElementAnimation } from './storyAppearance'
import { STORY_POLL_FIT_MARGIN, storyPollFittedTop } from './storyPollSupport'
import { STORY_CANVAS_HEIGHT } from './storyLayout'
import { AnsweredOption, OptionLetter, STORY_POLL_STYLE, storyCanvasSlot, storyPollStyles as styles } from './StoryPoll'
import { createStoryWidgetController } from './storyWidgetSupport'

/**
 * StoryWidget — карточка интерактивного виджета слайда сторис v3 (элемент `widget`, DEV-4962,
 * `createWidget` JS SDK). Внутренняя часть холста свободной раскладки (StoryCanvas): виджеты бывают
 * только там. Логика — контроллер storyWidgetSupport, вид — рендер по `widget_type` из реестра;
 * неизвестный вид (SDK старше ленты) не рисуется.
 *
 * Карточка — как у опросов (StoryPoll): матовая, текст по левому краю, токены кита. Шириной `w` рамки,
 * верх — `frame.y`, не влезает — поднимается над низом холста. Касание, начатое на карточке, слайду не
 * достаётся; пока её держат или ответ уходит — `onHold(true)` (пауза просмотра). Ошибка отправки — текст
 * под вариантами, можно ответить снова.
 */

/**
 * Рендер вида: `accepts(widget)` — элемента хватает, чтобы его нарисовать; `form(ctx)` — форма ответа,
 * `answered(ctx)` — ответ. `ctx` — `{ widget, view, controller, fonts }`. Возвращают массив узлов.
 */
const voteRenderer = {
  accepts: (widget) => widget.options.length >= 2,
  form({ widget, view, controller, fonts }) {
    return [
      ...question(widget, fonts),
      <View key="options" style={styles.options}>
        {widget.options.map((option, index) => {
          const on = view.selected.includes(option.id)
          return (
            <Pressable
              key={option.id}
              disabled={view.sending}
              onPress={() => controller.choose(option.id)}
              style={[styles.option, on && styles.optionSelected]}
              accessibilityRole="button"
              accessibilityLabel={option.label}
              accessibilityState={{ selected: on, disabled: view.sending }}
            >
              <OptionLetter index={index} selected={on} fonts={fonts} />
              <Text style={[styles.optionLabel, { fontFamily: fonts.regular }]} numberOfLines={2}>
                {option.label}
              </Text>
            </Pressable>
          )
        })}
      </View>,
    ]
  },
  answered({ widget, view, fonts }) {
    const results = view.results && Array.isArray(view.results.options) ? view.results.options : null
    return [
      ...question(widget, fonts),
      <View key="options" style={styles.options}>
        {widget.options.map((option, index) => {
          const result = results ? results.find((item) => item.id === option.id) : null
          return (
            <AnsweredOption
              key={option.id}
              index={index}
              label={option.label}
              selected={view.selected.includes(option.id)}
              percent={results ? Math.max(0, Math.min(100, Math.round(Number(result && result.percent) || 0))) : null}
              fonts={fonts}
            />
          )
        })}
      </View>,
    ]
  },
}

const question = (widget, fonts) =>
  widget.question
    ? [
        <Text key="question" style={[styles.question, { fontFamily: fonts.bold }]} accessibilityRole="header">
          {widget.question}
        </Text>,
      ]
    : []

/** Рендеры видов по `widget_type`. Вид добавляет его подзадача; первый — голосование `vote` (DEV-4882). */
const RENDERERS = { vote: voteRenderer }

/** Добавить или заменить рендер вида. */
export function registerStoryWidgetRenderer(type, renderer) {
  RENDERERS[type] = renderer
}

/** Рендер виджета или `null` — вид неизвестен или элемента не хватает (`accepts`). */
export function storyWidgetRendererFor(widget) {
  if (!widget || typeof widget.type !== 'string') return null
  const renderer = Object.prototype.hasOwnProperty.call(RENDERERS, widget.type) ? RENDERERS[widget.type] : null
  if (!renderer) return null
  return !renderer.accepts || renderer.accepts(widget) ? renderer : null
}

const EMPTY_INSETS = Object.freeze({ top: 0, bottom: 0 })

/**
 * Карточка виджета на холсте. `send(params)` — ответ на сервер (`answerWidget` транспорта, привязанный к
 * слайду и виджету), `onAnswer(payload, params)` — ответ принят (`params` — `null`, если сервер вернул
 * прежний, `409`). `storage` (магазин и `did`) и `storyId` — сохранённый на устройстве ответ.
 */
export default function StoryWidgetCard({ widget, storyId = null, storage = null, send, texts, frame, onHold, onAnswer, elapsed = null }) {
  const renderer = storyWidgetRendererFor(widget)
  if (!renderer) return null
  return (
    <WidgetCard
      widget={widget}
      storyId={storyId}
      storage={storage}
      renderer={renderer}
      send={send}
      texts={texts}
      frame={frame}
      onHold={onHold}
      onAnswer={onAnswer}
      elapsed={elapsed}
    />
  )
}

function WidgetCard({ widget, storyId, storage, renderer, send, texts, frame, onHold, onAnswer, elapsed }) {
  const theme = usePersonalizationTheme()
  const fonts = { regular: fontFor(theme, '400'), bold: fontFor(theme, '600') }
  const callbacks = useRef({ onHold, onAnswer, send })
  callbacks.current = { onHold, onAnswer, send }
  const [controller] = useState(() =>
    createStoryWidgetController({
      widget,
      storyId,
      storage,
      send: (params) => callbacks.current.send(params),
      texts: texts ? { reanswer: texts.pollReanswerText, error: texts.pollErrorText, submit: texts.pollSubmitText } : null,
      onChange: (next) => setView(next),
      onHold: (on) => callbacks.current.onHold && callbacks.current.onHold(on),
      onAnswer: (payload, params) => callbacks.current.onAnswer && callbacks.current.onAnswer(payload, params),
    }),
  )
  const [view, setView] = useState(() => controller.state())
  useEffect(() => {
    controller.attach()
    return () => controller.detach()
  }, [controller])
  useEffect(() => {
    if (view.error) AccessibilityInfo.announceForAccessibility?.(view.texts.error)
  }, [view.error, view.texts.error])

  // Верх — `frame.y` холста; не влезает — выше, на 16 над низом холста.
  const [height, setHeight] = useState(0)
  const top = storyPollFittedTop(frame.y, STORY_CANVAS_HEIGHT, height, EMPTY_INSETS, STORY_POLL_FIT_MARGIN, null)
  const space = Math.max(0, STORY_CANVAS_HEIGHT - STORY_POLL_FIT_MARGIN)
  const [contentHeight, setContentHeight] = useState(0)
  const scrolls = contentHeight > space + 0.5

  // Касание на карточке — её, слайду не достаётся (как у карточки опроса).
  const start = useRef(null)
  const moved = (event) => {
    const from = start.current
    const { pageX, pageY } = event.nativeEvent
    return !!from && (Math.abs(pageX - from.x) > STORY_TAP_SLOP || Math.abs(pageY - from.y) > STORY_TAP_SLOP)
  }
  const touches = {
    onStartShouldSetResponder: () => true,
    onMoveShouldSetResponder: moved,
    onResponderTerminationRequest: () => false,
    onTouchStart: (event) => {
      start.current = { x: event.nativeEvent.pageX, y: event.nativeEvent.pageY }
      controller.press(true)
    },
    onTouchEnd: () => controller.press(false),
    onTouchCancel: () => controller.press(false),
  }

  const ctx = { widget, view, controller, fonts }
  const body = view.mode === 'answered' ? renderer.answered(ctx) : renderer.form(ctx)
  const appear = useMemo(() => storyAnimationStyle(storyElementAnimation(widget.element), elapsed), [widget, elapsed])

  return (
    <Animated.View style={[storyCanvasSlot(frame), { top }, appear]} pointerEvents="box-none">
      <View
        style={[styles.card, { maxHeight: space, opacity: view.sending ? STORY_POLL_STYLE.sendingOpacity : 1 }]}
        onLayout={(event) => setHeight(event.nativeEvent.layout.height)}
        accessibilityState={{ busy: view.sending }}
        testID={`story-widget-${widget.id}`}
        {...touches}
      >
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.content}
          scrollEnabled={scrolls}
          showsVerticalScrollIndicator={scrolls}
          bounces={false}
          onContentSizeChange={(_, h) => setContentHeight(h)}
        >
          {body}
          {view.canReanswer ? (
            <Pressable onPress={() => controller.reanswer()} hitSlop={8} style={styles.reanswer} accessibilityRole="button">
              <Text style={[styles.reanswerText, { fontFamily: fonts.bold }]}>{view.texts.reanswer}</Text>
            </Pressable>
          ) : null}
          {view.error ? (
            <Text style={[styles.error, { fontFamily: fonts.regular }]} accessibilityRole="alert" accessibilityLiveRegion="polite">
              {view.texts.error}
            </Text>
          ) : null}
        </ScrollView>
      </View>
    </Animated.View>
  )
}
