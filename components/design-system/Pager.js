import React, { useEffect, useRef, useState } from 'react'
import { View, FlatList, StyleSheet } from 'react-native'

/**
 * Pager — постраничная лента во всю данную площадь (галерея товара, просмотр фото отзыва). Внутренняя.
 *
 * Страница `index` показывается, листание зовёт `onIndexChange`. Новый `index` хоста прокручивает к
 * странице; пока лента едет к ней, проезжаемые страницы не сообщаются. Страниц стало меньше — лента
 * встаёт на последнюю. Поворот экрана страницу сохраняет. Справа налево страницы идут в обратную
 * сторону — это делает сам FlatList.
 *
 * @param {{ count: number, index?: number, onIndexChange?: (index: number) => void,
 *           renderPage: (index: number) => React.ReactNode, style?: object }} props
 */
export default function Pager({ count, index = 0, onIndexChange, renderPage, style }) {
  const [size, setSize] = useState(null)
  const list = useRef(null)
  const page = clampPage(index, count)
  // Страница, на которой стоит лента, и страница, к которой она едет по воле хоста.
  const shown = useRef(page)
  const target = useRef(null)
  const onChange = useRef(onIndexChange)
  onChange.current = onIndexChange

  useEffect(() => {
    if (shown.current === page) return
    const gone = shown.current >= count
    shown.current = page
    target.current = gone ? null : page
    if (list.current && count > 0) list.current.scrollToIndex({ index: page, animated: !gone })
  }, [page, count])

  const onViewable = useRef(({ viewableItems }) => {
    const next = viewableItems.length > 0 ? viewableItems[0].index : null
    if (next === null || next === undefined) return
    if (target.current !== null) {
      if (next === target.current) target.current = null
      return
    }
    if (next === shown.current) return
    shown.current = next
    if (onChange.current) onChange.current(next)
  }).current

  return (
    <View style={[styles.pager, style]} onLayout={({ nativeEvent: { layout } }) => setSize({ width: layout.width, height: layout.height })}>
      {size && size.width > 0 && count > 0 ? (
        <FlatList
          // Новая ширина — новая лента, сразу на той же странице.
          key={size.width}
          ref={list}
          data={Array.from({ length: count }, (_, i) => i)}
          keyExtractor={String}
          renderItem={({ item }) => <View style={size}>{renderPage(item)}</View>}
          horizontal
          pagingEnabled
          scrollEnabled={count > 1}
          bounces={false}
          showsHorizontalScrollIndicator={false}
          initialScrollIndex={clampPage(shown.current, count)}
          initialNumToRender={1}
          windowSize={3}
          getItemLayout={(_, i) => ({ length: size.width, offset: size.width * i, index: i })}
          onViewableItemsChanged={onViewable}
          viewabilityConfig={VIEWABILITY}
          // Палец остановил поездку к странице хоста — дальше листает он.
          onScrollBeginDrag={() => {
            target.current = null
          }}
        />
      ) : null}
    </View>
  )
}

/** Страница в границах; страниц нет — 0. */
export function clampPage(index, count) {
  const page = Math.floor(Number(index)) || 0
  return Math.max(0, Math.min(page, count - 1))
}

/** Подпись страницы для скринридера: номер с единицы и сколько всего. */
export const photoLabel = (number, count) => `Photo ${number} of ${count}`

const VIEWABILITY = { itemVisiblePercentThreshold: 51 }

const styles = StyleSheet.create({
  pager: { overflow: 'hidden' },
})
