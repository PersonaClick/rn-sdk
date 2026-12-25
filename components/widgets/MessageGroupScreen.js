import React, { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { View, Text, FlatList, StyleSheet } from 'react-native'
import { awaitInstance } from '../../lib/facade/facade'
import { popupsV3Of } from '../../lib/popupsV3'
import { usePersonalizationTheme } from '../../theme/personalization-theme'
import { PERSONALIZATION_SPACING } from '../../constants/spacing.constants'
import PageTitle from '../design-system/PageTitle'
import Message from '../design-system/Message'
import MessageDate from '../design-system/MessageDate'
import Loader from '../design-system/Loader'
import { MessagesError, MessagesRetry } from './MessagesScreen'
import {
  MAX_REPEATED_PAGES,
  MESSAGE_GROUP_SCREEN_NAME,
  appendMessages,
  inboxAvatar,
  inboxRows,
  isClickable,
  loadInboxPage,
  mergeFirstPage,
  messageGroupTexts,
  takeUnread,
} from './messagesSupport'

const NO_MESSAGES = Object.freeze([])
const LOADING = Object.freeze({ status: 'loading', messages: NO_MESSAGES, page: 0, hasMore: false, pageError: false, list: 0 })

/**
 * MessageGroupScreen — лента рассылок одной группы (не чат: поля ввода нет). Макет Figma
 * PersonalAccount / Messages (688:7901); собран из готового: PageTitle (вид Details: аватар, название,
 * описание одной строкой), MessageDate, Message, Loader, Button. Заголовок закреплён: лента
 * открывается с конца, иначе «назад» не видно.
 *
 * Лента по датам: старые сверху, новые снизу, открывается у самого нового. Подряд идущие сообщения с
 * одинаковой строкой `date` — одна секция. Сообщений мало — лента начинается сверху.
 *
 * Сообщения — только от хоста: `loadMessages(page)` — промис `{ messages, hasMore }`, страница 1 — самые
 * новые, в странице новые первыми. Прокрутка к верху грузит следующую, пока `hasMore`; всё влезло в
 * экран — следующая грузится сама. Пустая страница — конец; повторы по `id` убираются. Ошибка следующей
 * страницы — «Retry» над лентой и `onError`, сама она не повторяется.
 *
 * Показ — монтирование и каждый переход `active` в `true`. Первая загрузка — Loader, её ошибка — текст и
 * «Retry». Повторный показ грузит страницу 1 и сливает её с лентой: на своём отрезке она — правда (новые
 * встают на свои места, известные обновляются, пропавшие убираются), старые страницы остаются. Пропало хоть
 * одно — страницы хоста сдвинулись к новым, и последняя загруженная запрашивается ещё раз. Ни одного
 * общего `id` или у известного сообщения другая `date` (прошла полночь) — лента заменяется и страницы
 * начинаются заново. Лента при этом не прячется, ошибка — только `onError`. Кто был у самого низа,
 * остаётся у низа; иначе видимое сообщение стоит на месте (удалено — ближайшее оставшееся из видимых), а
 * если их больше нет — лента у низа.
 *
 * `date` — готовая строка хоста: прошла полночь при открытой ленте — подписи уже загруженных и старых
 * страниц расходятся, экран этого не различает; исправляет следующий показ.
 *
 * Список — перевёрнутый FlatList: начало прокрутки внизу, поэтому старые страницы встают сверху, не
 * сдвигая прочитанное; от сдвига новыми снизу держит `maintainVisibleContentPosition` (включён всегда:
 * iOS помнит строку с прошлого включения и при новом прыгнула бы). Высота списка — по содержимому, не
 * больше места под заголовком: короткая лента стоит сверху.
 *
 * `onRead(messages)` — показанные непрочитанные, каждый `id` один раз за жизнь экрана, после отрисовки.
 * `onMessageClick(message)` делает пузырь кнопкой, кроме сообщений с `clickable: false`.
 *
 * Другой `group.id` или другой инстанс SDK — лента заново, поздние ответы прежней отбрасываются.
 *
 * Попапы v3: на каждый показ — `screenOpened(screenName)` (`message_group` по умолчанию, `null` — не
 * сообщать). Безопасную зону экран не держит — его рамкой занимается хост.
 *
 * @param {object} props см. PersonalizationMessageGroupScreenProps в ui.d.ts
 */
export default function MessageGroupScreen({
  sdk: sdkProp,
  shopId,
  screenName = MESSAGE_GROUP_SCREEN_NAME,
  active = true,
  group,
  loadMessages,
  onBack,
  onRead,
  onMessageClick,
  onError,
  renderIcon,
  style,
  ...rest
}) {
  const { colors } = usePersonalizationTheme()
  const texts = messageGroupTexts(rest)

  // Инстанс нужен только для кода экрана: без кода его не ищем.
  const reports = typeof screenName === 'string' && screenName.length > 0
  const [resolvedSdk, setResolvedSdk] = useState(sdkProp ?? null)
  useEffect(() => {
    if (sdkProp) {
      setResolvedSdk(sdkProp)
      return undefined
    }
    if (!reports) return undefined
    return awaitInstance(shopId ?? null, (instance) => setResolvedSdk(instance))
  }, [sdkProp, shopId, reports])
  const sdk = sdkProp ?? resolvedSdk

  // Попапы v3: экран показан.
  useEffect(() => {
    if (!active || !sdk || !reports) return
    try {
      popupsV3Of(sdk).screenOpened(screenName)
    } catch (error) {
      console.log('[MessageGroup] screenOpened failed', (error && error.message) || error)
    }
  }, [active, sdk, screenName])

  // Другой инстанс (не первый найденный) — другая лента, как и другая группа.
  const instance = useRef({ sdk: null, number: 0 })
  if (sdk && instance.current.sdk !== sdk) {
    instance.current = { sdk, number: instance.current.number + (instance.current.sdk ? 1 : 0) }
  }

  const shown = group && typeof group === 'object' ? group : {}
  return (
    <View style={[styles.screen, { backgroundColor: colors.backgroundGeneric }, style]}>
      <PageTitle
        title={typeof shown.title === 'string' ? shown.title : ''}
        description={typeof shown.details === 'string' && shown.details ? shown.details : undefined}
        avatar={inboxAvatar(shown)}
        onBack={onBack}
        renderIcon={renderIcon}
        style={styles.title}
      />
      <Feed
        key={`${instance.current.number}:${shown.id}`}
        active={active}
        loadMessages={loadMessages}
        texts={texts}
        onRead={onRead}
        onMessageClick={onMessageClick}
        onError={onError}
        renderIcon={renderIcon}
      />
    </View>
  )
}

/** Лента одной группы: своё состояние, поэтому другая группа — новый Feed. */
function Feed({ active, loadMessages: loader, texts, onRead, onMessageClick, onError, renderIcon }) {
  const loaderRef = useRef(loader)
  loaderRef.current = loader
  const onErrorRef = useRef(onError)
  onErrorRef.current = onError
  const onReadRef = useRef(onRead)
  onReadRef.current = onRead
  const onMessageClickRef = useRef(onMessageClick)
  onMessageClickRef.current = onMessageClick

  // Состояние — и в ref: ответы решают, что делать, по последнему, а не по отрисованному.
  const [state, setState] = useState(LOADING)
  const latest = useRef(LOADING)
  const commit = useCallback((next) => {
    latest.current = next
    setState(next)
  }, [])

  const alive = useRef(true)
  useEffect(() => {
    alive.current = true
    return () => {
      alive.current = false
    }
  }, [])

  const fail = useCallback((what, error) => {
    console.log(`[MessageGroup] ${what} failed`, (error && error.message) || error)
    try {
      if (onErrorRef.current) onErrorRef.current(error)
    } catch (e) {
      // Колбэк хоста не ломает экран.
    }
  }, [])

  // Видимые сообщения снизу вверх: нижнее список и держит на месте.
  const visible = useRef(NO_MESSAGES)
  const onViewable = useCallback(({ viewableItems }) => {
    if (viewableItems.length > 0) visible.current = viewableItems.map(({ item }) => item.key)
  }, [])

  // Страница 1: первая загрузка и повторный показ. Номер запуска отбрасывает ответы прежних.
  const run = useRef(0)
  const loadedWithLoader = useRef(false)
  // Следующая страница в пути — свой объект у каждой, ответ чужой отбрасывается; `null` — такой нет.
  const pending = useRef(null)
  const loadOlderRef = useRef(null)
  const load = useCallback(() => {
    const current = ++run.current
    const hostLoader = loaderRef.current
    loadedWithLoader.current = typeof hostLoader === 'function'
    // Без загрузчика сообщений экран не знает: Loader, а не «сообщений нет».
    if (typeof hostLoader !== 'function') {
      if (latest.current.status !== 'content') commit(LOADING)
      return
    }
    if (latest.current.status !== 'content') commit(LOADING)
    loadInboxPage(hostLoader, 1).then(
      ({ messages, hasMore }) => {
        let shifted = false
        const apply = () => {
          if (!alive.current || current !== run.current) return
          const previous = latest.current
          const merged = previous.status === 'content' ? mergeFirstPage(previous.messages, messages) : null
          const next = merged ?? messages
          const ids = new Set(next.map((message) => message.id))
          const seen = visible.current.length > 0 ? visible.current : previous.messages.slice(0, 1).map((message) => message.id)
          const left = seen.filter((id) => ids.has(id))
          shifted = shifted || previous.messages.some((message) => !ids.has(message.id))
          // Нижнее видимое удалено, а другие есть: сначала уходят удалённые, и нижним становится ближайшее
          // оставшееся, потом — остальное. За один раз список держал бы строку, которой нет.
          if (left.length > 0 && left[0] !== seen[0]) {
            visible.current = left
            commit({ ...previous, messages: previous.messages.filter((message) => ids.has(message.id)) })
            afterFrames(apply)
            return
          }
          // Из видимых есть хоть что-то — список тот же и держит его на месте, иначе — новый, у низа.
          const list = left.length > 0 ? previous.list : previous.list + 1
          if (left.length === 0) visible.current = NO_MESSAGES
          if (merged) {
            // Удалённое сдвинуло страницы хоста: следующая началась бы с пропуском на стыке, поэтому
            // последняя — ещё раз. Та, что в пути, — тоже со сдвигом: вместо неё новый запрос.
            const page = shifted && previous.page > 1 ? previous.page - 1 : previous.page
            const again = shifted && pending.current !== null
            if (again) pending.current = null
            commit({ ...previous, messages: merged, page, list })
            if (again) loadOlderRef.current()
            return
          }
          // Первая загрузка или лента заменена: страницы — заново, следующая в пути — чужая.
          pending.current = null
          commit({ status: 'content', messages, page: 1, hasMore, pageError: false, list })
        }
        apply()
      },
      (error) => {
        if (!alive.current || current !== run.current) return
        if (latest.current.status !== 'content') commit({ ...LOADING, status: 'error' })
        fail('loadMessages', error)
      },
    )
  }, [commit, fail])

  // Следующая страница — старее: одна в пути, после ошибки — только по «Retry».
  const loadOlder = useCallback(() => {
    const { status, hasMore, pageError } = latest.current
    if (status !== 'content' || !hasMore || pageError || pending.current || typeof loaderRef.current !== 'function') return
    const request = {}
    pending.current = request
    const next = (repeated) => {
      loadInboxPage(loaderRef.current, latest.current.page + 1).then(
        (answer) => {
          const previous = latest.current
          if (!alive.current || pending.current !== request) return
          const messages = appendMessages(previous.messages, answer.messages)
          const same = messages === previous.messages ? repeated + 1 : 0
          const more = answer.hasMore && same < MAX_REPEATED_PAGES
          commit({ ...previous, messages, page: previous.page + 1, hasMore: more })
          // Одни повторы высоту списка не меняют, и список сам дальше не попросит.
          if (more && same > 0) next(same)
          else pending.current = null
        },
        (error) => {
          if (!alive.current || pending.current !== request) return
          pending.current = null
          commit({ ...latest.current, pageError: true })
          fail('loadMessages', error)
        },
      )
    }
    next(0)
  }, [commit, fail])
  loadOlderRef.current = loadOlder
  const retryOlder = useCallback(() => {
    commit({ ...latest.current, pageError: false })
    loadOlder()
  }, [commit, loadOlder])

  // Показ: страница 1 на каждый.
  useEffect(() => {
    if (active) load()
  }, [active, load])

  // Загрузчик задан уже показанному экрану, который с загрузчиком ещё не грузил: загрузка сразу.
  const hasLoader = typeof loader === 'function'
  useEffect(() => {
    if (active && hasLoader && !loadedWithLoader.current) load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hasLoader])

  // Показанные непрочитанные — хосту после отрисовки, каждый id один раз.
  const reported = useRef(null)
  if (!reported.current) reported.current = new Set()
  const hearsRead = typeof onRead === 'function'
  useEffect(() => {
    if (!active || !hearsRead) return
    const unread = takeUnread(state.messages, reported.current)
    if (unread.length === 0) return
    try {
      onReadRef.current(unread)
    } catch (error) {
      console.log('[MessageGroup] onRead failed', (error && error.message) || error)
    }
  }, [active, hearsRead, state.messages])

  const rows = useMemo(() => inboxRows(state.messages), [state.messages])
  const clickable = typeof onMessageClick === 'function'
  const press = useCallback((message) => {
    if (onMessageClickRef.current) onMessageClickRef.current(message)
  }, [])
  const renderItem = useCallback(
    ({ item }) => <Row message={item.message} date={item.date} onPress={clickable && isClickable(item.message) ? press : undefined} />,
    [clickable, press],
  )

  if (state.status === 'loading') {
    return (
      <View style={styles.center}>
        <Loader />
      </View>
    )
  }
  if (state.status === 'error') {
    return <MessagesError text={texts.errorText} retryText={texts.retryText} onRetry={load} renderIcon={renderIcon} />
  }
  if (rows.length === 0) return <EmptyFeed text={texts.emptyText} />

  // Над лентой, пока есть старые: загрузчик или «Retry». Перевёрнутому списку это — конец.
  let older = null
  if (state.pageError) {
    older = (
      <View style={styles.older}>
        <MessagesRetry label={texts.retryText} onPress={retryOlder} renderIcon={renderIcon} />
      </View>
    )
  } else if (state.hasMore) {
    older = (
      <View style={styles.older}>
        <Loader />
      </View>
    )
  }

  return (
    <FlatList
      key={state.list}
      inverted
      data={rows}
      keyExtractor={rowKey}
      renderItem={renderItem}
      initialNumToRender={INITIAL_ROWS}
      onEndReached={loadOlder}
      onEndReachedThreshold={0.5}
      onViewableItemsChanged={onViewable}
      viewabilityConfig={ANY_VISIBLE}
      maintainVisibleContentPosition={KEEP_VISIBLE}
      ListFooterComponent={older}
      style={styles.list}
      contentContainerStyle={styles.feed}
    />
  )
}

/** Одним элементом: детей ячейки перевёрнутый список раскладывает снизу вверх, и дата встала бы под сообщением. */
const Row = memo(function Row({ message, date, onPress }) {
  return (
    <View>
      {date ? <MessageDate date={date} style={styles.date} /> : null}
      <Message
        text={typeof message.text === 'string' ? message.text : ''}
        title={typeof message.title === 'string' && message.title ? message.title : undefined}
        time={typeof message.time === 'string' && message.time ? message.time : undefined}
        onPress={onPress ? () => onPress(message) : undefined}
        style={styles.message}
      />
    </View>
  )
})

/** Пусто: короткий текст по центру, как у пустой вкладки заказов. */
function EmptyFeed({ text }) {
  const theme = usePersonalizationTheme()
  return (
    <View style={styles.center}>
      <Text style={[theme.typography.lgDefault, styles.emptyText, { color: theme.colors.textHint }]}>{text}</Text>
    </View>
  )
}

const rowKey = (row) => row.key

/** Когда отрисованное уже на экране: второй кадр — первый может уйти на саму отрисовку. */
const afterFrames = (run) => requestAnimationFrame(() => requestAnimationFrame(run))

/** Строк в первом кадре: больше экрана, чтобы лента не дорисовывалась на глазах. */
const INITIAL_ROWS = 20
/** Видимое стоит на месте; кто был не дальше 16 от низа — «у самого низа», его список прокрутит к новым. */
const KEEP_VISIBLE = Object.freeze({ minIndexForVisible: 0, autoscrollToTopThreshold: 16 })
/** Видимой строка считается с первой точки, как и у самого списка. */
const ANY_VISIBLE = Object.freeze({ viewAreaCoveragePercentThreshold: 0 })
/** Пузырь оставляет слева место под хвостик: в макете хвостик заходит в поле экрана. */
const TAIL = 8

const styles = StyleSheet.create({
  screen: { flex: 1 },
  title: { paddingHorizontal: PERSONALIZATION_SPACING.paddingX },
  // Высота по содержимому, но не больше остатка экрана: короткая лента стоит сверху.
  list: { flexGrow: 0, flexShrink: 1 },
  // Список перевёрнут: его начало — низ экрана.
  feed: { paddingTop: PERSONALIZATION_SPACING.paddingX },
  // Над датой 16 (и до прежней секции, и до заголовка), над сообщением 8.
  date: { marginTop: PERSONALIZATION_SPACING.gapY, marginHorizontal: PERSONALIZATION_SPACING.paddingX },
  message: {
    marginTop: PERSONALIZATION_SPACING.md,
    marginStart: PERSONALIZATION_SPACING.paddingX - TAIL,
    marginEnd: PERSONALIZATION_SPACING.paddingX + TAIL,
  },
  older: { paddingTop: PERSONALIZATION_SPACING.gapY, alignItems: 'center' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: PERSONALIZATION_SPACING.paddingX },
  emptyText: { textAlign: 'center' },
})
