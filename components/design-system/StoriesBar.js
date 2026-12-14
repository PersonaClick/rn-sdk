import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { AppState, View, FlatList, StyleSheet, useWindowDimensions } from 'react-native'
import StoryPreview from './StoryPreview'

/**
 * StoriesBar — лента сторис: StoryPreview в горизонтальной прокрутке.
 *
 * Источник: Figma Mobile SDK UI Kit, страница Stories (1:32), блок Stories (светлый и тёмный):
 * шаг 16, поля 16 — поля хост меняет через `contentContainerStyle`.
 *
 * Сторис: `{ id, title, source?, state?, segments?, seenSegments? }` — состояние обложки и
 * сегменты как у StoryCover (`seenSegments` — индексы показанных слайдов или их число). Пока
 * `loading`, вместо сторис четыре скелетона (`skeletonCount`). Подпись — до двух строк. `icon` (SVG
 * кита) и `iconColor` — иконка в круге вместо картинки (папка «Сохранённые» сторис v3).
 *
 * `video` сторис — видео-превью кампании (`avatar_video`, DEV-4943). Плеер есть только у видимых
 * ячеек (`onViewableItemsChanged`): ушедшая с экрана ячейка свой плеер отдаёт, так что плееров не
 * больше, чем видимых ячеек. Ролики на паузе, пока приложение не активно, пока `videoPaused` (у
 * виджета — открыт плеер сторис) и пока сама лента вне окна (её прокрутили со страницы): место ленты в
 * окне проверяется раз в секунду, пока есть что играть (у RN нет события «вид ушёл из окна»).
 *
 * @param {{ stories?: Array<object>, loading?: boolean, skeletonCount?: number, videoPaused?: boolean,
 *           onStoryPress?: (story: object, index: number) => void,
 *           renderIcon?: (svg: string, color: string, size: number) => React.ReactNode,
 *           contentContainerStyle?: object, style?: object }} props
 */
export default function StoriesBar({
  stories = [],
  loading = false,
  skeletonCount = 4,
  onStoryPress,
  renderIcon,
  videoPaused = false,
  contentContainerStyle,
  style,
}) {
  const visibleKeys = useStoryBarVisibleKeys()
  const active = useAppActive()
  const list = useRef(null)
  const hasVideo = !loading && stories.some((item) => !!item && !!item.video)
  const inWindow = useInWindow(list, hasVideo && active && !videoPaused)
  const paused = videoPaused || !active || !inWindow
  const extraData = useMemo(() => ({ visibleKeys, paused }), [visibleKeys, paused])

  const data = loading
    ? Array.from({ length: Math.max(0, skeletonCount) }, (_, index) => ({ id: `skeleton-${index}`, state: 'skeleton' }))
    : stories

  const renderItem = useCallback(
    ({ item, index }) => (
      <StoryPreview
        video={item.video && visibleKeys.keys.has(storyBarKey(item, index)) ? item.video : undefined}
        videoPaused={paused}
        title={item.title}
        source={item.source}
        state={item.state}
        segments={item.segments}
        seenSegments={item.seenSegments}
        icon={item.icon}
        iconColor={item.iconColor}
        onPress={onStoryPress && item.state !== 'skeleton' ? () => onStoryPress(item, index) : undefined}
        renderIcon={renderIcon}
      />
    ),
    [onStoryPress, renderIcon, visibleKeys, paused],
  )

  return (
    <FlatList
      ref={list}
      horizontal
      data={data}
      keyExtractor={storyBarKey}
      renderItem={renderItem}
      extraData={extraData}
      onViewableItemsChanged={visibleKeys.onChange}
      viewabilityConfig={STORY_BAR_VIEWABILITY}
      ItemSeparatorComponent={Gap}
      showsHorizontalScrollIndicator={false}
      scrollEnabled={!loading}
      contentContainerStyle={[styles.content, contentContainerStyle]}
      style={style}
    />
  )
}

/** Как часто проверяется, в окне ли лента, мс. */
const STORY_BAR_WINDOW_POLL = 1000

let measureBar = (view, callback) => view.measureInWindow(callback)
/** Тесты: свой замер места ленты в окне (`null` — системный). */
export function setStoriesBarMeasureForTests(fn) {
  measureBar = fn || ((view, callback) => view.measureInWindow(callback))
}

/**
 * Лента в окне: хоть часть её на экране. Проверка раз в секунду, пока `enabled`; не разложена (нулевой
 * размер) — прежний ответ.
 */
function useInWindow(list, enabled) {
  const window = useWindowDimensions()
  const [inWindow, setInWindow] = useState(true)
  const check = useCallback(() => {
    const current = list.current
    const view = current && typeof current.getNativeScrollRef === 'function' ? current.getNativeScrollRef() : current
    if (!view || typeof view.measureInWindow !== 'function') return
    measureBar(view, (x, y, width, height) => {
      if (!(width > 0 && height > 0)) return
      setInWindow(y < window.height && y + height > 0 && x < window.width && x + width > 0)
    })
  }, [list, window.height, window.width])
  useEffect(() => {
    if (!enabled) return undefined
    check()
    const timer = setInterval(check, STORY_BAR_WINDOW_POLL)
    return () => clearInterval(timer)
  }, [enabled, check])
  return inWindow
}

const storyBarKey = (item, index) => (item.id !== undefined && item.id !== null ? String(item.id) : String(index))

/** Ячейка видна, если на экране хоть её часть (как IntersectionObserver JS SDK). */
const STORY_BAR_VIEWABILITY = Object.freeze({ itemVisiblePercentThreshold: 1, minimumViewTime: 0 })

/**
 * Ключи видимых ячеек ленты и обработчик `onViewableItemsChanged`. Обработчик один на всю жизнь
 * ленты и есть всегда: FlatList не разрешает менять его на лету.
 */
function useStoryBarVisibleKeys() {
  const [state, setState] = useState(() => ({ keys: new Set() }))
  const onChange = useRef(({ viewableItems }) => {
    const keys = new Set((viewableItems || []).filter((token) => token && token.isViewable !== false).map((token) => token.key))
    setState((current) =>
      current.keys.size === keys.size && [...keys].every((key) => current.keys.has(key)) ? current : { keys },
    )
  }).current
  return useMemo(() => ({ keys: state.keys, onChange }), [state, onChange])
}

/** Приложение активно: не в фоне и не под системным окном (`unknown` до первого события — активно). */
const appActive = (state) => state !== 'background' && state !== 'inactive'

function useAppActive() {
  const [active, setActive] = useState(() => appActive(AppState.currentState))
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (next) => setActive(appActive(next)))
    return () => subscription?.remove?.()
  }, [])
  return active
}

const Gap = () => <View style={styles.gap} />

const styles = StyleSheet.create({
  content: { padding: 16 },
  gap: { width: 16 },
})
