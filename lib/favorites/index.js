import AsyncStorage from '@react-native-async-storage/async-storage'
import { toPersonalizationProduct } from '../../components/widgets/productSupport'

/**
 * Избранное кита — хранилище на устройстве, одно на магазин на весь процесс:
 * `PersonalizationFavorites.of(sdk)` из `@personaClick/react-native-sdk/ui`.
 *
 * ```js
 * const favorites = PersonalizationFavorites.of(sdk)
 * favorites.set(product, true)            // сердце: событие `wish`
 * favorites.remove(product.id)            // событие `remove_wish`
 * const stop = favorites.subscribe(() => render(favorites.items))
 * ```
 *
 * Прямого метода «список избранного» в API нет, поэтому источник правды — устройство. Запись —
 * `id`, снимок товара (товар кита: всё, что рисует карточка), `addedAt` (мс) и происхождение
 * `local | server`. Новые добавления — сверху; товары, пришедшие с сервера (`merge`), — после всех
 * имеющихся, в порядке ответа.
 *
 * Метки удаления (`id` + `removedAt`) не дают ответу сервера вернуть товар, который посетитель
 * только что убрал (сервер мог ещё не обработать `remove_wish`): живут 30 дней, не больше 500 —
 * старые вытесняются; повторное добавление снимает метку.
 *
 * События: `add` → `sdk.tracking.addToFavorites(id)` (`wish`), `remove` →
 * `sdk.tracking.removeFromFavorites(id)` (`remove_wish`); повтор того же состояния и слияние с
 * сервером событий не шлют. Полную синхронизацию (`syncFavorites`, `full_wish`) хранилище не шлёт
 * никогда: она удалила бы на сервере товары, которых это устройство не знает (добавлены на другом
 * устройстве, закончились).
 *
 * Хранится в AsyncStorage (peer-зависимость SDK) по магазину; чтение асинхронное (`ready`), до него
 * изменения уже видны и после чтения накладываются на прочитанное. Битые данные выбрасываются со
 * строкой в лог, без падения, и перезаписываются. Чтение не удалось — записанное не трогается: до
 * конца сессии (или до стирания) избранное живёт только в памяти, со строкой в лог.
 */

const DAY = 24 * 60 * 60 * 1000

/** Сколько живёт метка удаления, мс. */
export const FAVORITES_REMOVED_TTL = 30 * DAY

/** Больше меток удаления не хранится: старые вытесняются. */
export const FAVORITES_REMOVED_LIMIT = 500

/** Версия формата записи на устройстве. */
const FORMAT = 1

/** Ключ избранного магазина в AsyncStorage — рядом с историей поиска кита. */
export const favoritesKey = (shopId) => `personalization.ui.favorites.${shopId}`

const defaultLog = (message, error) => {
  if (error === undefined) console.log(`[Favorites] ${message}`)
  else console.log(`[Favorites] ${message}`, (error && error.message) || error)
}

const text = (value) => (typeof value === 'string' && value.trim() ? value : undefined)
const isTime = (value) => typeof value === 'number' && Number.isFinite(value)

/** Id товара строкой: `id`, иначе `uniqid`; пустой — `null`. Число — строкой. */
export function favoriteIdOf(value) {
  const raw = value && typeof value === 'object' ? (value.id ?? value.uniqid) : value
  if (typeof raw === 'number' && Number.isFinite(raw)) return String(raw)
  if (typeof raw === 'string' && raw.trim()) return raw.trim()
  return null
}

/**
 * Товар ответа API (snake_case: выдача, категория, блок рекомендаций) отличается от товара кита
 * числовой ценой и полями API, которых у товара кита не бывает. Но у товара хоста бывают и лишние
 * поля (`currency`, `picture`): товар с готовой ценой-строкой («1 500 ₽», не число) или с полями
 * карточки кита (`imageUrl`, `source`) — товар кита, его цена и картинка остаются как есть. Цена
 * API строкой бывает только числом (`products/get`).
 */
const API_FIELDS = ['price_formatted', 'oldprice', 'oldprice_formatted', 'picture', 'image_url', 'currency', 'uniqid']
const KIT_FIELDS = ['imageUrl', 'source']
const formattedPrice = (price) => typeof price === 'string' && price.trim() !== '' && !Number.isFinite(Number(price))
function isApiProduct(product) {
  if (typeof product.price === 'number') return true
  if (formattedPrice(product.price) || KIT_FIELDS.some((field) => field in product)) return false
  return API_FIELDS.some((field) => field in product)
}

function ratingOf(rating) {
  if (!rating || typeof rating !== 'object') return undefined
  const value = typeof rating.value === 'number' && Number.isFinite(rating.value) ? String(rating.value) : text(rating.value)
  if (value === undefined) return undefined
  const reviews = Number(rating.reviews)
  return { value, reviews: Number.isFinite(reviews) && reviews >= 0 ? Math.floor(reviews) : 0 }
}

/**
 * Снимок товара для записи: товар кита (`PersonalizationProduct`) или товар ответа API — его
 * переводит общий маппер виджетов. Только данные карточки: название, бренд, картинка (`imageUrl`;
 * `source` собирается из неё), цена, старая цена, скидка, рейтинг, ссылка и диплинк. Подпись
 * кнопки (`actionText`) — дело экрана, в снимок не идёт. Без id — `null`.
 *
 * @returns {object|null} товар кита без `source`
 */
export function favoriteSnapshot(product) {
  if (!product || typeof product !== 'object') return null
  const id = favoriteIdOf(product)
  if (!id) return null
  const kit = isApiProduct(product) ? toPersonalizationProduct(product, null) : product
  const source = kit.source && typeof kit.source === 'object' ? kit.source : null
  const snapshot = {
    id,
    name: typeof kit.name === 'string' ? kit.name : '',
    price: typeof kit.price === 'string' ? kit.price : kit.price == null ? '' : String(kit.price),
  }
  const optional = {
    brand: text(kit.brand),
    imageUrl: text(kit.imageUrl) ?? text(source && source.uri),
    oldPrice: text(kit.oldPrice),
    discount: text(kit.discount),
    rating: ratingOf(kit.rating),
    url: text(kit.url),
    deeplink: text(kit.deeplink),
  }
  for (const [key, value] of Object.entries(optional)) if (value !== undefined) snapshot[key] = value
  return snapshot
}

/** Снимок → товар записи: с `source` картинки для карточки кита. */
const productOf = (snapshot) =>
  Object.freeze(snapshot.imageUrl ? { ...snapshot, source: { uri: snapshot.imageUrl } } : { ...snapshot })

const entry = (id, snapshot, addedAt, origin) => Object.freeze({ id, product: productOf(snapshot), addedAt, origin })

/** Снимок записи без `source` — то, что пишется на устройство. */
function snapshotOf(product) {
  const { source: _source, ...rest } = product
  return rest
}

// --- Правила без хранилища ----------------------------------------------------------------------
// Состояние — `{ items, removed }`: записи по порядку и метки удаления (Map id → removedAt). Правило
// возвращает новое состояние или то же самое, если ничего не изменилось.

export const EMPTY_FAVORITES = Object.freeze({ items: Object.freeze([]), removed: new Map() })

/** Метки удаления без просроченных (30 дней) и не больше 500 самых свежих. */
export function pruneRemoved(removed, now) {
  const alive = [...removed].filter(([, at]) => now - at < FAVORITES_REMOVED_TTL)
  alive.sort((a, b) => b[1] - a[1])
  return new Map(alive.slice(0, FAVORITES_REMOVED_LIMIT))
}

/** Добавление: запись сверху, метка удаления снимается. Уже есть или без id — то же состояние. */
export function favoritesAdd(state, product, now) {
  const snapshot = favoriteSnapshot(product)
  if (!snapshot || state.items.some((item) => item.id === snapshot.id)) return state
  const removed = new Map(state.removed)
  removed.delete(snapshot.id)
  return { items: Object.freeze([entry(snapshot.id, snapshot, now, 'local'), ...state.items]), removed }
}

/** Удаление: запись уходит, ставится метка удаления. Нет записи — то же состояние. */
export function favoritesRemove(state, id, now) {
  const key = favoriteIdOf(id)
  if (!key || !state.items.some((item) => item.id === key)) return state
  const removed = new Map(state.removed)
  removed.set(key, now)
  return { items: Object.freeze(state.items.filter((item) => item.id !== key)), removed: pruneRemoved(removed, now) }
}

/**
 * Слияние с ответом сервера, по товарам в порядке ответа: есть метка удаления — пропустить; есть
 * запись — обновить снимок (цена, картинка свежее), место не менять; иначе — в конец, `server`.
 * Записи, которых нет в ответе, остаются.
 */
export function favoritesMerge(state, products, now) {
  if (!Array.isArray(products) || products.length === 0) return state
  let items = state.items
  let changed = false
  for (const product of products) {
    const snapshot = favoriteSnapshot(product)
    if (!snapshot) continue
    const removedAt = state.removed.get(snapshot.id)
    if (removedAt !== undefined && now - removedAt < FAVORITES_REMOVED_TTL) continue
    const index = items.findIndex((item) => item.id === snapshot.id)
    if (index < 0) {
      items = [...items, entry(snapshot.id, snapshot, now, 'server')]
      changed = true
      continue
    }
    const current = items[index]
    if (JSON.stringify(snapshotOf(current.product)) === JSON.stringify(snapshot)) continue
    items = items.map((item, at) => (at === index ? entry(current.id, snapshot, current.addedAt, current.origin) : item))
    changed = true
  }
  return changed ? { items: Object.freeze(items), removed: state.removed } : state
}

// --- Формат на устройстве -----------------------------------------------------------------------

/** Состояние → JSON: `{ version, items: [{ id, product, addedAt, origin }], removed: [{ id, removedAt }] }`. */
export function serializeFavorites(state) {
  return JSON.stringify({
    version: FORMAT,
    items: state.items.map((item) => ({ id: item.id, product: snapshotOf(item.product), addedAt: item.addedAt, origin: item.origin })),
    removed: [...state.removed].map(([id, removedAt]) => ({ id, removedAt })),
  })
}

function parseItem(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null
  const id = typeof value.id === 'string' && value.id ? value.id : null
  const product = value.product
  if (!id || !product || typeof product !== 'object' || typeof product.name !== 'string' || typeof product.price !== 'string') return null
  if (!isTime(value.addedAt) || (value.origin !== 'local' && value.origin !== 'server')) return null
  const snapshot = favoriteSnapshot({ ...product, id })
  return snapshot ? entry(id, snapshot, value.addedAt, value.origin) : null
}

/**
 * Записанное на устройстве → состояние. Не JSON или не того вида — пусто; битые записи и метки
 * выбрасываются, остальные остаются; повтор id — первая запись; метка на товар из списка
 * снимается. Каждая выброшенная часть — строка в лог.
 */
export function parseFavorites(raw, now, log = defaultLog) {
  if (typeof raw !== 'string' || !raw) return EMPTY_FAVORITES
  let value
  try {
    value = JSON.parse(raw)
  } catch (error) {
    log('stored favorites are not JSON, dropped', error)
    return EMPTY_FAVORITES
  }
  if (!value || typeof value !== 'object' || !Array.isArray(value.items)) {
    log('stored favorites have an unknown shape, dropped')
    return EMPTY_FAVORITES
  }
  const items = []
  let broken = 0
  for (const raw of value.items) {
    const item = parseItem(raw)
    if (!item) broken += 1
    else if (!items.some((other) => other.id === item.id)) items.push(item)
  }
  const removed = new Map()
  for (const mark of Array.isArray(value.removed) ? value.removed : []) {
    const id = mark && typeof mark.id === 'string' && mark.id ? mark.id : null
    if (!id || !isTime(mark.removedAt)) broken += 1
    else if (!items.some((item) => item.id === id)) removed.set(id, Math.max(removed.get(id) ?? 0, mark.removedAt))
  }
  if (broken > 0) log(`${broken} broken stored favorites entries dropped`)
  return { items: Object.freeze(items), removed: pruneRemoved(removed, now) }
}

// --- Хранилище ----------------------------------------------------------------------------------

/**
 * Хранилище избранного одного магазина. Наружу — через `PersonalizationFavorites.of(sdk)`; фабрика
 * отдельно — для тестов (своё хранилище, часы и трекинг).
 *
 * @param {{ key: string, storage?: { getItem: Function, setItem: Function },
 *           tracking: () => ({ addToFavorites: Function, removeFromFavorites: Function } | null),
 *           now?: () => number, log?: (message: string, error?: unknown) => void }} options
 */
export function createFavoritesStore({ key, storage = AsyncStorage, tracking, now = () => Date.now(), log = defaultLog }) {
  let state = EMPTY_FAVORITES
  let ids = new Set()
  let loaded = false
  // Сколько раз стёрто: запрос, начатый до стирания, свой ответ не сливает.
  let cleared = 0
  let snapshot = Object.freeze({ items: state.items, ids, loaded })
  // Изменения до чтения с устройства: после чтения накладываются на прочитанное.
  const pending = []
  const listeners = new Set()
  let writing = Promise.resolve()

  const notify = () => {
    snapshot = Object.freeze({ items: state.items, ids, loaded })
    for (const listener of [...listeners]) {
      try {
        listener()
      } catch (error) {
        log('a listener failed', error)
      }
    }
  }

  // Записанное на устройстве не прочиталось (ошибка чтения, не битые данные): оно, может быть, цело,
  // и пустой список поверх стёр бы его навсегда. Эта сессия его не перезаписывает — избранное живёт в
  // памяти, — пока его не сотрёт `clear` (тогда записанное уходит само).
  let keepStored = false

  const persist = () => {
    if (keepStored) return
    const json = serializeFavorites(state)
    writing = writing
      .then(() => storage.setItem(key, json))
      .catch((error) => log('favorites were not saved', error))
  }

  // Стирание — в той же очереди записей: запись, начатая раньше, не вернёт стёртое. После него на
  // устройстве нечего беречь: и непрочитанное записанное уходит, следующие изменения пишутся.
  const wipe = () => {
    keepStored = false
    writing = writing
      .then(() => (typeof storage.removeItem === 'function' ? storage.removeItem(key) : storage.setItem(key, serializeFavorites(EMPTY_FAVORITES))))
      .catch((error) => log('favorites were not deleted', error))
  }

  const commit = (next) => {
    if (next === state) return false
    const changedItems = next.items !== state.items
    state = next
    if (changedItems) ids = new Set(state.items.map((item) => item.id))
    if (loaded) persist()
    if (changedItems) notify()
    return true
  }

  const send = (event, id) => {
    try {
      const api = tracking()
      if (!api || typeof api[event] !== 'function') {
        log(`${event}(${id}) not sent: the SDK instance has no tracking`)
        return
      }
      Promise.resolve(api[event](id)).catch((error) => log(`${event}(${id}) failed`, error))
    } catch (error) {
      log(`${event}(${id}) failed`, error)
    }
  }

  // Время изменения — его собственное, и когда оно накладывается на прочитанное позже.
  const apply = (operation) => {
    if (operation.type === 'clear') return EMPTY_FAVORITES
    if (operation.type === 'add') return favoritesAdd(state, operation.product, operation.at)
    if (operation.type === 'remove') return favoritesRemove(state, operation.id, operation.at)
    return favoritesMerge(state, operation.products, operation.at)
  }

  const run = (change) => {
    const operation = { ...change, at: now() }
    if (!loaded) pending.push(operation)
    return commit(apply(operation))
  }

  const ready = (async () => {
    let stored = EMPTY_FAVORITES
    let unread = false
    try {
      stored = parseFavorites(await storage.getItem(key), now(), log)
    } catch (error) {
      unread = true
      log('stored favorites were not read', error)
    }
    const operations = pending.splice(0)
    // Не прочиталось — не перезаписывать; стёрто до конца чтения (`clear`) — записанное уходит и так.
    if (unread && !operations.some((operation) => operation.type === 'clear')) {
      keepStored = true
      log('the stored favorites are kept as they are: this session keeps its changes in memory')
    }
    // Прочитанное — основа; изменения, сделанные до чтения, — поверх него, без повторных событий.
    const before = state.items
    state = stored
    for (const operation of operations) state = apply(operation)
    state = { items: state.items, removed: pruneRemoved(state.removed, now()) }
    // Список не изменился (пусто и было пусто) — тот же `ids`: подписчики на id не перерисовываются.
    if (state.items !== before) ids = new Set(state.items.map((item) => item.id))
    loaded = true
    persist()
    notify()
  })()

  const store = {
    /** Записи по порядку: новые добавления сверху, пришедшие с сервера — в конце. */
    get items() {
      return state.items
    },
    /** Id товаров в избранном. */
    get ids() {
      return ids
    },
    /** Прочитано ли записанное на устройстве. */
    get loaded() {
      return loaded
    },
    /** Сколько раз стёрто (`clear`). */
    get cleared() {
      return cleared
    },
    /** Завершается, когда записанное прочитано. */
    ready,
    /** Для `useSyncExternalStore`: новый объект на каждое изменение и на конец чтения. */
    get snapshot() {
      return snapshot
    },
    contains: (id) => {
      const key = favoriteIdOf(id)
      return key != null && ids.has(key)
    },
    /** В избранное (сверху): событие `wish`. Уже там или без id — ничего. */
    add(product) {
      const id = favoriteIdOf(product)
      if (!id || ids.has(id)) return
      if (run({ type: 'add', product })) send('addToFavorites', id)
    },
    /** Из избранного (с меткой удаления): событие `remove_wish`. Нет там — ничего. */
    remove(id) {
      const key = favoriteIdOf(id)
      if (!key || !ids.has(key)) return
      if (run({ type: 'remove', id: key })) send('removeFromFavorites', key)
    },
    /** Сердце: `true` — `add(product)`, `false` — `remove(product.id)`. */
    set(product, favorite) {
      if (favorite) store.add(product)
      else store.remove(product)
    },
    /** Ответ сервера (блок «Избранное»): слияние по правилам, без событий. */
    merge(products) {
      run({ type: 'merge', products: Array.isArray(products) ? [...products] : [] })
    },
    /**
     * Стереть всё: записи и метки удаления, в памяти и на устройстве, без событий (`deleteUserCredentials`
     * — покупатель другой). До конца чтения — и прочитанное тоже. Не в типах: снаружи — через SDK.
     */
    clear() {
      const operation = { type: 'clear', at: now() }
      if (!loaded) pending.push(operation)
      const changedItems = state.items.length > 0
      cleared += 1
      state = EMPTY_FAVORITES
      if (changedItems) ids = new Set()
      if (loaded) wipe()
      if (changedItems) notify()
    },
    /** Подписка на изменения; возвращает отписку. */
    subscribe(listener) {
      if (typeof listener !== 'function') return () => {}
      listeners.add(listener)
      return () => {
        listeners.delete(listener)
      }
    },
  }
  return store
}

// --- Одно на магазин ----------------------------------------------------------------------------

const stores = new Map()

/**
 * Хранилище магазина инстанса — одно на весь процесс: и инстанс, пересозданный для того же
 * магазина, получает то же хранилище (события идут через последний переданный инстанс).
 */
export function favoritesOf(sdk) {
  if (!sdk || typeof sdk !== 'object') throw new Error('PersonalizationFavorites.of: an SDK instance is required')
  const shopId = sdk.shop_id == null ? '' : String(sdk.shop_id)
  let record = stores.get(shopId)
  if (!record) {
    record = { sdk }
    record.store = createFavoritesStore({ key: favoritesKey(shopId), tracking: () => record.sdk.tracking })
    stores.set(shopId, record)
  }
  record.sdk = sdk
  return record.store
}

/**
 * `deleteUserCredentials`: избранное магазина и его метки удаления стираются — и в хранилище, уже
 * открытом в процессе (живой экран показывает пустое), и на устройстве.
 * @param {string} shopId
 */
export function forgetFavorites(shopId) {
  const record = stores.get(shopId == null ? '' : String(shopId))
  if (record) record.store.clear()
}

/** Только тесты: забыть хранилища процесса. */
export function resetFavoritesForTests() {
  stores.clear()
}

export const PersonalizationFavorites = Object.freeze({ of: favoritesOf })
