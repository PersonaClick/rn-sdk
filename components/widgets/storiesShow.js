/**
 * Показ сторис без ленты — `PersonalizationStories.show(...)` (D, B8). Чистая очередь запросов
 * без React: хост показа (слой в `<SdkPopupOverlay>`) подписывается сюда и рисует текущий запрос
 * скрытым виджетом сторис, который открывает просмотр.
 *
 * Один показ за раз: новый `show` заменяет текущий (его промис завершается). Промис показа
 * завершается, когда просмотр закрыт, блок не загрузился или оказался пустым (тогда сперва
 * `onError`, F12). Хоста нет (`<SdkPopupOverlay>` не смонтирован) — `onError` запроса и сразу
 * завершение.
 */

let host = null
let active = null
let sequence = 0
const hostWaiters = new Set()

/**
 * Подключает хост показа: `render(request | null)` получает текущий запрос или `null`.
 * @returns {() => void} отключение
 */
export function attachStoriesShowHost(render) {
  host = render
  if (active) render(active)
  Array.from(hostWaiters).forEach((waiter) => waiter())
  return () => {
    if (host === render) host = null
  }
}

/**
 * Запрос показа. `options` — пропсы виджета (code, sdk/shopId, колбэки, тексты) и `startStoryId`.
 * @returns {Promise<void>} завершается, когда показ кончился
 */
export function requestStoriesShow(options = {}) {
  return new Promise((resolve) => {
    if (!host) {
      const error = new Error(
        'PersonalizationStories.show needs a mounted <SdkPopupOverlay /> (or use <PersonalizationStories bar={false} ref={...} /> and ref.open()).',
      )
      try {
        options.onError && options.onError(error)
      } finally {
        resolve()
      }
      return
    }
    if (active) active.finish()
    let finished = false
    const request = {
      id: ++sequence,
      options,
      finish: () => {
        if (finished) return
        finished = true
        if (active === request) {
          active = null
          host && host(null)
        }
        resolve()
      },
    }
    active = request
    host(request)
  })
}

/**
 * `callback(attached)`: хост показа подключён — сразу, синхронно, `true`; нет — когда подключится,
 * но не дольше `timeoutMs` (холодный старт по ссылке: ссылка может прийти раньше, чем смонтирован
 * `<SdkPopupOverlay>`); не дождались — `false`.
 */
export function whenStoriesShowHost(timeoutMs, callback) {
  if (host) {
    callback(true)
    return
  }
  const done = (attached) => {
    hostWaiters.delete(waiter)
    clearTimeout(timer)
    callback(attached)
  }
  const waiter = () => done(true)
  const timer = setTimeout(() => done(false), timeoutMs)
  hostWaiters.add(waiter)
}

/** Текущий запрос показа (для тестов и хоста). */
export function activeStoriesShow() {
  return active
}

// Открытые просмотры сторис V2 — из ленты виджета, show() и по ссылке. Открытие по ссылке
// закрывает их перед показом своей кампании.
const openViewers = new Set()

/**
 * Регистрирует открытый просмотр: `close` закрывает его так же, как крестик.
 * @returns {() => void} снятие с учёта (просмотр закрыт)
 */
export function registerOpenStoriesViewer(close) {
  const entry = { close }
  openViewers.add(entry)
  return () => {
    openViewers.delete(entry)
  }
}

/**
 * Закрывает все открытые просмотры.
 * @returns {boolean} был ли открыт хоть один
 */
export function closeOpenStoriesViewers() {
  const list = [...openViewers]
  openViewers.clear()
  list.forEach((entry) => {
    try {
      entry.close()
    } catch (error) {
      // Чужой просмотр не должен мешать показу по ссылке.
    }
  })
  return list.length > 0
}
