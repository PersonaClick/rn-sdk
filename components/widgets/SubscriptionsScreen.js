import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { View, Text, Pressable, ScrollView, Linking, StyleSheet } from 'react-native'
import { awaitInstance } from '../../lib/facade/facade'
import { popupsV3Of } from '../../lib/popupsV3'
import { usePersonalizationTheme } from '../../theme/personalization-theme'
import { PERSONALIZATION_ICONS } from '../../constants/icons.constants'
import { PERSONALIZATION_SPACING } from '../../constants/spacing.constants'
import PageTitle from '../design-system/PageTitle'
import Toggle from '../design-system/Toggle'
import Link from '../design-system/Link'
import Button from '../design-system/Button'
import AlertBar from '../design-system/AlertBar'
import ToastPresenter from '../design-system/ToastPresenter'
import EmptyState from '../design-system/EmptyState'
import Loader from '../design-system/Loader'
import {
  SUBSCRIPTIONS_SCREEN_NAME,
  SUBSCRIPTION_ROWS,
  SUBSCRIPTION_SECTIONS,
  anyServiceOn,
  currentDeviceId,
  customChanges,
  customSavedFor,
  customSubscriptionRows,
  customValues,
  loadSubscriptions,
  needsCheck,
  rowChecked,
  saveSubscriptions,
  setRow,
  subscriptionsRequest,
  subscriptionsTexts,
  unsubscribeAll,
  warnsLastService,
} from './subscriptionsSupport'

const NO_FLAGS = Object.freeze({})
const NO_LINKS = Object.freeze([])
/** Рамку экрана держит хост: у тоста нулевая безопасная зона. */
const NO_INSETS = Object.freeze({ top: 0, bottom: 0, left: 0, right: 0 })
/** «Saved» и ошибка сохранения — сверху: внизу Save и предупреждение. */
const TOAST_POSITION = 'top'

/**
 * SubscriptionsScreen — подписки покупателя: какие сообщения получать. Макет Figma PersonalAccount /
 * Subscriptions (651:8257) и Subscriptions / Alert (730:17598); собран из готового: PageTitle,
 * Toggle, Link, Button, AlertBar (Modal/Template/Subscription alert), ToastPresenter, EmptyState,
 * Loader. Заголовок прокручивается с содержимым, как у остальных экранов кита.
 *
 * Только API подписок по did, без секрета и без входа: загрузка — `subscriptions.check()`, «Save
 * changes» — `subscriptions.manage(request)`. Строки и флаги:
 * Service — Email (`emailTransactional`), SMS (`smsTransactional`), Push (`mobilePushTransactional`);
 * Promo — Receive mailings (`email|sms|mobilePush` + `Bulk`), Messengers (`telegram|whatsapp|max` +
 * `Bulk`); Other — Triggered messages (`*Chain` тех же шести каналов). Составная строка включена, если
 * включён хоть один её флаг; нажатие ставит всем её флагам новое значение. «Unsubscribe from all
 * mailings» — действие, не переключатель: выключает все `*Bulk` и `*Chain` всех каналов (и web push, и
 * wallet, которых на экране нет) и строки хоста в Promo и Other; сервисные не трогает.
 *
 * Переключатели меняют только то, что на экране. «Save changes» активна, только когда есть отличия от
 * загруженного; запрос — только с флагами, которые отличаются (не тронутая строка в него не попадает),
 * вместе с ним — `onSaveCustom(changes)` для строк хоста. Пока идёт сохранение, кнопка выключена и
 * крутит загрузчик, второе нажатие ничего не шлёт. Успех — отправленное считается загруженным, тост
 * «Saved»; ошибка — изменения остаются, `onError` и тост ошибки. Тосты — сверху: внизу Save и
 * предупреждение. Ушёл с экрана насовсем (размонтирован), не сохранив, — изменения теряются; экран
 * поверх и возврат их не трогают.
 *
 * Выключил пользователь последний включённый сервисный канал (Email, SMS, Push и сервисные строки
 * хоста) — снизу предупреждение AlertBar с крестиком. Только предупреждение: ничего не блокирует и не
 * откатывает; уходит по крестику или когда сервисный канал снова включён.
 *
 * `check()` отдаёт `false` и для «нет контакта», и для «отписан» — экран их не различает. Email и SMS
 * работают, только если приложение заранее записало контакт в профиль (`profile.set`). Устройство,
 * которого сервер ещё не знает (новый покупатель: `check()` — HTTP 400 `Client not found`, в RN —
 * `SdkError` `http` 400), — не ошибка: все переключатели выключены, Save работает как обычно.
 *
 * Показ — монтирование и каждый переход `active` в `true`: на каждый —
 * `PersonalizationPopups.of(sdk).screenOpened(screenName)` (`subscriptions` по умолчанию, `null` — не
 * сообщать). `check()` (загрузчик) — только на первом показе, на показе после неудачной загрузки и на
 * показе для другого покупателя: экран помнит did (`sdk.deviceId`), для которого загружено, и если did
 * сейчас другой или его нет (`deleteUserCredentials`), загружает заново, а несохранённые изменения
 * сбрасывает. Загруженное и несохранённые изменения того же покупателя переживают уход под другой
 * экран и возврат. Ошибка загрузки — текст и «Retry», как у экранов выдачи кита, и `onError`;
 * «Retry» — новый `check()`.
 *
 * Ссылки (`links`) — строки с иконкой внешней ссылки: нажатие — `onLinkClick(url)`, без него
 * `Linking.openURL(url)`. `contacts` — блок «Contacts:», нажатие — `onContactClick`. Безопасную зону
 * экран не держит — его рамкой занимается хост, как у остальных экранов кита.
 *
 * Инстанс SDK: `sdk` явно, иначе `shopId` (или единственный зарегистрированный) через
 * `awaitInstance` фасада.
 *
 * @param {object} props см. PersonalizationSubscriptionsScreenProps в ui.d.ts
 */
export default function SubscriptionsScreen({
  sdk: sdkProp,
  shopId,
  screenName = SUBSCRIPTIONS_SCREEN_NAME,
  active = true,
  links = NO_LINKS,
  contacts = null,
  customRows,
  onBack,
  onError,
  onLinkClick,
  onContactClick,
  onSaveCustom,
  renderIcon,
  style,
  ...rest
}) {
  const theme = usePersonalizationTheme()
  const { colors } = theme
  const texts = subscriptionsTexts(rest)

  const [resolvedSdk, setResolvedSdk] = useState(sdkProp ?? null)
  useEffect(() => {
    if (sdkProp) {
      setResolvedSdk(sdkProp)
      return undefined
    }
    return awaitInstance(shopId ?? null, (instance) => setResolvedSdk(instance))
  }, [sdkProp, shopId])
  const sdk = sdkProp ?? resolvedSdk

  const onErrorRef = useRef(onError)
  onErrorRef.current = onError
  const reportError = useCallback((error) => {
    try {
      if (onErrorRef.current) onErrorRef.current(error)
    } catch (e) {
      // Колбэк хоста не ломает экран.
    }
  }, [])

  // Попапы v3: экран показан.
  useEffect(() => {
    if (!active || !sdk || typeof screenName !== 'string' || !screenName) return
    try {
      popupsV3Of(sdk).screenOpened(screenName)
    } catch (error) {
      console.log('[Subscriptions] screenOpened failed', (error && error.message) || error)
    }
  }, [active, sdk, screenName])

  // Загрузка: 'loading' | 'content' | 'error'. Номер запуска отбрасывает ответы прежних загрузок.
  const [status, setStatus] = useState('loading')
  const [loaded, setLoaded] = useState(NO_FLAGS)
  const [local, setLocal] = useState(NO_FLAGS)
  const [customSaved, setCustomSaved] = useState(NO_FLAGS)
  const [customLocal, setCustomLocal] = useState(NO_FLAGS)
  const [alert, setAlert] = useState(false)
  const [saving, setSaving] = useState(false)
  const savingRef = useRef(false)
  const run = useRef(0)
  const alive = useRef(true)
  useEffect(() => {
    alive.current = true
    return () => {
      alive.current = false
    }
  }, [])

  // Инстанс и did, для которых check() идёт или уже удался (`{ sdk, did }`): новый показ для того же
  // покупателя его не повторяет.
  const loading = useRef(null)
  const loadedFor = useRef(null)
  const load = useCallback(() => {
    if (!sdk) return
    const current = ++run.current
    const did = currentDeviceId(sdk)
    loading.current = { sdk, did }
    loadedFor.current = null
    setStatus('loading')
    loadSubscriptions(sdk).then(
      (flags) => {
        if (!alive.current || current !== run.current) return
        loading.current = null
        // Начатый без did check() ждал следующего: загружено для того, что есть сейчас.
        loadedFor.current = { sdk, did: did ?? currentDeviceId(sdk) }
        // Загружено заново: несохранённое (и сохранённое в строках хоста) — прежнего покупателя.
        setLoaded(flags)
        setLocal(flags)
        setCustomLocal(NO_FLAGS)
        setCustomSaved(NO_FLAGS)
        setAlert(false)
        setStatus('content')
      },
      (error) => {
        if (!alive.current || current !== run.current) return
        loading.current = null
        console.log('[Subscriptions] check failed', (error && error.message) || error)
        setStatus('error')
        reportError(error)
      },
    )
  }, [sdk, reportError])

  // Показ: check() — только пока подписки этого покупателя не загружены (первый показ, показ после
  // неудачной загрузки, другой инстанс, другой did или его нет — `deleteUserCredentials`). Загруженное
  // и несохранённые изменения того же покупателя переживают уход под другой экран и возврат.
  useEffect(() => {
    if (!active || !sdk) return
    if (!needsCheck({ sdk, did: currentDeviceId(sdk), loading: loading.current, loaded: loadedFor.current })) return
    load()
  }, [active, sdk, load])

  const rows = useMemo(() => customSubscriptionRows(customRows), [customRows])
  // Новое значение строки от хоста заменяет сохранённое на экране насовсем: и когда оно пришло после
  // сохранения, и когда хост сменил его раньше, чем сохранение закончилось.
  useEffect(() => {
    const next = customSavedFor(rows, customSaved)
    if (next !== customSaved) setCustomSaved(next)
  }, [rows, customSaved])
  const customBaseline = customValues(rows, customSaved)
  const customCurrent = { ...customBaseline }
  for (const row of rows) if (row.id in customLocal) customCurrent[row.id] = customLocal[row.id]

  const request = subscriptionsRequest(loaded, local)
  const changes = customChanges(rows, customBaseline, customCurrent)
  const dirty = !!request || !!changes

  // Нажатие пользователя на строку секции `section`: что включено после него — и предупреждение.
  const afterToggle = (section, checked, before, after) => {
    if (warnsLastService({ section, checked, before, after })) setAlert(true)
    else if (after) setAlert(false)
  }
  const toggleRow = (row, checked) => {
    const next = setRow(local, row, checked)
    afterToggle(row.section, checked, anyServiceOn(local, rows, customCurrent), anyServiceOn(next, rows, customCurrent))
    setLocal(next)
  }
  const toggleCustom = (row, checked) => {
    const next = { ...customCurrent, [row.id]: checked }
    afterToggle(row.section, checked, anyServiceOn(local, rows, customCurrent), anyServiceOn(local, rows, next))
    setCustomLocal({ ...customLocal, [row.id]: checked })
  }
  const unsubscribe = () => {
    setLocal(unsubscribeAll(local))
    const next = { ...customLocal }
    for (const row of rows) if (row.section !== 'service') next[row.id] = false
    setCustomLocal(next)
  }

  const toast = useRef(null)
  const save = () => {
    if (savingRef.current || !sdk || !dirty) return
    savingRef.current = true
    setSaving(true)
    const current = run.current
    const given = {}
    for (const row of rows) given[row.id] = !!row.value
    saveSubscriptions({ sdk, request, changes, onSaveCustom }).then((result) => {
      savingRef.current = false
      if (!alive.current) return
      setSaving(false)
      // Подписки загрузились заново, пока шло сохранение: состояние уже новое, его не трогать.
      if (current !== run.current) return
      if (request && result.flags) setLoaded((previous) => ({ ...previous, ...request }))
      if (changes && result.custom) {
        setCustomSaved((previous) => {
          const next = { ...previous }
          for (const id of Object.keys(changes)) next[id] = { given: given[id], value: changes[id] }
          return next
        })
        setCustomLocal((previous) => {
          const next = { ...previous }
          for (const id of Object.keys(changes)) if (next[id] === changes[id]) delete next[id]
          return next
        })
      }
      if (result.error) {
        console.log('[Subscriptions] save failed', (result.error && result.error.message) || result.error)
        reportError(result.error)
        if (toast.current) toast.current.show(texts.saveErrorText, TOAST_POSITION)
      } else if (toast.current) {
        toast.current.show(texts.savedText, TOAST_POSITION)
      }
    })
  }

  const openLink = (url) => {
    if (onLinkClick) {
      onLinkClick(url)
      return
    }
    Promise.resolve()
      .then(() => Linking.openURL(url))
      .catch((error) => console.log('[Subscriptions] cannot open', url, (error && error.message) || error))
  }

  // Высота предупреждения: под него уходит низ прокрутки.
  const [alertHeight, setAlertHeight] = useState(0)
  const alertShown = alert && status === 'content'
  const bottom = alertShown ? alertHeight : 0

  let body
  if (status === 'content') {
    const section = (id, title, description, kitRows) => (
      <View key={id} style={styles.section}>
        <SectionLabel title={title} description={description} />
        {kitRows.map((row) => (
          <ToggleRow
            key={row.id}
            title={texts[row.text]}
            description={row.description ? texts[row.description] : undefined}
            checked={rowChecked(row, local)}
            onChange={(checked) => toggleRow(row, checked)}
          />
        ))}
        {rows
          .filter((row) => row.section === id)
          .map((row) => (
            <ToggleRow
              key={`custom:${row.id}`}
              title={row.title}
              description={typeof row.description === 'string' && row.description ? row.description : undefined}
              checked={customCurrent[row.id] === true}
              onChange={(checked) => toggleCustom(row, checked)}
            />
          ))}
      </View>
    )
    const kitRowsOf = (id) => SUBSCRIPTION_ROWS.filter((row) => row.section === id)
    const titles = {
      service: [texts.serviceTitle, texts.serviceDescription],
      promo: [texts.promoTitle, texts.promoDescription],
      other: [texts.otherTitle, undefined],
    }
    const shownLinks = Array.isArray(links)
      ? links.filter((link) => link && typeof link.title === 'string' && link.title && typeof link.url === 'string' && link.url)
      : []
    const contact = typeof contacts === 'string' && contacts ? contacts : null
    body = (
      <View style={styles.body}>
        <Text style={[theme.typography.baseDefault, { color: colors.textSecondary }]}>{texts.subtitle}</Text>
        {SUBSCRIPTION_SECTIONS.map((id) => section(id, titles[id][0], titles[id][1], kitRowsOf(id)))}
        <View style={styles.section}>
          <SectionLabel title={texts.unsubscribeTitle} />
          <Link label={texts.unsubscribeAllText} onPress={unsubscribe} style={styles.action} />
        </View>
        {shownLinks.length > 0 ? (
          <View style={styles.links}>
            {shownLinks.map((link, index) => (
              <ExternalLink key={`${index}:${link.url}`} title={link.title} onPress={() => openLink(link.url)} renderIcon={renderIcon} />
            ))}
          </View>
        ) : null}
        {contact ? (
          <View style={styles.contacts}>
            <Text style={[theme.typography.baseDefault, { color: colors.textSecondary }]}>{texts.contactsTitle}</Text>
            {onContactClick ? (
              <Link label={contact} onPress={() => onContactClick(contact)} style={styles.action} />
            ) : (
              <Text selectable style={[theme.typography.baseEmphasized, { color: colors.textPrimary }]}>
                {contact}
              </Text>
            )}
          </View>
        ) : null}
        <SaveButton label={texts.saveText} disabled={!dirty} saving={saving} onPress={save} />
      </View>
    )
  } else if (status === 'error') {
    body = (
      <View style={styles.error}>
        <EmptyState message={texts.errorText} style={styles.errorMessage} />
        <Button
          label={texts.retryText}
          size="md"
          view="secondary"
          iconStart={PERSONALIZATION_ICONS.arrowRotateCw}
          renderIcon={renderIcon}
          onPress={load}
          style={styles.retry}
        />
      </View>
    )
  } else {
    body = (
      <View style={styles.center}>
        <Loader />
      </View>
    )
  }

  return (
    <View style={[styles.screen, { backgroundColor: colors.backgroundGeneric }, style]}>
      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: PERSONALIZATION_SPACING.xl + bottom }]}>
        <PageTitle title={texts.title} onBack={onBack} renderIcon={renderIcon} style={styles.title} />
        {body}
      </ScrollView>
      {alertShown ? (
        <View style={styles.alert} onLayout={(event) => setAlertHeight(event.nativeEvent.layout.height)}>
          <AlertBar message={texts.alertText} onClose={() => setAlert(false)} closeLabel={texts.closeLabel} renderIcon={renderIcon} />
        </View>
      ) : null}
      {/* Последним в корне экрана: тост поверх всего, касаний не берёт. Сверху — не закрывает Save и
          предупреждение у нижнего края. */}
      <ToastPresenter ref={toast} insets={NO_INSETS} />
    </View>
  )
}

/** Заголовок секции с описанием под ним. */
function SectionLabel({ title, description }) {
  const theme = usePersonalizationTheme()
  const { colors } = theme
  return (
    <View style={styles.label}>
      <Text accessibilityRole="header" style={[theme.typography.lgEmphasized, { color: colors.textPrimary }]}>
        {title}
      </Text>
      {description ? <Text style={[theme.typography.smDefault, { color: colors.textSecondary }]}>{description}</Text> : null}
    </View>
  )
}

/** Строка с переключателем: подпись (и описание) слева, Toggle MD справа; нажатие — на всю строку. */
function ToggleRow({ title, description, checked, onChange }) {
  const theme = usePersonalizationTheme()
  const { colors } = theme
  return (
    <Pressable
      onPress={() => onChange(!checked)}
      hitSlop={ROW_HIT_SLOP}
      accessibilityRole="switch"
      accessibilityState={{ checked: !!checked }}
      accessibilityLabel={description ? `${title}, ${description}` : title}
      style={styles.row}
    >
      <View style={styles.rowTexts}>
        <Text style={[theme.typography.baseDefault, { color: colors.textPrimary }]}>{title}</Text>
        {description ? <Text style={[theme.typography.smDefault, { color: colors.textSecondary }]}>{description}</Text> : null}
      </View>
      {/* Рисунок; нажатие и состояние для скринридера — у строки. */}
      <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        <Toggle checked={checked} />
      </View>
    </Pressable>
  )
}

/** Ссылка наружу: текст ссылки кита и иконка arrow-out-up-right того же цвета. */
function ExternalLink({ title, onPress, renderIcon }) {
  const theme = usePersonalizationTheme()
  const { colors } = theme
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="link"
      accessibilityLabel={title}
      style={({ pressed }) => [styles.link, { opacity: pressed ? PRESSED_OPACITY : 1 }]}
    >
      <Text style={[theme.typography.baseEmphasized, styles.linkText, { color: colors.textLink }]}>{title}</Text>
      <View style={styles.linkIcon}>
        {renderIcon ? renderIcon(PERSONALIZATION_ICONS.arrowOutUpRight, colors.textLink, LINK_ICON) : null}
      </View>
    </Pressable>
  )
}

/**
 * «Save changes» — Button LG primary на всю ширину. Состояния загрузки у кнопки кита нет: пока идёт
 * сохранение, она выключена, без подписи, а по центру крутится Loader.
 */
function SaveButton({ label, disabled, saving, onPress }) {
  return (
    <View style={styles.save}>
      <Button
        label={saving ? undefined : label}
        size="lg"
        view="primary"
        disabled={disabled || saving}
        onPress={onPress}
        accessibilityLabel={label}
        accessibilityState={{ disabled: disabled || saving, busy: saving }}
        style={styles.saveButton}
      />
      {saving ? (
        <View pointerEvents="none" style={styles.saveLoader}>
          <Loader size={LOADER} style={styles.loaderBox} />
        </View>
      ) : null}
    </View>
  )
}

const LINK_ICON = 20
/** Строка с переключателем — не ниже Toggle MD (32); касание — 44. */
const ROW_HIT_SLOP = { top: 6, bottom: 6 }
const LOADER = 32
const PRESSED_OPACITY = 0.6

const styles = StyleSheet.create({
  screen: { flex: 1 },
  // Загрузчик и ошибка — на остаток высоты под заголовком.
  content: { flexGrow: 1 },
  title: { paddingHorizontal: PERSONALIZATION_SPACING.paddingX },
  body: { paddingHorizontal: PERSONALIZATION_SPACING.paddingX, paddingTop: PERSONALIZATION_SPACING.md, gap: PERSONALIZATION_SPACING.xl3 },
  section: { gap: PERSONALIZATION_SPACING.xl },
  label: { gap: PERSONALIZATION_SPACING.sm },
  row: { flexDirection: 'row', alignItems: 'center', gap: PERSONALIZATION_SPACING.xl, minHeight: 32 },
  rowTexts: { flex: 1, gap: PERSONALIZATION_SPACING.xs },
  action: { alignSelf: 'flex-start' },
  links: { gap: PERSONALIZATION_SPACING.lg },
  link: { flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', gap: PERSONALIZATION_SPACING.sm, minHeight: 32 },
  linkText: { flexShrink: 1 },
  linkIcon: { width: LINK_ICON, height: LINK_ICON },
  contacts: { gap: PERSONALIZATION_SPACING.sm },
  save: { alignSelf: 'stretch' },
  saveButton: { alignSelf: 'stretch' },
  saveLoader: { ...StyleSheet.absoluteFillObject, alignItems: 'center', justifyContent: 'center' },
  loaderBox: { paddingVertical: 0 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  // Как у ошибки выдачи (Catalog): текст EmptyState и «Retry» под ним.
  error: { paddingBottom: 92, alignItems: 'center', gap: PERSONALIZATION_SPACING.xl },
  errorMessage: { paddingBottom: 0, alignSelf: 'stretch' },
  // Кнопка кита прижимается к началу колонки (alignSelf flex-start): «Retry» — по центру под текстом.
  retry: { alignSelf: 'center' },
  alert: { position: 'absolute', left: 0, right: 0, bottom: 0 },
})
