/**
 * Публичные события SDK для внешней аналитики (DEV-4950, как `sdk-events.ts` JS SDK): каждое событие
 * сторис, попапов v3 и игр уходит слушателям `SdkEvents.on(source, callback)` — например, чтобы переслать
 * его в AppMetrica. Формат один на всех платформах:
 *
 * ```json
 * { "source": "stories", "type": "slide_view", "block_id": "a1b2c3", "campaign_id": 5, "slide_id": 101, "params": {} }
 * ```
 *
 * - `source` — `stories` | `popup` | `game`;
 * - `block_id` — код блока сторис, у попапов и игр `null`; `slide_id` — у попапов и игр `null`;
 * - `campaign_id` — кампания сторис, id попапа, код игры;
 * - `params` — без пустых значений; событие, `params` и массивы в них заморожены: слушатель получает
 *   копию и не может поменять состояние SDK.
 *
 * Подписка — до инициализации SDK тоже: слушатели живут в процессе, а не в инстансе. Тот же колбэк на
 * тот же source событие дважды не получает, но каждая подписка — своя: её отписка снимает только её,
 * и другой подписчик с тем же колбэком события получает дальше. Ошибка в колбэке SDK не ломает: она уходит в
 * `console.warn`, остальные слушатели событие получают. Колбэк зовётся синхронно, в JS-потоке.
 */

/** Источники событий. */
export const SDK_EVENT_SOURCES = Object.freeze(['stories', 'popup', 'game'])

/** Любой источник: `SdkEvents.on('*', callback)`. */
export const ANY_SDK_EVENT_SOURCE = '*'

/** Публичные типы внутренних событий сторис; остальные — под своими именами. */
const STORIES_TYPES = Object.freeze({
  preview_click: 'campaign_open',
  view: 'slide_view',
  view_time: 'slide_time',
  complete: 'campaign_complete',
})

/**
 * Публичный тип события, которое SDK шлёт в API сторис.
 * @param {string} event внутреннее событие: `view`, `preview_click`, `like`…
 * @returns {string}
 */
export const storiesEventType = (event) => STORIES_TYPES[event] || event

const empty = (value) => value === undefined || value === null || value === ''
const idOf = (value) => (empty(value) ? null : value)

/** Одна запись на подписку: тот же колбэк, подписанный дважды, — две записи. */
/** @type {{ source: string, callback: Function }[]} */
let listeners = []

/**
 * Событие в публичном формате: пустые `params` отброшены, массивы скопированы, всё заморожено.
 * @param {{ source: string, type: string, block_id?: unknown, campaign_id?: unknown, slide_id?: unknown, params?: object }} event
 */
export function sdkEventPayload(event) {
  const params = {}
  const source = event.params || {}
  Object.keys(source).forEach((key) => {
    const value = source[key]
    if (empty(value)) return
    params[key] = Array.isArray(value) ? Object.freeze(value.slice()) : value
  })
  return Object.freeze({
    source: event.source,
    type: event.type,
    block_id: empty(event.block_id) ? null : String(event.block_id),
    campaign_id: idOf(event.campaign_id),
    slide_id: idOf(event.slide_id),
    params: Object.freeze(params),
  })
}

/**
 * Передаёт событие слушателям его источника и `*`. Без слушателей ничего не делает. Ошибка колбэка
 * не мешает ни SDK, ни другим слушателям.
 */
export function emitSdkEvent(event) {
  if (listeners.length === 0 || !event) return
  let payload
  try {
    payload = sdkEventPayload(event)
  } catch (error) {
    return
  }
  // Копия: колбэк может отписаться или подписать другой прямо во время раздачи.
  const handed = new Map()
  listeners.slice().forEach(({ source, callback }) => {
    if (source !== ANY_SDK_EVENT_SOURCE && source !== payload.source) return
    // Тот же колбэк на тот же источник — одно событие, сколько бы подписок ни было.
    const sources = handed.get(callback) || new Set()
    if (sources.has(source)) return
    sources.add(source)
    handed.set(callback, sources)
    try {
      callback(payload)
    } catch (error) {
      try {
        console.warn('SDK event listener failed:', error)
      } catch (logError) {
        // Лог — не причина ронять SDK.
      }
    }
  })
}

/** Событие сторис: `event` — внутреннее событие API, тип — `storiesEventType` или свой `type`. */
export function emitStoriesEvent(blockId, event, campaignId, slideId, params, type) {
  emitSdkEvent({ source: 'stories', type: type || storiesEventType(event), block_id: blockId, campaign_id: campaignId, slide_id: slideId, params })
}

/**
 * Событие попапа v3: id попапа — числом, если он числовой (из разметки он может прийти строкой).
 * `channel` — только у `subscribe`.
 */
export function emitPopupEvent(popupId, event, channel) {
  const campaignId = /^\d+$/.test(String(popupId)) ? Number(popupId) : popupId
  emitSdkEvent({ source: 'popup', type: event, campaign_id: campaignId, params: { channel } })
}

/**
 * Событие игры (DEV-4968): `campaign_id` — код игры, `block_id` / `slide_id` — `null`. Типы
 * `game_open`, `game_start`, `game_finish`, `game_close`; в `params` — `source`, `source_id` и поля
 * сообщения игры.
 */
export function emitGameEvent(code, type, params) {
  emitSdkEvent({ source: 'game', type, campaign_id: code, params })
}

/**
 * Подписка на события источника (`stories`, `popup`, `game` или `*`). Тот же колбэк на тот же
 * источник событие дважды не получает; отписка снимает только эту подписку.
 * @returns {() => void} отписка
 */
export function addSdkEventListener(source, callback) {
  if (typeof source !== 'string' || typeof callback !== 'function') {
    try {
      console.warn('SdkEvents.on: expected a source and a callback')
    } catch (error) {
      // Нечего ронять.
    }
    return () => {}
  }
  const subscription = { source, callback }
  listeners = [...listeners, subscription]
  return () => {
    listeners = listeners.filter((listener) => listener !== subscription)
  }
}

/** Отписка колбэка от источника (все его подписки на источник); без колбэка — все слушатели источника. */
export function removeSdkEventListener(source, callback) {
  listeners = listeners.filter(
    (listener) => !(listener.source === source && (typeof callback !== 'function' || listener.callback === callback)),
  )
}

/** Для тестов: снять всех слушателей. */
export function resetSdkEventListeners() {
  listeners = []
}

/**
 * Публичный API слушателя событий: `SdkEvents.on(source, callback)` → отписка,
 * `SdkEvents.off(source, callback?)`.
 */
export const SdkEvents = Object.freeze({
  on: addSdkEventListener,
  off: removeSdkEventListener,
})
