/**
 * Протокол игровой страницы и контейнера (DEV-4968, порт `games/protocol.ts` JS SDK). Игра —
 * HTML5-страница на CDN (`https://{cdn}/games/index.html`), SDK открывает её во весь экран в WebView.
 * Сообщения — `{ r46_game: 1, type, payload }`.
 *
 * - Игра → приложение: `ready`, `started`, `finished`, `close`, `vibrate`, `share`, `open_link`,
 *   `motion_subscribe`. Страница шлёт их в `window.webkit.messageHandlers.r46game` (iOS) или
 *   `window.R46GameAndroid` (Android); у react-native-webview этих объектов нет, поэтому до загрузки
 *   страницы контейнер ставит их сам (`gameBridgeScript`) и пересылает в `ReactNativeWebView`.
 * - Приложение → игра: `init`, `motion` — `window.r46GameHost.receive(<json>)` (`gameReceiveScript`).
 *
 * `pause` / `resume` из протокола убраны (страница их не обрабатывает).
 */

export const GAME_PROTOCOL = 1

/** Путь игровой страницы на CDN кластера. */
export const GAMES_PAGE_PATH = '/games/index.html'

/** Откуда открыта игра. */
export const GAME_SOURCES = Object.freeze(['story', 'popup', 'sdk'])

/** Вибрация не дольше, мс. */
export const GAME_VIBRATE_MAX_MS = 1000

/** Сообщение протокола. */
export const isGameMessage = (data) =>
  !!data && typeof data === 'object' && data.r46_game === GAME_PROTOCOL && typeof data.type === 'string'

/** Сообщение контейнера игре. */
export const gameMessage = (type, payload) => (payload ? { r46_game: GAME_PROTOCOL, type, payload } : { r46_game: GAME_PROTOCOL, type })

/** Сообщение из `onMessage` WebView (строка JSON) → сообщение протокола или `null`. */
export function parseGameMessage(data) {
  let message = data
  if (typeof message === 'string') {
    try {
      message = JSON.parse(message)
    } catch (error) {
      return null
    }
  }
  if (!isGameMessage(message)) return null
  const payload = message.payload && typeof message.payload === 'object' && !Array.isArray(message.payload) ? message.payload : {}
  return { type: message.type, payload }
}

const enc = encodeURIComponent

/**
 * Адрес игровой страницы. Параметры — в хеше: они не попадают в логи CDN и не ломают кеш страницы.
 * Порядок и имена — как у `gamePageUrl` JS SDK.
 *
 * @param {string} base `https://{cdn}/games/index.html`
 * @param {{ shopId: string, did: string, sid: string, code: string, api: string, source: string,
 *           sourceId?: string|number|null, testMode?: boolean, platform: string, lang?: string }} params
 */
export function gamePageUrl(base, params) {
  const pairs = [
    ['shop_id', params.shopId],
    ['did', params.did],
    ['sid', params.sid],
    ['code', params.code],
    ['api', params.api],
    ['source', params.source],
    ['platform', params.platform],
  ]
  if (params.sourceId !== undefined && params.sourceId !== null && params.sourceId !== '') pairs.push(['source_id', String(params.sourceId)])
  if (params.testMode) pairs.push(['testmode', '1'])
  if (params.lang) pairs.push(['lang', params.lang])
  return `${base}#${pairs.map(([key, value]) => `${key}=${enc(String(value === undefined || value === null ? '' : value))}`).join('&')}`
}

/** Ссылка игры (`share`, `open_link`): только http(s), иначе `null`. */
export function gameSafeLink(value) {
  if (typeof value !== 'string') return null
  const text = value.trim()
  return /^https?:\/\/[^\s/?#]+/i.test(text) ? text : null
}

/** Origin адреса (`https://host[:port]`) или `null`. */
export function gameOrigin(url) {
  const match = /^(https?:\/\/[^/?#]+)/i.exec(typeof url === 'string' ? url.trim() : '')
  return match ? match[1].toLowerCase() : null
}

/** Скрипт для `injectJavaScript`: сообщение игре. */
export const gameReceiveScript = (message) =>
  `window.r46GameHost && window.r46GameHost.receive(${JSON.stringify(message)}); true;`

/**
 * Скрипт до загрузки страницы: мост `r46game` (iOS) / `R46GameAndroid` (Android) поверх
 * `window.ReactNativeWebView.postMessage`. На iOS `r46game` добавляется к `messageHandlers` WKWebView;
 * если объект не принимает свойство, `window.webkit` заменяется обёрткой с прежними обработчиками.
 *
 * @param {'ios'|'android'|string} os
 */
export function gameBridgeScript(os) {
  const post =
    'function (message) { var bridge = window.ReactNativeWebView; if (!bridge) return; ' +
    "bridge.postMessage(typeof message === 'string' ? message : JSON.stringify(message)); }"
  if (os === 'android') {
    return `(function () { window.R46GameAndroid = { postMessage: ${post} }; })(); true;`
  }
  return (
    '(function () { var handler = { postMessage: ' +
    post +
    ' }; var webkit = window.webkit; var handlers = webkit && webkit.messageHandlers; ' +
    "try { if (handlers) Object.defineProperty(handlers, 'r46game', { value: handler, configurable: true }); } catch (e) {} " +
    'if (handlers && handlers.r46game === handler) return; ' +
    'var wrapped = {}; if (handlers) { for (var key in handlers) wrapped[key] = handlers[key]; ' +
    "if (handlers.ReactNativeWebView) wrapped.ReactNativeWebView = handlers.ReactNativeWebView; } wrapped.r46game = handler; " +
    'try { window.webkit = { messageHandlers: wrapped }; } catch (e) {} })(); true;'
  )
}

/**
 * Можно ли WebView игры перейти по адресу (`onShouldStartLoadWithRequest`): документ игры — только
 * со своего origin; вложенные фреймы и `about:` — да; остальное не открывается (ссылки игра
 * открывает сообщением `open_link`).
 *
 * @param {string|null} origin origin игровой страницы
 * @param {{ url?: string, isTopFrame?: boolean }} request
 */
export function gameAllowsNavigation(origin, request) {
  const url = request && typeof request.url === 'string' ? request.url : ''
  if (request && request.isTopFrame === false) return true
  if (/^about:/i.test(url)) return true
  return !!origin && gameOrigin(url) === origin
}
