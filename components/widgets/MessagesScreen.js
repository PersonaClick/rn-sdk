import React, { useCallback, useEffect, useRef, useState } from 'react'
import { View, ScrollView, StyleSheet } from 'react-native'
import { awaitInstance } from '../../lib/facade/facade'
import { popupsV3Of } from '../../lib/popupsV3'
import { usePersonalizationTheme } from '../../theme/personalization-theme'
import { PERSONALIZATION_ICONS } from '../../constants/icons.constants'
import { PERSONALIZATION_SPACING } from '../../constants/spacing.constants'
import PageTitle from '../design-system/PageTitle'
import MessageGroup from '../design-system/MessageGroup'
import State from '../design-system/State'
import EmptyState from '../design-system/EmptyState'
import Button from '../design-system/Button'
import Loader from '../design-system/Loader'
import TintedIconButton from '../design-system/TintedIconButton'
import ToastPresenter from '../design-system/ToastPresenter'
import {
  MESSAGES_SCREEN_NAME,
  hasUnread,
  inboxAvatar,
  inboxUnread,
  loadInboxGroups,
  messagesTexts,
  readGroups,
} from './messagesSupport'

const NO_GROUPS = Object.freeze([])
const LOADING = Object.freeze({ status: 'loading', groups: NO_GROUPS })
const NO_INSETS = Object.freeze({ top: 0, bottom: 0, left: 0, right: 0 })

/**
 * MessagesScreen — центр уведомлений кабинета: заголовок и группы рассылок, которые магазин отправил
 * покупателю (не чат: поля ввода нет). Макет Figma PersonalAccount / Messages (651:8258); собран из
 * готового: PageTitle, MessageGroup, State, EmptyState (ошибка), Loader, ToastPresenter. Заголовок
 * прокручивается с содержимым, как у экрана заказов.
 *
 * Группы — только от хоста: история уведомлений API требует секрет магазина, кит его не хранит и не
 * шлёт. `loadGroups` — загрузчик хоста (промис массива `PersonalizationInboxGroup`), время — строка
 * хоста, порядок — хоста. Нажатие на карточку — `onGroupClick(group)`.
 *
 * Загрузка — как у экрана заказов: показ — монтирование и каждый переход `active` в `true`, на каждый —
 * заново; первая — Loader, её ошибка — текст и «Retry» и `onError`; перезагрузка загруженное не прячет,
 * её сбой — только `onError`; ответ прежней загрузки после новой отбрасывается. Без загрузчика — Loader;
 * загрузчик, заданный показанному экрану, который с загрузчиком ещё не грузил, грузит сразу.
 *
 * «Mark all as read» — кнопка справа в заголовке, только с `onReadAll` и непрочитанными. Пока промис
 * хоста не завершён, она неактивна. Успех — бейджи сразу гаснут и группы грузятся заново; ошибка — тост
 * и `onError`, бейджи остаются. Ответ после ухода с экрана отбрасывается: показ загрузит группы сам; если
 * покупатель к успеху уже вернулся — группы грузятся ещё раз.
 *
 * Попапы v3: на каждый показ — `screenOpened(screenName)` (`messages` по умолчанию, `null` — не
 * сообщать); инстанс SDK нужен только для этого. Безопасную зону экран не держит — его рамкой
 * занимается хост.
 *
 * @param {object} props см. PersonalizationMessagesScreenProps в ui.d.ts
 */
export default function MessagesScreen({
  sdk: sdkProp,
  shopId,
  screenName = MESSAGES_SCREEN_NAME,
  active = true,
  loadGroups: loader,
  onBack,
  onGroupClick,
  onReadAll,
  onError,
  unreadLabel,
  renderIcon,
  style,
  ...rest
}) {
  const { colors } = usePersonalizationTheme()
  const texts = messagesTexts(rest)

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
      console.log('[Messages] screenOpened failed', (error && error.message) || error)
    }
  }, [active, sdk, screenName])

  const loaderRef = useRef(loader)
  loaderRef.current = loader
  const onErrorRef = useRef(onError)
  onErrorRef.current = onError
  const reportError = useCallback((error) => {
    try {
      if (onErrorRef.current) onErrorRef.current(error)
    } catch (e) {
      // Колбэк хоста не ломает экран.
    }
  }, [])

  // Загрузка: 'loading' (первая) | 'content' | 'error'. Номер запуска отбрасывает ответы прежних.
  const [state, setState] = useState(LOADING)
  const run = useRef(0)
  const alive = useRef(true)
  useEffect(() => {
    alive.current = true
    return () => {
      alive.current = false
    }
  }, [])
  const loadedWithLoader = useRef(false)
  const load = useCallback(() => {
    const current = ++run.current
    const hostLoader = loaderRef.current
    loadedWithLoader.current = typeof hostLoader === 'function'
    if (typeof hostLoader !== 'function') {
      setState(LOADING)
      return
    }
    setState((previous) => (previous.status === 'content' ? previous : LOADING))
    loadInboxGroups(hostLoader).then(
      (groups) => {
        if (!alive.current || current !== run.current) return
        setState({ status: 'content', groups })
      },
      (error) => {
        if (!alive.current || current !== run.current) return
        console.log('[Messages] loadGroups failed', (error && error.message) || error)
        // Сбой перезагрузки загруженное не прячет.
        setState((previous) => (previous.status === 'content' ? previous : { status: 'error', groups: NO_GROUPS }))
        reportError(error)
      },
    )
  }, [reportError])

  // Показ: загрузка заново на каждый. Номер показа (`null` — экран не на виду) отбрасывает ответ
  // «прочитать все» после ухода.
  const visits = useRef(0)
  const visit = useRef(null)
  useEffect(() => {
    if (!active) return undefined
    visit.current = ++visits.current
    load()
    return () => {
      visit.current = null
    }
  }, [active, load])

  // Загрузчик задан уже показанному экрану, который с загрузчиком ещё не грузил: загрузка сразу.
  const hasLoader = typeof loader === 'function'
  useEffect(() => {
    if (active && hasLoader && !loadedWithLoader.current) load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hasLoader])

  // «Прочитать все»: ref — чтобы второе нажатие в том же кадре не прошло, состояние — чтобы выключить кнопку.
  const toast = useRef(null)
  const reading = useRef(false)
  const [busy, setBusy] = useState(false)
  const readAll = () => {
    if (reading.current) return
    reading.current = true
    setBusy(true)
    const current = visit.current
    const done = () => {
      reading.current = false
      if (!alive.current) return false
      setBusy(false)
      return current === visit.current
    }
    let request
    try {
      request = Promise.resolve(onReadAll())
    } catch (error) {
      request = Promise.reject(error)
    }
    request.then(
      () => {
        // Ушёл и вернулся до ответа: загрузка этого показа могла начаться раньше, чем всё прочитано.
        if (!done()) {
          if (alive.current && visit.current !== null) load()
          return
        }
        setState((previous) => ({ ...previous, groups: readGroups(previous.groups) }))
        load()
      },
      (error) => {
        if (!done()) return
        console.log('[Messages] onReadAll failed', (error && error.message) || error)
        if (toast.current) toast.current.show(texts.readAllErrorText)
        reportError(error)
      },
    )
  }

  const { status, groups } = state
  const actions =
    onReadAll && status === 'content' && hasUnread(groups) ? (
      <TintedIconButton
        icon={PERSONALIZATION_ICONS.messageLeftCheck}
        color={colors.textPrimary}
        label={texts.readAllLabel}
        disabled={busy}
        onPress={readAll}
        renderIcon={renderIcon}
      />
    ) : undefined

  let body
  if (status === 'loading') {
    body = (
      <View style={styles.center}>
        <Loader />
      </View>
    )
  } else if (status === 'error') {
    body = <MessagesError text={texts.errorText} retryText={texts.retryText} onRetry={load} renderIcon={renderIcon} />
  } else if (groups.length === 0) {
    body = <State icon={PERSONALIZATION_ICONS.messageCenter} message={texts.emptyText} renderIcon={renderIcon} style={styles.fill} />
  } else {
    body = (
      <View style={styles.body}>
        {groups.map((group) => (
          <MessageGroup
            key={group.id}
            title={typeof group.title === 'string' ? group.title : ''}
            details={typeof group.details === 'string' && group.details ? group.details : undefined}
            time={typeof group.time === 'string' && group.time ? group.time : undefined}
            unreadCount={inboxUnread(group)}
            avatar={inboxAvatar(group)}
            unreadLabel={unreadLabel}
            onPress={onGroupClick ? () => onGroupClick(group) : undefined}
          />
        ))}
      </View>
    )
  }

  return (
    <View style={[styles.screen, { backgroundColor: colors.backgroundGeneric }, style]}>
      <ScrollView contentContainerStyle={styles.content}>
        <PageTitle title={texts.title} onBack={onBack} actions={actions} renderIcon={renderIcon} style={styles.title} />
        {body}
      </ScrollView>
      <ToastPresenter ref={toast} insets={NO_INSETS} />
    </View>
  )
}

/** Ошибка первой загрузки экранов сообщений: как у экрана заказов — текст и «Retry» под ним. */
export function MessagesError({ text, retryText, onRetry, renderIcon }) {
  return (
    <View style={styles.error}>
      <EmptyState message={text} style={styles.errorMessage} />
      <MessagesRetry label={retryText} onPress={onRetry} renderIcon={renderIcon} />
    </View>
  )
}

/** «Retry» экранов сообщений: кнопка кита MD secondary по центру. */
export function MessagesRetry({ label, onPress, renderIcon }) {
  return (
    <Button
      label={label}
      size="md"
      view="secondary"
      iconStart={PERSONALIZATION_ICONS.arrowRotateCw}
      renderIcon={renderIcon}
      onPress={onPress}
      style={styles.retry}
    />
  )
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  // Загрузчик, ошибка и пустое состояние — на остаток высоты под заголовком.
  content: { flexGrow: 1 },
  title: { paddingHorizontal: PERSONALIZATION_SPACING.paddingX },
  // Поля 16, между карточками 8.
  body: { padding: PERSONALIZATION_SPACING.paddingX, gap: PERSONALIZATION_SPACING.md },
  fill: { flexGrow: 1 },
  center: { flexGrow: 1, alignItems: 'center', justifyContent: 'center' },
  error: { paddingBottom: 92, alignItems: 'center', gap: PERSONALIZATION_SPACING.xl },
  errorMessage: { paddingBottom: 0, alignSelf: 'stretch' },
  // Кнопка кита прижимается к началу колонки (alignSelf flex-start): «Retry» — по центру.
  retry: { alignSelf: 'center' },
})
