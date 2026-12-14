import AsyncStorage from '@react-native-async-storage/async-storage'
import { Platform } from 'react-native'
import { getStorageKey } from '../../utils'
import { DEFAULT_STREAM } from '../native/bridge'

/**
 * Данные попапов v3 для отчёта ЛК (DEV-4970, DEV-4945): платформа событий и атрибуция заказов.
 *
 * - `stream` событий попапа — `ios` / `android`: по нему отчёт делит события фильтром «Платформа».
 * - Тап по ссылке попапа (кнопка, ссылка элемента, товар ленты рекомендаций, применение промокода)
 *   запоминает источник `popup` + id попапа на 48 часов и отдаёт его следующему `view` или `cart`
 *   товара без своего источника: `recommended_by=popup&recommended_code=<id>`. По этой метке заказ
 *   товара попадает в «Заказы» и «Выручку» попапа (общий механизм `OrderPersist`).
 * - В ссылку, которую SDK отдаёт приложению (`onLink` или система), добавляются те же метки, если в
 *   ней ещё нет `recommended_by` — приложение может передать источник само.
 *
 * Источник держит JS, а не нативный SDK: нативные SDK (android-sdk 2.55, iOS 3.41) типа `popup` не
 * знают, поэтому событие с ним уходит сырой записью нативной очереди (как `recommended_by`, которого
 * нет в контракте).
 */

/** `recommended_by` заказов из попапов. */
export const POPUP_RECOMMENDER = 'popup'
/** Срок источника, мс (как `setSource`). */
export const POPUP_SOURCE_TTL = 48 * 60 * 60 * 1000

/**
 * `stream` событий попапа: свой поток приложения, если он задан и это не общий `react-native`;
 * иначе платформа — `ios` / `android`.
 */
export function popupStream(sdk, os = Platform.OS) {
  const own = sdk && typeof sdk.stream === 'string' ? sdk.stream.trim() : ''
  if (own && own !== DEFAULT_STREAM) return own.slice(0, 64)
  return os === 'android' ? 'android' : 'ios'
}

/**
 * Ссылка попапа с метками атрибуции. Метятся http(s) и схемы приложения (`shop://…`); `mailto:`,
 * `tel:` и прочие без `//`, ссылки с `{{переменной}}` и ссылки, где `recommended_by` уже есть, — как есть.
 * Хеш остаётся в конце.
 */
export function markPopupUrl(url, popupId) {
  const text = typeof url === 'string' ? url.trim() : ''
  const id = popupId === undefined || popupId === null ? '' : String(popupId)
  if (!text || !id || text.indexOf('{{') !== -1) return url
  if (!/^[a-z][a-z0-9+.-]*:\/\//i.test(text)) return url
  const hashAt = text.indexOf('#')
  const head = hashAt === -1 ? text : text.slice(0, hashAt)
  const hash = hashAt === -1 ? '' : text.slice(hashAt)
  const queryAt = head.indexOf('?')
  const query = queryAt === -1 ? '' : head.slice(queryAt + 1)
  if (query.split('&').some((pair) => pair.split('=')[0] === 'recommended_by')) return url
  const marks = `recommended_by=${POPUP_RECOMMENDER}&recommended_code=${encodeURIComponent(id)}`
  const glue = queryAt === -1 ? '?' : query === '' || head.endsWith('&') ? '' : '&'
  return `${head}${glue}${marks}${hash}`
}

const memory = new Map()
const loaded = new Map()
const keyOf = (shopId) => getStorageKey('popups_v3_source', shopId)

/** Тап по ссылке попапа: источник `popup` + id на 48 ч (память и диск). */
export function rememberPopupSource(shopId, popupId, now = Date.now()) {
  if (shopId === undefined || shopId === null || popupId === undefined || popupId === null || String(popupId) === '') return
  const record = { code: String(popupId), at: now }
  const shop = String(shopId)
  memory.set(shop, record)
  loaded.set(shop, Promise.resolve())
  AsyncStorage.setItem(keyOf(shop), JSON.stringify(record)).catch(() => {})
}

function load(shop) {
  if (!loaded.has(shop)) {
    loaded.set(
      shop,
      AsyncStorage.getItem(keyOf(shop))
        .then((raw) => {
          const parsed = raw ? JSON.parse(raw) : null
          if (!memory.has(shop) && parsed && typeof parsed.code === 'string' && typeof parsed.at === 'number') memory.set(shop, parsed)
        })
        .catch(() => {}),
    )
  }
  return loaded.get(shop)
}

/**
 * Источник попапа для события: `{ recommended_by, recommended_code }` и он больше не действует, или
 * `null` (нет, истёк — тогда и стирается).
 */
export async function takePopupSource(shopId, now = Date.now()) {
  if (shopId === undefined || shopId === null) return null
  const shop = String(shopId)
  await load(shop)
  const record = memory.get(shop)
  if (!record) return null
  memory.delete(shop)
  AsyncStorage.removeItem(keyOf(shop)).catch(() => {})
  if (!(now - record.at >= 0 && now - record.at <= POPUP_SOURCE_TTL)) return null
  return { recommended_by: POPUP_RECOMMENDER, recommended_code: record.code }
}

/** Событие, которому отдаётся источник попапа: `view` или `cart` товара без своего источника. */
export const takesPopupSource = (body) =>
  !!body &&
  (body.event === 'view' || (body.event === 'cart' && !body.full_cart)) &&
  (body.recommended_by === undefined || body.recommended_by === null || body.recommended_by === '')

/** Тело события с источником попапа, если оно его берёт и источник есть; иначе то же тело. */
export async function withPopupSource(shopId, body) {
  if (!takesPopupSource(body)) return body
  const source = await takePopupSource(shopId)
  return source ? { ...body, ...source } : body
}

/** Тесты: забыть память. */
export function resetPopupSourcesForTests() {
  memory.clear()
  loaded.clear()
}
