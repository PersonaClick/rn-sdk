import { registerOverlayLayer } from '../../components/Popup/overlayLayers'
import GamesLayer from '../../components/Games/GameContainer'
import { awaitInstance, isAmbiguousDefault } from '../facade/facade'
import { closeGame, currentGame, gamesAvailable, gamesCdnHost, openGame, setGamesCdnHost } from './container'

/**
 * Игры (DEV-4968): `Games.open(code)` из `@personaClick/react-native-sdk/ui`. Игра — HTML5-страница на
 * CDN, SDK открывает её во весь экран в WebView (react-native-webview — необязательная
 * peer-зависимость) слоем `<SdkPopupOverlay>`. Колбэки — в `SdkEvents.on('game', …)`.
 *
 * ```js
 * Games.open('wheel')                       // единственный магазин
 * Games.open('wheel', { shopId: 'abc' })    // один из нескольких
 * ```
 */

// Слой регистрируется вместе с модулем: игра с кнопки сторис или попапа рисуется без вызова Games.
registerOverlayLayer('games', GamesLayer)

/** Инстанс SDK вызова: `sdk`, иначе по `shopId` (или единственный магазин). */
function resolveSdk(options) {
  if (options.sdk) return Promise.resolve(options.sdk)
  const shopId = options.shopId === undefined ? null : options.shopId
  if (isAmbiguousDefault(shopId)) {
    console.error('[Games] open: several shops are registered — pass shopId or sdk')
    return Promise.resolve(null)
  }
  return new Promise((resolve) => awaitInstance(shopId, resolve))
}

export { openGame, closeGame, gamesAvailable }

export const Games = Object.freeze({
  /**
   * Открыть игру по коду поверх текущего экрана (`source=sdk`), например по своему диплинку.
   * Промис — `true`, если игра открыта.
   */
  open(code, options = {}) {
    const own = options && typeof options === 'object' ? options : {}
    return resolveSdk(own).then((sdk) =>
      sdk ? openGame(sdk, code, { source: 'sdk', sourceId: own.sourceId, apiHost: own.apiHost, onClose: own.onClose }) : false,
    )
  },
  /** Закрыть открытую игру; `true` — была открыта. */
  close: () => closeGame(),
  /** Открыта ли игра. */
  get isOpen() {
    return currentGame() !== null
  },
  /** Стоит ли react-native-webview: без него игры не открываются. */
  get isAvailable() {
    return gamesAvailable()
  },
  /** CDN игровой страницы без схемы; по умолчанию — по хосту API SDK (`cdn.personaClick.ru`). */
  get cdnHost() {
    return gamesCdnHost()
  },
  set cdnHost(value) {
    setGamesCdnHost(value)
  },
})
