import { Linking, PermissionsAndroid, Platform, Share, Vibration } from 'react-native'
import { SDK_CDN_HOST } from '../../index'
import { appHostOf } from '../client'
import { DEBUG } from '../../MainSDK'
import { storiesDeviceId, storiesTestMode } from '../../components/widgets/storiesApiV3'
import { popupLanguage } from '../popupsV3/texts'
import { emitGameEvent } from '../sdkEvents'
import {
  GAMES_PAGE_PATH,
  GAME_SOURCES,
  GAME_VIBRATE_MAX_MS,
  gameMessage,
  gameOrigin,
  gamePageUrl,
  gameSafeLink,
  parseGameMessage,
} from './protocol'

/**
 * Контейнер игр (DEV-4968, порт `games/container.ts` JS SDK) без React: одна открытая игра на
 * процесс, её сессия (мост протокола) и хосты показа. Всё остальное игра делает сама: грузит
 * настройки, стартует попытку и получает приз с сервера (`api` — хост ЛК).
 *
 * WebView — react-native-webview, необязательная peer-зависимость, как react-native-video: без неё
 * `openGame` пишет ошибку в лог и ничего не открывает.
 *
 * Показ — хостом: слой `<SdkPopupOverlay>` (модалка поверх приложения) или хост внутри модалки
 * плеера сторис (игра с кнопки слайда встаёт поверх плеера). Рисует верхний смонтированный хост.
 */

let webViewModule
/** Компонент WebView из react-native-webview или `null`, если пакета нет. */
export function gameWebViewComponent() {
  if (webViewModule === undefined) {
    try {
      const module = require('react-native-webview')
      webViewModule = (module && (module.WebView || module.default)) || null
    } catch (error) {
      webViewModule = null
    }
  }
  return webViewModule
}

/** Тесты: другой модуль WebView (`null` — пакета нет), `undefined` — искать заново. */
export function setGameWebViewForTests(component) {
  webViewModule = component
}

/** Можно ли открыть игру: стоит react-native-webview. */
export const gamesAvailable = () => gameWebViewComponent() !== null

let cdnHost = null

/** CDN игровой страницы без схемы; по умолчанию — от хоста API SDK (`api.` → `cdn.`, `SDK_CDN_HOST`). */
export const gamesCdnHost = () => cdnHost || SDK_CDN_HOST

/** Свой CDN (`cdn.example.com`); пусто — по умолчанию. */
export function setGamesCdnHost(value) {
  const host = typeof value === 'string' ? value.trim().replace(/^https?:\/\//i, '').replace(/\/+$/, '') : ''
  cdnHost = host || null
}

const log = (message) => {
  if (DEBUG) console.log(`[Games] ${message}`)
}

// ---------------------------------------------------------------- хосты и текущая игра

/**
 * Модалка игры уходит с экрана столько мс; на iOS другую модалку до этого не показать (она не появится).
 * На Android окно игры снимается сразу — попапы ждут следующего шага цикла событий.
 */
export const GAME_MODAL_SETTLE = 600
const leaveSettle = () => (Platform.OS === 'ios' ? GAME_MODAL_SETTLE : 0)

/**
 * Сколько открывающаяся игра ждёт инициализации SDK и did, мс (как у Android и iOS). Дольше — открытие не
 * удалось: игра не открывается, попапы, которые её ждали, показываются.
 */
export const GAME_OPEN_WAIT_MS = 15000

let current = null
let openSeq = 0
let sessionSeq = 0
// Открытия, которые ждут did (игра уже держит попапы), и модалка закрытой игры, которая ещё уходит.
const opening = new Set()
let leavingTimer = null
const listeners = new Set()
const hosts = []

const notify = () => listeners.forEach((listener) => listener())

/**
 * Игра на экране: открывается (ждёт init SDK и did), открыта или её модалка ещё уходит. Пока так, попапы
 * v3 и старые in-app попапы не показываются, а ждут: поверх модалки игры их не видно (на iOS модалка
 * поверх чужой модалки не появляется вовсе), под игрой — тоже. Смену флага слышат `subscribeGames`.
 */
export const gameOnScreen = () => opening.size > 0 || current !== null || leavingTimer !== null

function startLeaving() {
  if (leavingTimer !== null) clearTimeout(leavingTimer)
  leavingTimer = setTimeout(() => {
    leavingTimer = null
    notify()
  }, leaveSettle())
}

/** Подписка хостов: `listener()` на каждое изменение игры или хостов. @returns отписка */
export function subscribeGames(listener) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

/** Открытая игра (сессия) или `null`. */
export const currentGame = () => current

/** Хост показа смонтирован. @returns отключение */
export function registerGameHost(token) {
  hosts.push(token)
  notify()
  return () => {
    const index = hosts.lastIndexOf(token)
    if (index !== -1) hosts.splice(index, 1)
    notify()
  }
}

/** Верхний хост — он и рисует игру. */
export const topGameHost = () => (hosts.length ? hosts[hosts.length - 1] : null)

// ---------------------------------------------------------------- возможности устройства

/**
 * Что контейнер умеет для игры. `motion` — нет: акселерометра в ядре React Native нет, а отдавать
 * его можно только без запроса разрешения (комментарий DEV-4968). Вибрация на Android — только с
 * разрешением `VIBRATE` в манифесте приложения (без него системный вызов падает).
 */
export async function gameCapabilities(os = Platform.OS) {
  let vibrate = os === 'ios'
  if (os === 'android') {
    try {
      vibrate = (await PermissionsAndroid.check('android.permission.VIBRATE')) === true
    } catch (error) {
      vibrate = false
    }
  }
  return { vibrate, share: true, open_link: true, motion: false }
}

/** Системные действия по сообщениям игры; тесты подменяют. */
export const gameDevice = {
  vibrate: (ms) => Vibration.vibrate(ms),
  share: (text, url) => Share.share(url ? { message: text ? `${text} ${url}` : url, url } : { message: text }),
  openLink: (url) => Linking.openURL(url),
}

// ---------------------------------------------------------------- сессия

/**
 * Сессия открытой игры: мост сообщений и колбэки в слушатель событий (`source: game`).
 *
 * @param {{ code: string, url: string, source: string, sourceId?: any, os: string, locale: string,
 *           capabilities?: () => Promise<object>, device?: object, onClose?: () => void }} options
 */
export function createGameSession(options) {
  const { code, url, source, os, locale } = options
  const sourceId = options.sourceId === undefined || options.sourceId === null ? null : options.sourceId
  const device = options.device || gameDevice
  const capabilities = options.capabilities || (() => gameCapabilities(os))
  const origin = gameOrigin(url)
  const id = ++sessionSeq
  let post = null
  let closed = false
  let ready = false
  const readyListeners = new Set()

  const emit = (type, params = {}) => emitGameEvent(code, type, { source, source_id: sourceId, ...params })

  const send = (message) => {
    if (!closed && post) post(message)
  }

  const session = {
    id,
    code,
    url,
    origin,
    source,
    sourceId,
    get closed() {
      return closed
    },
    /** Игра прислала `ready`: запасной крестик контейнера больше не нужен. */
    get ready() {
      return ready
    },
    onReady(listener) {
      readyListeners.add(listener)
      return () => readyListeners.delete(listener)
    },
    /** Отправка сообщений игре (`injectJavaScript` WebView). */
    attach(sender) {
      post = typeof sender === 'function' ? sender : null
    },
    /** Сообщение страницы. `pageUrl` — адрес документа: чужие страницы не слушаем. */
    receive(data, pageUrl) {
      if (closed) return
      if (pageUrl !== undefined && pageUrl !== null && gameOrigin(pageUrl) !== origin) return
      const message = parseGameMessage(data)
      if (!message) return
      const payload = message.payload
      switch (message.type) {
        case 'ready':
          ready = true
          readyListeners.forEach((listener) => listener())
          Promise.resolve()
            .then(capabilities)
            .catch(() => ({ vibrate: false, share: true, open_link: true, motion: false }))
            .then((caps) => send(gameMessage('init', { platform: os, capabilities: caps, locale })))
          break
        case 'started':
          emit('game_start', { session_id: payload.session_id })
          break
        case 'finished':
          emit('game_finish', {
            session_id: payload.session_id,
            won: payload.won,
            outcome: payload.outcome,
            value: payload.value,
            score: payload.score,
          })
          break
        case 'close':
          session.close()
          break
        case 'vibrate': {
          const ms = Math.min(Math.max(Number(payload.ms) || 0, 0), GAME_VIBRATE_MAX_MS)
          if (!ms) break
          Promise.resolve()
            .then(capabilities)
            .then((caps) => {
              if (caps && caps.vibrate && !closed) device.vibrate(ms)
            })
            .catch(() => {})
          break
        }
        case 'share': {
          const text = typeof payload.text === 'string' ? payload.text : ''
          const link = gameSafeLink(payload.url)
          if (!text && !link) break
          Promise.resolve()
            .then(() => device.share(text, link))
            .catch((error) => log(`share failed: ${(error && error.message) || error}`))
          break
        }
        case 'open_link': {
          const link = gameSafeLink(payload.url)
          if (!link) break
          Promise.resolve()
            .then(() => device.openLink(link))
            .catch((error) => log(`cannot open ${link}: ${(error && error.message) || error}`))
          break
        }
        // `motion_subscribe` — без ответа: `motion` в init не заявлен, игра показывает запасной вариант.
        default:
          break
      }
    },
    /** Закрыть: крестик, «назад», `close` игры, новая игра. Колбэк `game_close`, затем `onClose`. */
    close() {
      if (closed) return
      closed = true
      post = null
      if (current === session) {
        current = null
        startLeaving()
        notify()
      }
      emit('game_close')
      if (options.onClose) {
        try {
          options.onClose()
        } catch (error) {
          log(`onClose failed: ${(error && error.message) || error}`)
        }
      }
    },
  }
  return session
}

// ---------------------------------------------------------------- открытие

const text = (value) => (value === undefined || value === null ? '' : String(value))

/**
 * Открывает игру по коду поверх текущего экрана. Новая игра закрывает прежнюю. `true` — игра
 * открыта; `false` — нет кода, нет react-native-webview, нет хоста показа, init SDK и did не пришли за
 * `GAME_OPEN_WAIT_MS`, пока ждали — открыли другую игру или отменили открытие через `closeGame`.
 *
 * `onShown(shown)` — чем кончилось открытие: `true` — игра на экране, `false` — открыть её не вышло.
 * Отменённое (`closeGame`) или заменённое другой игрой открытие его не зовёт.
 *
 * @param {object} sdk инстанс SDK (магазин, did, сеанс, тестовый режим)
 * @param {string} code код игры
 * @param {{ source?: 'story'|'popup'|'sdk', sourceId?: string|number|null, apiHost?: string|null,
 *           onClose?: () => void, onShown?: (shown: boolean) => void }} [options] `apiHost` — хост ЛК
 *   без схемы; по умолчанию — хост ЛК магазина (`appDomain` или по хосту API SDK)
 * @returns {Promise<boolean>}
 */
export async function openGame(sdk, code, options = {}) {
  const shown = (value) => {
    if (typeof options.onShown !== 'function') return
    try {
      options.onShown(value)
    } catch (error) {
      log(`onShown failed: ${(error && error.message) || error}`)
    }
  }
  const gameCode = typeof code === 'string' ? code.trim() : ''
  if (!gameCode) {
    console.warn('[Games] open: a game code is required')
    shown(false)
    return false
  }
  if (!gamesAvailable()) {
    console.error(`[Games] game ${gameCode} is not opened: install react-native-webview (an optional peer dependency of the SDK)`)
    shown(false)
    return false
  }
  if (!sdk || typeof sdk !== 'object') {
    console.error(`[Games] game ${gameCode} is not opened: no SDK instance`)
    shown(false)
    return false
  }
  if (!topGameHost()) {
    console.error(`[Games] game ${gameCode} is not opened: mount <SdkPopupOverlay /> at the root of the app`)
    shown(false)
    return false
  }
  const seq = ++openSeq
  // С этой минуты игра держит попапы — и пока ждёт did.
  const token = {}
  opening.add(token)
  notify()
  try {
    return await startGame(sdk, gameCode, options, seq, shown)
  } finally {
    if (opening.delete(token)) notify()
  }
}

/** Тело `openGame` после проверок: did (не дольше `GAME_OPEN_WAIT_MS`), адрес, сессия. */
async function startGame(sdk, gameCode, options, seq, shown) {
  let timer = null
  const late = {}
  let did = ''
  try {
    did = await Promise.race([
      storiesDeviceId(sdk),
      new Promise((resolve) => {
        timer = setTimeout(() => resolve(late), GAME_OPEN_WAIT_MS)
      }),
    ])
  } catch (error) {
    did = ''
  } finally {
    clearTimeout(timer)
  }
  if (seq !== openSeq) return false
  if (did === late) {
    console.error(`[Games] game ${gameCode} is not opened: the SDK did not initialize in ${GAME_OPEN_WAIT_MS / 1000} s`)
    shown(false)
    return false
  }
  if (!topGameHost()) {
    shown(false)
    return false
  }
  const source = GAME_SOURCES.indexOf(options.source) === -1 ? 'sdk' : options.source
  const apiHost = text(options.apiHost).trim().replace(/^https?:\/\//i, '').replace(/\/+$/, '') || appHostOf(sdk.shop_id)
  const os = Platform.OS === 'android' ? 'android' : 'ios'
  const locale = popupLanguage()
  const url = gamePageUrl(`https://${gamesCdnHost()}${GAMES_PAGE_PATH}`, {
    shopId: text(sdk.shop_id),
    did: text(did),
    sid: text(sdk.userSeance),
    code: gameCode,
    api: `https://${apiHost}`,
    source,
    sourceId: options.sourceId,
    testMode: storiesTestMode(sdk),
    platform: os,
    lang: locale,
  })
  if (current) current.close()
  // onClose может синхронно отменить открытие, открыть другую игру или удалить хост.
  if (seq !== openSeq) return false
  if (!topGameHost()) {
    shown(false)
    return false
  }
  const session = createGameSession({ code: gameCode, url, source, sourceId: options.sourceId, os, locale, onClose: options.onClose })
  current = session
  notify()
  emitGameEvent(gameCode, 'game_open', { source, source_id: session.sourceId })
  log(`game ${gameCode} opened (${source})`)
  shown(true)
  return true
}

/** Закрыть открытую игру и отменить ожидающее открытие. `true` — была открыта. */
export function closeGame() {
  openSeq += 1
  if (!current) return false
  current.close()
  return true
}

/** Тесты: закрыть всё без событий и забыть хосты. */
export function resetGamesForTests() {
  current = null
  openSeq += 1
  opening.clear()
  if (leavingTimer !== null) clearTimeout(leavingTimer)
  leavingTimer = null
  hosts.length = 0
  cdnHost = null
  notify()
}
