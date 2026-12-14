import { Platform } from 'react-native'
import {
  GAMES_PAGE_PATH,
  gameAllowsNavigation,
  gameBridgeScript,
  gameMessage,
  gameOrigin,
  gamePageUrl,
  gameReceiveScript,
  gameSafeLink,
  parseGameMessage,
} from '../lib/games/protocol'
import {
  closeGame,
  GAME_MODAL_SETTLE,
  GAME_OPEN_WAIT_MS,
  createGameSession,
  currentGame,
  gameCapabilities,
  gameOnScreen,
  gamesCdnHost,
  openGame,
  registerGameHost,
  resetGamesForTests,
  setGameWebViewForTests,
  setGamesCdnHost,
  topGameHost,
} from '../lib/games/container'
import { Games } from '../lib/games'
import { SDK_CDN_HOST } from '../index'
import { SdkEvents, resetSdkEventListeners } from '../lib/sdkEvents'
import { storyGameCode } from '../components/design-system/storySupport'
import { normalizePopupElement } from '../lib/popupsV3/design'
import { popupTexts } from '../lib/popupsV3/texts'

// Игры (DEV-4968): протокол страницы, мост сообщений, открытие и колбэки в слушатель событий.
// Контракт — dashboard-v8 docs/architecture/games/README.md, эталон — games/container.ts JS SDK.

const flush = () => new Promise((resolve) => setImmediate(resolve))

// Hosts of the cluster are built from the API's address, as `predict.test.js` does: a build for another domain
// rewrites that address whole, and the expectations follow it.
const API_URL = 'https://api.personaclick.com/'
const CDN_HOST = API_URL.replace(/^https:\/\/api\./, 'cdn.').replace(/\/$/, '')
const APP_HOST = API_URL.replace(/^https:\/\/api\./, 'app.').replace(/\/$/, '')

const events = []
beforeEach(() => {
  events.length = 0
  SdkEvents.on('game', (event) => events.push(event))
})
afterEach(() => {
  resetSdkEventListeners()
  resetGamesForTests()
  setGameWebViewForTests(undefined)
})

describe('Games — protocol', () => {
  test('the page address: parameters in the hash, in the order of the JS SDK', () => {
    const url = gamePageUrl('https://cdn.personaClick.ru/games/index.html', {
      shopId: 's1',
      did: 'd 1',
      sid: 'x1',
      code: 'wheel',
      api: 'https://app.personaClick.ru',
      source: 'story',
      sourceId: 7,
      testMode: true,
      platform: 'ios',
      lang: 'ru',
    })
    expect(url).toBe(
      'https://cdn.personaClick.ru/games/index.html#shop_id=s1&did=d%201&sid=x1&code=wheel&api=https%3A%2F%2Fapp.personaClick.ru&source=story&platform=ios&source_id=7&testmode=1&lang=ru',
    )
    const plain = gamePageUrl('https://c/games/index.html', { shopId: 's', did: 'd', sid: 'x', code: 'c', api: 'https://a', source: 'sdk', sourceId: null, platform: 'android' })
    expect(plain).toBe('https://c/games/index.html#shop_id=s&did=d&sid=x&code=c&api=https%3A%2F%2Fa&source=sdk&platform=android')
  })

  test('messages: { r46_game: 1, type, payload }; a string is parsed, anything else is not a message', () => {
    expect(gameMessage('init', { a: 1 })).toEqual({ r46_game: 1, type: 'init', payload: { a: 1 } })
    expect(gameMessage('close')).toEqual({ r46_game: 1, type: 'close' })
    expect(parseGameMessage('{"r46_game":1,"type":"started","payload":{"session_id":"u"}}')).toEqual({ type: 'started', payload: { session_id: 'u' } })
    expect(parseGameMessage({ r46_game: 1, type: 'ready' })).toEqual({ type: 'ready', payload: {} })
    expect(parseGameMessage({ r46_game: 2, type: 'ready' })).toBeNull()
    expect(parseGameMessage('not json')).toBeNull()
    expect(parseGameMessage({ type: 'ready' })).toBeNull()
  })

  test('to the game — window.r46GameHost.receive(<json>)', () => {
    expect(gameReceiveScript(gameMessage('init', { platform: 'ios' }))).toBe(
      'window.r46GameHost && window.r46GameHost.receive({"r46_game":1,"type":"init","payload":{"platform":"ios"}}); true;',
    )
  })

  test('from the game — the bridges the page knows over ReactNativeWebView', () => {
    const posted = []
    const run = (script, win) => new Function('window', script)(win) // eslint-disable-line no-new-func
    const android = { ReactNativeWebView: { postMessage: (data) => posted.push(data) } }
    run(gameBridgeScript('android'), android)
    android.R46GameAndroid.postMessage('{"r46_game":1,"type":"ready"}')
    const handlers = { ReactNativeWebView: { postMessage: () => {} } }
    const ios = { ReactNativeWebView: { postMessage: (data) => posted.push(data) }, webkit: { messageHandlers: handlers } }
    run(gameBridgeScript('ios'), ios)
    ios.webkit.messageHandlers.r46game.postMessage({ r46_game: 1, type: 'close' })
    expect(ios.webkit.messageHandlers.ReactNativeWebView).toBe(handlers.ReactNativeWebView)
    // Объект не принимает свойство — window.webkit заменяется обёрткой с прежними обработчиками.
    const frozen = Object.freeze({ ReactNativeWebView: { postMessage: () => {} } })
    const strict = { ReactNativeWebView: { postMessage: (data) => posted.push(data) }, webkit: { messageHandlers: frozen } }
    run(gameBridgeScript('ios'), strict)
    strict.webkit.messageHandlers.r46game.postMessage({ r46_game: 1, type: 'started' })
    expect(strict.webkit.messageHandlers.ReactNativeWebView).toBe(frozen.ReactNativeWebView)
    expect(posted).toEqual(['{"r46_game":1,"type":"ready"}', '{"r46_game":1,"type":"close"}', '{"r46_game":1,"type":"started"}'])
  })

  test('links of the game: http(s) only; the page stays on its origin', () => {
    expect(gameSafeLink('https://shop.ru/a')).toBe('https://shop.ru/a')
    expect(gameSafeLink('http://shop.ru')).toBe('http://shop.ru')
    ;['javascript:alert(1)', 'myapp://x', '', null, 5, 'https://'].forEach((value) => expect(gameSafeLink(value)).toBeNull())
    const origin = gameOrigin(`https://${CDN_HOST.replace(/^cdn\./, 'CDN.')}/games/index.html#a=1`)
    expect(origin).toBe(`https://${CDN_HOST}`)
    expect(gameAllowsNavigation(origin, { url: `https://${CDN_HOST}/games/index.html#x`, isTopFrame: true })).toBe(true)
    expect(gameAllowsNavigation(origin, { url: 'https://evil.example/', isTopFrame: true })).toBe(false)
    expect(gameAllowsNavigation(origin, { url: 'tel:123' })).toBe(false)
    expect(gameAllowsNavigation(origin, { url: 'about:blank' })).toBe(true)
    expect(gameAllowsNavigation(origin, { url: 'https://frame.example/', isTopFrame: false })).toBe(true)
  })
})

describe('Games — the bridge of an open game', () => {
  const session = (extra = {}) => {
    const device = { vibrate: jest.fn(), share: jest.fn(() => Promise.resolve()), openLink: jest.fn(() => Promise.resolve()) }
    const posted = []
    const onClose = jest.fn()
    const game = createGameSession({
      code: 'wheel',
      url: 'https://cdn.personaClick.ru/games/index.html#code=wheel',
      source: 'story',
      sourceId: 42,
      os: 'ios',
      locale: 'ru',
      capabilities: () => Promise.resolve({ vibrate: true, share: true, open_link: true, motion: false }),
      device,
      onClose,
      ...extra,
    })
    game.attach((message) => posted.push(message))
    return { game, device, posted, onClose }
  }
  const PAGE = 'https://cdn.personaClick.ru/games/index.html#code=wheel'
  const msg = (type, payload) => JSON.stringify(gameMessage(type, payload))

  test('ready → init { platform, capabilities, locale }; the fallback close is no longer needed', async () => {
    const { game, posted } = session()
    const ready = jest.fn()
    game.onReady(ready)
    expect(game.ready).toBe(false)
    game.receive(msg('ready'), PAGE)
    await flush()
    expect(game.ready).toBe(true)
    expect(ready).toHaveBeenCalledTimes(1)
    expect(posted).toEqual([
      { r46_game: 1, type: 'init', payload: { platform: 'ios', capabilities: { vibrate: true, share: true, open_link: true, motion: false }, locale: 'ru' } },
    ])
  })

  test('started / finished / close → game_start, game_finish, game_close with source and source_id', async () => {
    const { game, onClose } = session()
    game.receive(msg('started', { session_id: 'u1' }), PAGE)
    game.receive(msg('finished', { session_id: 'u1', won: false, outcome: { id: 'o', name: 'Пусто', type: 'none' }, value: null, score: 0 }), PAGE)
    game.receive(msg('close'), PAGE)
    game.receive(msg('close'), PAGE)
    expect(events).toEqual([
      { source: 'game', type: 'game_start', block_id: null, campaign_id: 'wheel', slide_id: null, params: { source: 'story', source_id: 42, session_id: 'u1' } },
      {
        source: 'game',
        type: 'game_finish',
        block_id: null,
        campaign_id: 'wheel',
        slide_id: null,
        params: { source: 'story', source_id: 42, session_id: 'u1', won: false, outcome: { id: 'o', name: 'Пусто', type: 'none' }, score: 0 },
      },
      { source: 'game', type: 'game_close', block_id: null, campaign_id: 'wheel', slide_id: null, params: { source: 'story', source_id: 42 } },
    ])
    expect(onClose).toHaveBeenCalledTimes(1)
    expect(game.closed).toBe(true)
  })

  test('vibrate (clamped to 1000 ms), share, open_link — http(s) only; motion is not offered', async () => {
    const { game, device, posted } = session()
    game.receive(msg('vibrate', { ms: 5000 }), PAGE)
    game.receive(msg('vibrate', { ms: 0 }), PAGE)
    game.receive(msg('share', { text: 'Я выиграл', url: 'https://shop.ru' }), PAGE)
    game.receive(msg('share', { text: '', url: 'javascript:1' }), PAGE)
    game.receive(msg('open_link', { url: 'https://shop.ru/p' }), PAGE)
    game.receive(msg('open_link', { url: 'myapp://p' }), PAGE)
    game.receive(msg('motion_subscribe'), PAGE)
    await flush()
    expect(device.vibrate.mock.calls).toEqual([[1000]])
    expect(device.share.mock.calls).toEqual([['Я выиграл', 'https://shop.ru']])
    expect(device.openLink.mock.calls).toEqual([['https://shop.ru/p']])
    expect(posted).toEqual([])
  })

  test('no vibration without the capability; messages of another page or after the close are ignored', async () => {
    const { game, device } = session({ capabilities: () => Promise.resolve({ vibrate: false, share: true, open_link: true, motion: false }) })
    game.receive(msg('vibrate', { ms: 100 }), PAGE)
    game.receive(msg('started', { session_id: 'x' }), 'https://evil.example/games/index.html')
    await flush()
    expect(device.vibrate).not.toHaveBeenCalled()
    expect(events).toEqual([])
    game.close()
    game.receive(msg('started', { session_id: 'y' }), PAGE)
    expect(events.map((event) => event.type)).toEqual(['game_close'])
  })

  test('capabilities: vibration on Android only with the VIBRATE permission', async () => {
    const { PermissionsAndroid } = require('react-native')
    const check = jest.spyOn(PermissionsAndroid, 'check')
    check.mockResolvedValueOnce(true)
    expect(await gameCapabilities('android')).toEqual({ vibrate: true, share: true, open_link: true, motion: false })
    check.mockResolvedValueOnce(false)
    expect((await gameCapabilities('android')).vibrate).toBe(false)
    check.mockRejectedValueOnce(new Error('no'))
    expect((await gameCapabilities('android')).vibrate).toBe(false)
    expect(await gameCapabilities('ios')).toEqual({ vibrate: true, share: true, open_link: true, motion: false })
    check.mockRestore()
  })
})

describe('Games — open', () => {
  const sdk = (extra = {}) => ({ shop_id: 'shop1', userSeance: 'sid1', push: (fn) => fn(), getDeviceId: () => Promise.resolve('did1'), ...extra })
  const WebView = () => null

  test('without react-native-webview: an error in the log, nothing opens', async () => {
    setGameWebViewForTests(null)
    const host = registerGameHost({})
    const error = jest.spyOn(console, 'error').mockImplementation(() => {})
    expect(await openGame(sdk(), 'wheel')).toBe(false)
    expect(error.mock.calls[0][0]).toMatch(/react-native-webview/)
    expect(currentGame()).toBeNull()
    expect(events).toEqual([])
    expect(Games.isAvailable).toBe(false)
    error.mockRestore()
    host()
  })

  test('without a mounted host or a code — nothing opens', async () => {
    setGameWebViewForTests(WebView)
    const error = jest.spyOn(console, 'error').mockImplementation(() => {})
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {})
    expect(await openGame(sdk(), 'wheel')).toBe(false)
    expect(error.mock.calls[0][0]).toMatch(/SdkPopupOverlay/)
    registerGameHost({})
    expect(await openGame(sdk(), '  ')).toBe(false)
    expect(currentGame()).toBeNull()
    error.mockRestore()
    warn.mockRestore()
  })

  test('the address: CDN from the API host, api — the dashboard host, identity after init, test mode', async () => {
    setGameWebViewForTests(WebView)
    registerGameHost({})
    expect(SDK_CDN_HOST).toBe(CDN_HOST)
    expect(gamesCdnHost()).toBe(CDN_HOST)
    const queued = []
    const instance = sdk({ push: (fn) => queued.push(fn), _popupsV3: { testMode: true } })
    const opened = openGame(instance, ' wheel ', { source: 'story', sourceId: 5, apiHost: 'https://app.example.com/' })
    await flush()
    expect(currentGame()).toBeNull() // ждёт init SDK
    queued.forEach((fn) => fn())
    expect(await opened).toBe(true)
    const game = currentGame()
    expect(game.url).toBe(
      `https://${CDN_HOST}${GAMES_PAGE_PATH}#shop_id=shop1&did=did1&sid=sid1&code=wheel&api=https%3A%2F%2Fapp.example.com&source=story&platform=${Platform.OS}&source_id=5&testmode=1&lang=en`,
    )
    expect(events).toEqual([
      { source: 'game', type: 'game_open', block_id: null, campaign_id: 'wheel', slide_id: null, params: { source: 'story', source_id: 5 } },
    ])
  })

  test('Games.open: source=sdk, the dashboard host of the shop; one game at a time; Games.close', async () => {
    setGameWebViewForTests(WebView)
    registerGameHost({})
    const first = jest.fn()
    expect(await Games.open('wheel', { sdk: sdk(), onClose: first })).toBe(true)
    expect(currentGame().url).toContain(`api=${encodeURIComponent(`https://${APP_HOST}`)}&source=sdk&`)
    expect(currentGame().url).not.toContain('source_id')
    expect(Games.isOpen).toBe(true)
    expect(await Games.open('box', { sdk: sdk() })).toBe(true)
    expect(first).toHaveBeenCalledTimes(1)
    expect(currentGame().code).toBe('box')
    expect(events.map((event) => [event.type, event.campaign_id])).toEqual([
      ['game_open', 'wheel'],
      ['game_close', 'wheel'],
      ['game_open', 'box'],
    ])
    expect(Games.close()).toBe(true)
    expect(Games.close()).toBe(false)
    expect(closeGame()).toBe(false)
    expect(Games.isOpen).toBe(false)
  })

  test.each([false, true])('close cancels a pending open (current game: %s)', async (hasCurrent) => {
    setGameWebViewForTests(WebView)
    registerGameHost({})
    if (hasCurrent) expect(await openGame(sdk(), 'wheel')).toBe(true)
    const queued = []
    const pending = openGame(sdk({ push: (fn) => queued.push(fn) }), 'box')
    expect(closeGame()).toBe(hasCurrent)
    queued.forEach((fn) => fn())
    expect(await pending).toBe(false)
    expect(currentGame()).toBeNull()
    expect(events.map((event) => event.type)).toEqual(hasCurrent ? ['game_open', 'game_close'] : [])
    expect(await openGame(sdk(), 'new')).toBe(true)
  })

  test('the last host unmounts while waiting for identity — nothing opens', async () => {
    setGameWebViewForTests(WebView)
    const off = registerGameHost({})
    const queued = []
    const pending = openGame(sdk({ push: (fn) => queued.push(fn) }), 'wheel')
    off()
    queued.forEach((fn) => fn())
    expect(await pending).toBe(false)
    expect(currentGame()).toBeNull()
    expect(events).toEqual([])
  })

  test('a remaining host can draw the game after the top host unmounts', async () => {
    setGameWebViewForTests(WebView)
    const root = {}
    registerGameHost(root)
    const off = registerGameHost({})
    const queued = []
    const pending = openGame(sdk({ push: (fn) => queued.push(fn) }), 'wheel')
    off()
    queued.forEach((fn) => fn())
    expect(await pending).toBe(true)
    expect(topGameHost()).toBe(root)
    expect(currentGame().code).toBe('wheel')
  })

  test('onClose can cancel the replacement game', async () => {
    setGameWebViewForTests(WebView)
    registerGameHost({})
    expect(await openGame(sdk(), 'wheel', { onClose: () => Games.close() })).toBe(true)
    expect(await openGame(sdk(), 'box')).toBe(false)
    expect(currentGame()).toBeNull()
    expect(events.map((event) => event.type)).toEqual(['game_open', 'game_close'])
  })

  test('onClose can open another game instead of the replacement', async () => {
    setGameWebViewForTests(WebView)
    registerGameHost({})
    let nested
    const onClose = () => {
      nested = openGame(sdk(), 'new')
    }
    expect(await openGame(sdk(), 'wheel', { onClose })).toBe(true)
    expect(await openGame(sdk(), 'box')).toBe(false)
    expect(await nested).toBe(true)
    expect(currentGame().code).toBe('new')
    expect(events.map((event) => [event.type, event.campaign_id])).toEqual([
      ['game_open', 'wheel'],
      ['game_close', 'wheel'],
      ['game_open', 'new'],
    ])
  })

  test('onClose can unmount the last host before the replacement opens', async () => {
    setGameWebViewForTests(WebView)
    const off = registerGameHost({})
    expect(await openGame(sdk(), 'wheel', { onClose: off })).toBe(true)
    expect(await openGame(sdk(), 'box')).toBe(false)
    expect(currentGame()).toBeNull()
    expect(events.map((event) => event.type)).toEqual(['game_open', 'game_close'])
  })

  test('own CDN host; the topmost mounted host draws the game', () => {
    setGamesCdnHost('https://static.example.com/')
    expect(Games.cdnHost).toBe('static.example.com')
    Games.cdnHost = ''
    expect(Games.cdnHost).toBe(CDN_HOST)
    const root = {}
    const nested = {}
    const offRoot = registerGameHost(root)
    const offNested = registerGameHost(nested)
    expect(topGameHost()).toBe(nested)
    offNested()
    expect(topGameHost()).toBe(root)
    offRoot()
    expect(topGameHost()).toBeNull()
  })
})

describe('Games — on the screen and the outcome of an opening', () => {
  const sdk = (extra = {}) => ({ shop_id: 'shop1', userSeance: 'sid1', push: (fn) => fn(), getDeviceId: () => Promise.resolve('did1'), ...extra })
  const WebView = () => null

  afterEach(() => {
    jest.useRealTimers()
  })

  test.each([
    ['ios', GAME_MODAL_SETTLE],
    ['android', 0],
  ])('%s: on the screen from the opening (waiting for did) until its modal is gone (%i ms after close)', async (os, settle) => {
    jest.replaceProperty(Platform, 'OS', os)
    jest.useFakeTimers()
    setGameWebViewForTests(WebView)
    registerGameHost({})
    const changes = []
    const off = require('../lib/games/container').subscribeGames(() => changes.push(gameOnScreen()))
    expect(gameOnScreen()).toBe(false)
    const queued = []
    const opened = openGame(sdk({ push: (fn) => queued.push(fn) }), 'wheel')
    expect(gameOnScreen()).toBe(true)
    queued.forEach((fn) => fn())
    expect(await opened).toBe(true)
    expect(gameOnScreen()).toBe(true)
    closeGame()
    expect(gameOnScreen()).toBe(true)
    await jest.advanceTimersByTimeAsync(Math.max(0, settle - 1))
    if (settle > 0) expect(gameOnScreen()).toBe(true)
    await jest.advanceTimersByTimeAsync(1)
    expect(gameOnScreen()).toBe(false)
    expect(changes[changes.length - 1]).toBe(false)
    off()
  })

  test('onShown: true once the game is current; false without a code, react-native-webview or a host', async () => {
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {})
    const error = jest.spyOn(console, 'error').mockImplementation(() => {})
    const outcomes = []
    const onShown = (shown) => outcomes.push([shown, currentGame() && currentGame().code])
    setGameWebViewForTests(WebView)
    expect(await openGame(sdk(), 'wheel', { onShown })).toBe(false) // хоста нет
    registerGameHost({})
    expect(await openGame(sdk(), ' ', { onShown })).toBe(false)
    expect(await openGame(sdk(), 'wheel', { onShown })).toBe(true)
    closeGame()
    setGameWebViewForTests(null)
    expect(await openGame(sdk(), 'box', { onShown })).toBe(false)
    expect(outcomes).toEqual([
      [false, null],
      [false, null],
      [true, 'wheel'],
      [false, null],
    ])
    expect(gameOnScreen()).toBe(true) // модалка закрытой игры ещё уходит
    warn.mockRestore()
    error.mockRestore()
  })

  test('an opening cancelled by closeGame or replaced by another game says nothing to onShown', async () => {
    setGameWebViewForTests(WebView)
    registerGameHost({})
    const outcomes = []
    const queued = []
    const cancelled = openGame(sdk({ push: (fn) => queued.push(fn) }), 'wheel', { onShown: (shown) => outcomes.push(['wheel', shown]) })
    closeGame()
    queued.forEach((fn) => fn())
    expect(await cancelled).toBe(false)
    const replaced = openGame(sdk({ push: (fn) => queued.push(fn) }), 'box', { onShown: (shown) => outcomes.push(['box', shown]) })
    expect(await openGame(sdk(), 'new', { onShown: (shown) => outcomes.push(['new', shown]) })).toBe(true)
    queued.forEach((fn) => fn())
    expect(await replaced).toBe(false)
    expect(outcomes).toEqual([['new', true]])
  })

  test(`the SDK does not initialize in ${GAME_OPEN_WAIT_MS / 1000} s: the opening fails, the game lets the popups go`, async () => {
    jest.useFakeTimers()
    setGameWebViewForTests(WebView)
    registerGameHost({})
    const error = jest.spyOn(console, 'error').mockImplementation(() => {})
    const onShown = jest.fn()
    const opened = openGame(sdk({ push: () => {} }), 'wheel', { onShown })
    await jest.advanceTimersByTimeAsync(GAME_OPEN_WAIT_MS - 1)
    expect(gameOnScreen()).toBe(true)
    expect(onShown).not.toHaveBeenCalled()
    await jest.advanceTimersByTimeAsync(1)
    expect(await opened).toBe(false)
    expect(onShown).toHaveBeenCalledWith(false)
    expect(error.mock.calls[0][0]).toMatch(/did not initialize/)
    expect(currentGame()).toBeNull()
    expect(gameOnScreen()).toBe(false)
    expect(events).toEqual([])
    error.mockRestore()
  })
})

describe('Games — launch points', () => {
  test('a story button: action game with game_code; otherwise a link button', () => {
    expect(storyGameCode({ type: 'button', action: 'game', game_code: ' wheel ', link: 'https://x' })).toBe('wheel')
    expect(storyGameCode({ type: 'button', action: 'link', game_code: 'wheel' })).toBeNull()
    expect(storyGameCode({ type: 'button', action: 'game', game_code: '' })).toBeNull()
    expect(storyGameCode({ type: 'button' })).toBeNull()
    expect(storyGameCode(null)).toBeNull()
  })

  test('a popup button: buttonAction game, gameCode, the link as the fallback', () => {
    const context = { texts: popupTexts('ru'), variables: {}, os: 'ios', onSkip: () => {} }
    const game = normalizePopupElement(
      { id: 'b', type: 'button', style: { buttonAction: 'game', gameCode: ' wheel ', linkHref: 'https://shop.ru/game' } },
      context,
    )
    expect(game.props.action).toBe('game')
    expect(game.props.gameCode).toBe('wheel')
    expect(game.props.href).toBe('https://shop.ru/game')
    const link = normalizePopupElement({ id: 'l', type: 'button', style: { buttonAction: 'link', gameCode: 'wheel', buttonHref: 'https://a' } }, context)
    expect(link.props.gameCode).toBeNull()
    expect(link.props.href).toBe('https://a')
    const unknown = normalizePopupElement({ id: 'u', type: 'button', style: { buttonAction: 'spin' } }, context)
    expect(unknown.props.action).toBe('link')
  })
})
