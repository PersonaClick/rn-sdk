import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { AppState, ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native'
import { awaitInstance, isAmbiguousDefault } from '../../lib/facade/facade'
import { popupDesignSignature, popupFrameLayout } from '../../lib/popupsV3/design'
import { popupsV3Of } from '../../lib/popupsV3'
import { showPopupsV3Toast } from '../../lib/popupsV3/presenter'
import PopupV3Frame from './PopupV3Frame'
import { useEntryRuntime } from './popupV3Hooks'

/**
 * Группа встроенных баннеров (DEV-4957): место на экране приложения по `code` группы из ЛК
 * (Витрина → Попапы → Группы баннеров). Баннеры — попапы v3 с макетом `inline` этой группы из ленты,
 * прошедшие частоту и лимиты на устройстве; таргетинг у каждого свой, поэтому разные посетители видят
 * в одной группе разные баннеры.
 *
 * - `priority` — один баннер с наибольшим `priority`, при равных — следующий по кругу на каждой
 *   отрисовке группы;
 * - `carousel` — все баннеры по убыванию `priority`, смена через `interval_seconds`, свайп, точки.
 *
 * Ширина — контейнера, высота — по дизайну (рамка по умолчанию: радиус 12, отступ 16). Пустая группа
 * ничего не рисует и места не занимает. Группа появляется, когда картинки баннеров загружены (не
 * дольше 3 с). `show` — когда баннер стал виден на экране (в карусели — каждый показанный), не чаще
 * раза за отрисовку группы (монтирование компонента); `click` и `close` — как у попапов, закрытый
 * баннер уходит из группы. Новая лента перестраивает группу.
 */

/** Как часто проверяется, виден ли баннер на экране, мс. */
const VISIBILITY_POLL = 1000

let measure = (view, callback) => view.measureInWindow(callback)
/** Тесты: свой замер места вида в окне (`null` — системный). */
export function setBannerMeasureForTests(fn) {
  measure = fn || ((view, callback) => view.measureInWindow(callback))
}

/** Инстанс SDK: свой, по `shopId` или единственный магазин. */
function useGroupSdk(sdkProp, shopId) {
  const [resolved, setResolved] = useState(null)
  useEffect(() => {
    if (sdkProp) return undefined
    if (isAmbiguousDefault(shopId ?? null)) {
      console.warn('PersonalizationBannerGroup: several shops are registered — pass shopId or sdk')
      return undefined
    }
    return awaitInstance(shopId ?? null, (instance) => setResolved(instance))
  }, [sdkProp, shopId])
  return sdkProp || resolved
}

/**
 * Виден ли вид на экране: хоть часть его в окне. Проверка на раскладке и раз в секунду, пока
 * `active` и пока не увидели (у RN нет события «вид появился в окне»); увидели — опрос кончается.
 */
function useOnScreen(ref, active, onVisible) {
  const window = useWindowDimensions()
  const done = useRef(false)
  const timer = useRef(null)
  const stop = useCallback(() => {
    if (timer.current === null) return
    clearInterval(timer.current)
    timer.current = null
  }, [])
  const check = useCallback(() => {
    const view = ref.current
    if (done.current || !active || !view || typeof view.measureInWindow !== 'function') return
    // В фоне баннер не виден.
    if (AppState.currentState === 'background' || AppState.currentState === 'inactive') return
    measure(view, (x, y, width, height) => {
      if (done.current || !(width > 0 && height > 0)) return
      if (y < window.height && y + height > 0 && x < window.width && x + width > 0) {
        done.current = true
        stop()
        onVisible()
      }
    })
  }, [ref, active, onVisible, stop, window.height, window.width])
  useEffect(() => {
    if (!active || done.current) return undefined
    timer.current = setInterval(check, VISIBILITY_POLL)
    check()
    return stop
  }, [active, check, stop])
  return check
}

/** Один баннер: рамка дизайна шириной контейнера. */
function Banner({ item, width, active }) {
  const window = useWindowDimensions()
  const ref = useRef(null)
  const { entry } = item
  const onVisible = useCallback(() => entry.onShown(), [entry])
  const check = useOnScreen(ref, active, onVisible)
  const runtime = useEntryRuntime(entry)
  const context = useMemo(
    () => ({ entry, runtime, texts: entry.texts, screenHeight: window.height, toast: (text) => showPopupsV3Toast(text) }),
    [entry, runtime, window.height],
  )
  const frame = popupFrameLayout(entry.model.frame, { layout: 'inline', screenWidth: width, screenHeight: window.height })
  return (
    <View ref={ref} style={{ width, alignItems: 'center' }} onLayout={check} collapsable={false}>
      <PopupV3Frame frame={frame} model={entry.model} context={context} />
    </View>
  )
}

/** Карусель: страницы шириной контейнера, автосмена, свайп, точки. */
function Carousel({ items, width, intervalSeconds }) {
  const scroll = useRef(null)
  const [index, setIndex] = useState(0)
  const [manual, setManual] = useState(0)
  const count = items.length
  const current = Math.min(index, count - 1)
  // Новая ширина (поворот, раскладка) — страница на месте: смещение прокрутки по новой ширине.
  const laidWidth = useRef(width)
  useEffect(() => {
    if (laidWidth.current === width) return
    laidWidth.current = width
    if (scroll.current && typeof scroll.current.scrollTo === 'function') scroll.current.scrollTo({ x: current * width, animated: false })
  }, [width, current])
  useEffect(() => {
    if (count < 2) return undefined
    const timer = setTimeout(() => {
      const next = (current + 1) % count
      setIndex(next)
      if (scroll.current && typeof scroll.current.scrollTo === 'function') scroll.current.scrollTo({ x: next * width, animated: true })
    }, intervalSeconds * 1000)
    return () => clearTimeout(timer)
  }, [current, count, width, intervalSeconds, manual])
  return (
    <View>
      <ScrollView
        ref={scroll}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        scrollEnabled={count > 1}
        onMomentumScrollEnd={(event) => {
          const page = Math.round(event.nativeEvent.contentOffset.x / Math.max(1, width))
          setIndex(Math.max(0, Math.min(count - 1, page)))
          setManual((value) => value + 1)
        }}
      >
        {items.map((item, position) => (
          <Banner key={item.popup.key} item={item} width={width} active={position === current} />
        ))}
      </ScrollView>
      {count > 1 ? (
        <View style={styles.dots} accessibilityRole="adjustable">
          {items.map((item, position) => (
            <View key={item.popup.key} style={[styles.dot, position === current ? styles.dotActive : null]} />
          ))}
        </View>
      ) : null}
    </View>
  )
}

/**
 * @param {{ code: string, sdk?: object, shopId?: string, style?: any }} props
 */
export default function PopupV3BannerGroup({ code, sdk: sdkProp, shopId, style }) {
  const sdk = useGroupSdk(sdkProp, shopId)
  const engine = useMemo(() => {
    if (!sdk) return null
    popupsV3Of(sdk)
    return sdk._popupsV3 || null
  }, [sdk])
  const [version, setVersion] = useState(0)
  useEffect(() => (engine ? engine.subscribeBanners(() => setVersion((value) => value + 1)) : undefined), [engine])

  // Отрисовка группы — это монтирование: показанные и закрытые баннеры помнятся до размонтирования.
  const entries = useRef(new Map())
  const hidden = useRef(new Set())
  const chosenKey = useRef(null)
  const [group, setGroup] = useState(null)
  const [hiddenVersion, setHiddenVersion] = useState(0)
  const hide = useCallback((key) => {
    hidden.current.add(key)
    setHiddenVersion((value) => value + 1)
  }, [])

  useEffect(() => {
    if (!engine) return undefined
    let alive = true
    const keep = new Set(Array.from(entries.current.keys()).filter((key) => entries.current.get(key).shownHere))
    const { rotation, intervalSeconds, banners } = engine.bannerGroup(code, { keep })
    const candidates = banners.filter((popup) => !hidden.current.has(popup.key))
    let chosen = candidates
    if (rotation === 'priority') {
      // Новая лента не меняет баннер этой отрисовки, пока он среди лучших по `priority`.
      const kept = candidates.find((popup) => popup.key === chosenKey.current && candidates.length && popup.priority === candidates[0].priority)
      chosen = [kept || engine.priorityBanner(code, candidates)].filter(Boolean)
    }
    Promise.all(
      chosen.map((popup) => {
        const known = entries.current.get(popup.key)
        // Тот же баннер в новой ленте (тот же ключ и то, что показывается, — дизайн и промокоды) остаётся
        // этой записью: колесо не теряет приз и промокод, «Сначала форма» помнит отправленную форму.
        if (known && (known.popup === popup || popupDesignSignature(known.popup) === popupDesignSignature(popup))) return Promise.resolve(known)
        return Promise.resolve(engine.prepareBanner(popup))
          .catch(() => null)
          .then((prepared) => {
            if (!prepared) return null
            const record = { popup, shownHere: false, entry: null }
            const entry = engine.bannerEntry(popup, prepared.model, prepared.runtime, () => hide(popup.key))
            const shown = entry.onShown
            entry.onShown = () => {
              record.shownHere = true
              shown()
            }
            // Тот же баннер из новой ленты — показ этой отрисовки уже учтён.
            if (known && known.shownHere) {
              record.shownHere = true
              entry.onShown = () => {}
            }
            record.entry = entry
            return record
          })
      }),
    ).then((records) => {
      if (!alive) return
      const items = records.filter(Boolean)
      items.forEach((record) => entries.current.set(record.popup.key, record))
      chosenKey.current = items.length ? items[0].popup.key : null
      setGroup({ rotation, intervalSeconds, items })
    })
    return () => {
      alive = false
    }
  }, [engine, code, version, hide])

  const [width, setWidth] = useState(0)
  const items = group ? group.items.filter((item) => !hidden.current.has(item.popup.key)) : []
  // `hiddenVersion` перерисовывает группу после закрытия баннера.
  void hiddenVersion
  if (!items.length) return null
  return (
    <View style={style} onLayout={(event) => setWidth(event.nativeEvent.layout.width)}>
      {width > 0 ? (
        group.rotation === 'carousel' ? (
          <Carousel items={items} width={width} intervalSeconds={group.intervalSeconds} />
        ) : (
          // Свой вид на каждый баннер: другой баннер на этом месте показывается заново (`show`,
          // частота) и не получает ни видимости, ни формы прежнего.
          <Banner key={items[0].popup.key} item={items[0]} width={width} active />
        )
      ) : null}
    </View>
  )
}

const styles = StyleSheet.create({
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 6, paddingTop: 8 },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: 'rgba(0,0,0,0.2)' },
  dotActive: { backgroundColor: 'rgba(0,0,0,0.6)' },
})
