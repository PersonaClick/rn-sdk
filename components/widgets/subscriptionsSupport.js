/**
 * Экран подписок без UI: тексты по умолчанию, строки кита и их флаги API, чтение состояния,
 * запрос только с изменёнными флагами, «Отписаться от всего», правило предупреждения и сохранение.
 * Виджет — SubscriptionsScreen.
 */

/** Код экрана для попапов v3 по умолчанию. */
export const SUBSCRIPTIONS_SCREEN_NAME = 'subscriptions'

/** Тексты экрана по умолчанию; хост заменяет любые своими. */
export const SUBSCRIPTIONS_TEXTS = Object.freeze({
  title: 'Subscriptions',
  subtitle: 'Choose which messages to receive:',
  serviceTitle: 'Service notifications',
  serviceDescription: 'About orders, delivery, payment and returns.',
  emailText: 'Email',
  smsText: 'SMS',
  pushText: 'Push notifications',
  promoTitle: 'Promotional mailings',
  promoDescription: 'Sales, discounts, new arrivals. Turning them off does not affect orders and bonuses',
  mailingsText: 'Receive mailings',
  messengersText: 'Messengers (WhatsApp/Telegram)',
  otherTitle: 'Other messages',
  triggeredText: 'Triggered messages',
  triggeredDescription: 'Abandoned cart, bonus reminders',
  unsubscribeTitle: 'Unsubscribe',
  unsubscribeAllText: 'Unsubscribe from all mailings',
  contactsTitle: 'Contacts:',
  saveText: 'Save changes',
  savedText: 'Saved',
  saveErrorText: 'Could not save the changes. Try again.',
  alertText: 'Keep at least one channel, or we will not be able to tell you about your delivery',
  errorText: 'Something went wrong. Check your connection and try again.',
  retryText: 'Retry',
  closeLabel: 'Close',
})

/** Каналы API подписок; у каждого — три вида рассылок. */
const CHANNELS = ['email', 'sms', 'webPush', 'mobilePush', 'telegram', 'whatsapp', 'max', 'wallet']
const KINDS = ['Bulk', 'Chain', 'Transactional']

/** Все флаги `SubscriptionStatus` / `SubscriptionsUpdateRequest`, которые знает экран. */
export const SUBSCRIPTION_FLAGS = Object.freeze(CHANNELS.flatMap((channel) => KINDS.map((kind) => channel + kind)))

/**
 * «Отписаться от всего»: все `*Bulk` и `*Chain` всех каналов, включая web push и wallet, которых
 * на экране нет. Сервисные (`*Transactional`) не трогает.
 */
export const UNSUBSCRIBE_ALL_FLAGS = Object.freeze(
  CHANNELS.flatMap((channel) => [channel + 'Bulk', channel + 'Chain']),
)

/** Секции экрана по порядку. */
export const SUBSCRIPTION_SECTIONS = Object.freeze(['service', 'promo', 'other'])

/**
 * Строки кита: id, секция, ключи текстов и флаги API. Составная строка включена, если включён хоть
 * один её флаг; нажатие ставит всем её флагам новое значение.
 */
export const SUBSCRIPTION_ROWS = Object.freeze([
  { id: 'email', section: 'service', text: 'emailText', flags: ['emailTransactional'] },
  { id: 'sms', section: 'service', text: 'smsText', flags: ['smsTransactional'] },
  { id: 'push', section: 'service', text: 'pushText', flags: ['mobilePushTransactional'] },
  { id: 'mailings', section: 'promo', text: 'mailingsText', flags: ['emailBulk', 'smsBulk', 'mobilePushBulk'] },
  { id: 'messengers', section: 'promo', text: 'messengersText', flags: ['telegramBulk', 'whatsappBulk', 'maxBulk'] },
  {
    id: 'triggered',
    section: 'other',
    text: 'triggeredText',
    description: 'triggeredDescription',
    flags: ['emailChain', 'smsChain', 'mobilePushChain', 'telegramChain', 'whatsappChain', 'maxChain'],
  },
])

/** Тексты экрана: умолчания кита, поверх — непустые строки хоста. */
export function subscriptionsTexts(overrides) {
  const texts = { ...SUBSCRIPTIONS_TEXTS }
  if (overrides && typeof overrides === 'object') {
    for (const key of Object.keys(SUBSCRIPTIONS_TEXTS)) {
      const value = overrides[key]
      if (typeof value === 'string' && value.length > 0) texts[key] = value
    }
  }
  return texts
}

/**
 * Флаги из ответа `subscriptions.check()`: каждый флаг — `true` только при `true` в ответе.
 * Ответ не объект — `null` (неожиданный ответ).
 *
 * @returns {Record<string, boolean>|null}
 */
export function subscriptionFlags(status) {
  if (!status || typeof status !== 'object' || Array.isArray(status)) return null
  const flags = {}
  for (const flag of SUBSCRIPTION_FLAGS) flags[flag] = status[flag] === true
  return flags
}

/** Включена ли строка кита: хоть один её флаг. */
export function rowChecked(row, flags) {
  return row.flags.some((flag) => flags[flag] === true)
}

/** Флаги после нажатия на строку кита: всем её флагам — `checked`. */
export function setRow(flags, row, checked) {
  const next = { ...flags }
  for (const flag of row.flags) next[flag] = !!checked
  return next
}

/** Флаги после «Отписаться от всего»: все `*Bulk` и `*Chain` выключены, сервисные как были. */
export function unsubscribeAll(flags) {
  const next = { ...flags }
  for (const flag of UNSUBSCRIBE_ALL_FLAGS) next[flag] = false
  return next
}

/**
 * Запрос `subscriptions.manage`: только флаги, которые отличаются от загруженных. Нет отличий —
 * `null`.
 *
 * @returns {Record<string, boolean>|null}
 */
export function subscriptionsRequest(loaded, local) {
  const request = {}
  let changed = false
  for (const flag of SUBSCRIPTION_FLAGS) {
    if (!!local[flag] !== !!loaded[flag]) {
      request[flag] = !!local[flag]
      changed = true
    }
  }
  return changed ? request : null
}

/**
 * Строки хоста, годные к показу: с непустым строковым `id` (первая из повторов), секцией из
 * `service | promo | other` и заголовком. Остальные пропускаются.
 */
export function customSubscriptionRows(rows) {
  if (!Array.isArray(rows)) return []
  const seen = new Set()
  const result = []
  for (const row of rows) {
    if (!row || typeof row !== 'object') continue
    const { id, section, title } = row
    if (typeof id !== 'string' || !id || seen.has(id)) continue
    if (!SUBSCRIPTION_SECTIONS.includes(section) || typeof title !== 'string') continue
    seen.add(id)
    result.push(row)
  }
  return result
}

/**
 * Значения строк хоста: `id → значение`. Сохранённое на экране (`saved`: `id → { given, value }`,
 * `given` — значение хоста при сохранении) — пока хост не дал новое.
 */
export function customValues(rows, saved = {}) {
  const values = {}
  for (const row of rows) {
    const entry = saved[row.id]
    values[row.id] = entry && entry.given === !!row.value ? entry.value : !!row.value
  }
  return values
}

/**
 * Сохранённое на экране после новых строк хоста: хост дал строке новое значение (не то, что было при
 * сохранении) — запись строки уходит насовсем, и дальше экран показывает значение хоста, даже если
 * оно вернётся к прежнему. Ничего не ушло — тот же объект.
 */
export function customSavedFor(rows, saved) {
  let next = saved
  for (const row of rows) {
    const entry = saved[row.id]
    if (!entry || entry.given === !!row.value) continue
    if (next === saved) next = { ...saved }
    delete next[row.id]
  }
  return next
}

/** Изменения строк хоста: `id → новое значение` для отличных от исходных; нет — `null`. */
export function customChanges(rows, baseline, local) {
  const changes = {}
  let changed = false
  for (const row of rows) {
    if (!(row.id in local)) continue
    if (!!local[row.id] !== !!baseline[row.id]) {
      changes[row.id] = !!local[row.id]
      changed = true
    }
  }
  return changed ? changes : null
}

/** Включён ли хоть один сервисный канал: строки кита секции service и сервисные строки хоста. */
export function anyServiceOn(flags, rows, values) {
  const kit = SUBSCRIPTION_ROWS.some((row) => row.section === 'service' && rowChecked(row, flags))
  return kit || rows.some((row) => row.section === 'service' && values[row.id] === true)
}

/**
 * Показывать ли предупреждение после нажатия пользователя: он выключил сервисную строку, и это был
 * последний включённый сервисный канал. Только предупреждение — ничего не блокирует и не откатывает.
 */
export function warnsLastService({ section, checked, before, after }) {
  return section === 'service' && !checked && before && !after
}

/**
 * Сохранение: `subscriptions.manage(request)` с изменёнными флагами и `onSaveCustom(changes)` с
 * изменёнными строками хоста — одновременно; пустая часть не зовётся. Промис не отклоняется:
 * `{ flags, custom, error }` — что из частей прошло (`true`), ошибка первой упавшей части.
 *
 * @param {{ sdk: object, request: object|null, changes: object|null, onSaveCustom?: Function }} options
 */
export function saveSubscriptions({ sdk, request, changes, onSaveCustom }) {
  const run = (call) => {
    try {
      return Promise.resolve(call())
    } catch (error) {
      return Promise.reject(error)
    }
  }
  const flags = request ? run(() => sdk.subscriptions.manage(request)) : Promise.resolve()
  const custom = changes && typeof onSaveCustom === 'function' ? run(() => onSaveCustom(changes)) : Promise.resolve()
  const settle = (promise) => promise.then(() => ({ ok: true }), (error) => ({ ok: false, error }))
  return Promise.all([settle(flags), settle(custom)]).then(([first, second]) => ({
    flags: first.ok,
    custom: second.ok,
    error: !first.ok ? first.error : !second.ok ? second.error : null,
  }))
}

/**
 * Ответ `check()` для did, которого сервер не знает (новый покупатель): HTTP 400
 * `{"status":"error","message":"Client not found"}`. Для экрана это «все флаги выключены», не ошибка.
 *
 * Что из него видно в React Native: `check()` идёт через нативное ядро, и его отказ — `SdkError` с
 * `type: 'http'` и `httpCode`. Тела ответа ядро не хранит (контракт: SDK различает ошибки по HTTP-коду),
 * а `serverCode` — машинный код из тела — бэкенд пока не шлёт. У `check()` по did ответ 400 по контракту
 * один — неизвестный did (`Client not found`), поэтому «клиент не найден» — это `http` 400 без
 * `serverCode`. Ошибка с `serverCode` — другой ответ, пока код неизвестного клиента не известен; иной
 * HTTP-код, иной тип, сеть, ошибка не `SdkError` — ошибка загрузки. Текст сообщения не разбирается.
 */
export function isUnknownClient(error) {
  if (!error || typeof error !== 'object') return false
  return error.type === 'http' && error.httpCode === 400 && error.serverCode == null
}

/** did покупателя инстанса сейчас (`sdk.deviceId`); пустой или нет — `null`. */
export function currentDeviceId(sdk) {
  const did = sdk ? sdk.deviceId : null
  return typeof did === 'string' && did ? did : null
}

/**
 * Нужен ли показу экрана новый `check()`. `loading` и `loaded` — `{ sdk, did }` идущей и удавшейся
 * загрузки (или `null`), `did` — did инстанса сейчас. Подписки принадлежат покупателю, а не
 * инстансу: после `deleteUserCredentials` did другой (или его ещё нет), и загруженное — чужое.
 *
 * Идёт загрузка этого инстанса — не нужен, кроме случая, когда она начата для другого did (начатая
 * без did ждёт следующего и сама его и спросит). Загружено для этого инстанса — нужен, только если
 * did сейчас нет или он не тот, для которого загружено. Иначе (первый показ, после неудачной
 * загрузки, другой инстанс) — нужен.
 */
export function needsCheck({ sdk, did, loading, loaded }) {
  if (loading && loading.sdk === sdk) return loading.did != null && loading.did !== did
  if (loaded && loaded.sdk === sdk) return !did || loaded.did !== did
  return true
}

/**
 * Загрузка состояния: `subscriptions.check()` → флаги. Неизвестный серверу клиент
 * (`isUnknownClient`) — все флаги выключены. Неожиданный ответ и любая другая ошибка — ошибка.
 *
 * @returns {Promise<Record<string, boolean>>}
 */
export function loadSubscriptions(sdk) {
  let call
  try {
    call = Promise.resolve(sdk.subscriptions.check())
  } catch (error) {
    call = Promise.reject(error)
  }
  return call.then(
    (status) => {
      const flags = subscriptionFlags(status)
      if (!flags) {
        const error = new Error('Unexpected response')
        error.response = status
        throw error
      }
      return flags
    },
    (error) => {
      if (!isUnknownClient(error)) throw error
      console.log('[Subscriptions] check: the server does not know this device yet, every flag is off')
      return subscriptionFlags({})
    },
  )
}
