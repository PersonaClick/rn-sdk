import { AppState, Linking, Platform } from 'react-native'
import { registerOverlayLayer } from '../../components/Popup/overlayLayers'
import PopupV3Layer from '../../components/PopupsV3/PopupV3Layer'
import { normalizeStoriesApiV3Domain } from '../../components/widgets/storiesApiV3'
import { DEBUG } from '../../MainSDK'
import { SDK_API_URL } from '../../index'
import { appHostOfApi } from '../client'
import { createPopupActions } from './actions'
import { createPopupsV3Api, fetchPopupPromoCode } from './api'
import { popupStream } from './attribution'
import { createPopupPreloader } from './preload'
import { createPopupsV3Engine } from './engine'
import { createPopupShowStore } from './frequency'
import { canPresentPopupV3, dismissPopupV3, popupsHeldByGame, presentPopupV3, subscribeGameRelease } from './presenter'
import { popupTexts } from './texts'
import { gamesAvailable, openGame } from '../games'

/**
 * Попапы v3 (документ design нового конструктора, рендер на JS):
 * `PersonalizationPopups.of(sdk)` из `@personaClick/react-native-sdk/ui` (прежний вход `internal/v3` — алиас).
 * Движок спит, пока хост его не включил.
 *
 * ```js
 * const popups = PersonalizationPopups.of(sdk)
 * popups.enabled = true          // без этого — ни одного запроса
 * popups.screenOpened('product') // коды экранов — те, что маркетолог пишет в target_screens
 * popups.show(512)               // ручной показ
 * ```
 *
 * Показ — слоем `<SdkPopupOverlay>` (тот же хост, что у in-app попапов): без него попап не
 * показывается.
 */

/**
 * Хост ЛК по умолчанию (API v3): хост API с `app.` вместо `api.`. Собирается из адреса API, а не пишется
 * строкой: сборка для другого домена переписывает адрес API целиком, и хост ЛК следует за ним.
 */
export const defaultPopupsV3AppHost = () => appHostOfApi(SDK_API_URL)

/**
 * iOS: модалка игры (и пустая модалка попапа под ней) уходит с экрана столько мс — попапы ждут их ухода.
 */
export { GAME_MODAL_SETTLE as POPUP_GAME_MODAL_SETTLE } from '../games/container'

const controllers = new WeakMap()
// Картинки попапов — одна память загрузок на процесс (кеш картинок платформы общий).
const preloader = createPopupPreloader()

const log = (message, debug) => {
  if (debug || DEBUG) console.log(`[Popups v3] ${message}`)
}

/** Ждёт init SDK — в той же очереди команд, что и остальные запросы SDK. */
const whenInitialized = (sdk) =>
  new Promise((resolve) => {
    if (typeof sdk.push === 'function') sdk.push(resolve)
    else resolve()
  })

function createController(sdk) {
  let appHost = defaultPopupsV3AppHost()
  let linkHandler = null
  let productHandler = null
  const owner = typeof sdk.shop_id === 'string' ? sdk.shop_id : String(sdk.shop_id)
  const sid = () => (typeof sdk.userSeance === 'string' ? sdk.userSeance : '')
  const identity = async () => {
    const did = sdk.deviceId || (typeof sdk.getDeviceId === 'function' ? await sdk.getDeviceId() : '') || ''
    return { shopId: sdk.shop_id, did, sid: sid() }
  }
  let engine = null
  const api = createPopupsV3Api({
    host: () => appHost,
    identity,
    testMode: () => engine.testMode,
    debug: () => engine.debug,
    log: (message) => log(message, engine.debug),
    stream: () => popupStream(sdk),
  })
  // `true` — ссылку обработал хук хоста (движок закроет попап), `false` — она ушла системе.
  const openLink = (url) => {
    try {
      if (linkHandler && linkHandler(url) === true) return true
    } catch (error) {
      log(`link handler failed: ${(error && error.message) || error}`, true)
    }
    Linking.openURL(url).catch((error) => log(`cannot open ${url}: ${(error && error.message) || error}`, engine.debug))
    return false
  }
  const openProduct = (product) => {
    if (!productHandler) return false
    try {
      return productHandler(product) === true
    } catch (error) {
      log(`product handler failed: ${(error && error.message) || error}`, true)
      return false
    }
  }
  // Игра кнопки попапа (DEV-4968): открывается сразу — в модалке попапа, если она есть (на iOS модалка
  // встаёт только поверх модалки, внутри которой нарисована); попап закрывается, когда игра на экране
  // (`onShown`), его пустая модалка остаётся под игрой (presenter).
  const startGame = (code, { source, sourceId, onShown }) => {
    if (!gamesAvailable()) {
      log(`game ${code}: react-native-webview is not installed, the button follows its link`, true)
      return false
    }
    openGame(sdk, code, { source, sourceId, apiHost: appHost, onShown })
    return true
  }
  engine = createPopupsV3Engine({
    owner,
    sdk,
    api,
    store: createPopupShowStore(owner),
    presenter: {
      canPresent: (popup) => canPresentPopupV3(popup, owner),
      present: presentPopupV3,
      dismiss: dismissPopupV3,
    },
    identitySid: sid,
    flag: () => sdk._popupsV3Flag === true,
    initialized: () => sdk.initialized === true && !!appHost,
    whenInitialized: () => whenInitialized(sdk),
    fetchPromoCode: (listId) => fetchPopupPromoCode(sdk.shop_id, listId),
    actions: createPopupActions(sdk, () => appHost),
    openLink,
    openProduct,
    openGame: startGame,
    gameOnScreen: popupsHeldByGame,
    preloader,
    autoPresentationDisabled: () =>
      typeof sdk.popupPresentationDelegate === 'function' || sdk.enableAutoPopupPresentation === false,
    os: Platform.OS,
    texts: popupTexts(),
    log,
  })
  // Хуки MainSDK (флаг /init, кастомные события, смена контекста) зовут движок по этой ссылке.
  sdk._popupsV3 = engine
  // Игра отпустила экран: отложенные до неё попапы и очередь слотов.
  subscribeGameRelease(() => engine.onGameClosed())
  try {
    AppState.addEventListener('change', (state) => engine.onAppState(state))
  } catch (error) {
    // Без событий окна таймеры не сбрасываются в фоне.
  }

  return {
    /** Включение хостом; без него движок не шлёт ни одного запроса. */
    get enabled() {
      return engine.enabled
    },
    set enabled(value) {
      engine.enabled = value
    },
    /** Не ждать флага `popups_v3` из `/init` (демо, проверка до публикации). */
    get ignoreInitFlag() {
      return engine.ignoreInitFlag
    },
    set ignoreInitFlag(value) {
      engine.ignoreInitFlag = value
    },
    /** Тестовый режим: `testmode=true` в списке, ручном показе и `/init`; частота не пишется. */
    get testMode() {
      return engine.testMode
    },
    set testMode(value) {
      engine.testMode = value
    },
    /** `debug=1` в списке и решения движка в лог. */
    get debug() {
      return engine.debug
    },
    set debug(value) {
      engine.debug = value
    },
    /** Хост ЛК без схемы (`app.personaClick.ru`); `null` — попапы молчат. */
    get appHost() {
      return appHost
    },
    set appHost(value) {
      appHost = normalizeStoriesApiV3Domain(value)
      engine.onInit()
    },
    /**
     * Свой обработчик ссылок попапа (после события `click`): вернул `true` — хост обработал ссылку
     * сам, попап закрывается без `close`; иначе (или исключение) — открывает система, попап остаётся.
     */
    get onLink() {
      return linkHandler
    },
    set onLink(handler) {
      linkHandler = typeof handler === 'function' ? handler : null
    },
    /**
     * Нажатие на товар ленты рекомендаций: вернул `true` — хост открыл товар сам, попап
     * закрывается; иначе — ссылка товара (`deeplink`, затем `url`), как любая ссылка попапа.
     */
    get onProductClick() {
      return productHandler
    },
    set onProductClick(handler) {
      productHandler = typeof handler === 'function' ? handler : null
    },
    screenOpened: (name) => engine.screenOpened(name),
    show: (id) => engine.show(id),
  }
}

/** Попапы v3 инстанса SDK (один контроллер на инстанс); регистрирует слой показа. */
export function popupsV3Of(sdk) {
  if (!sdk || typeof sdk !== 'object') throw new Error('PersonalizationPopups.of: an SDK instance is required')
  let controller = controllers.get(sdk)
  if (!controller) {
    registerOverlayLayer('popupsV3', PopupV3Layer)
    controller = createController(sdk)
    controllers.set(sdk, controller)
  }
  return controller
}

export const PersonalizationPopups = Object.freeze({ of: popupsV3Of })
