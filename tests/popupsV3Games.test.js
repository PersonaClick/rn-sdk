import axios from 'axios'
import { Platform } from 'react-native'
import PersonaClick, { SDK_APP_HOST } from '../index.js'
import live from './fixtures/popups-v3/live-list-181-182.json'
import { PersonalizationPopups } from '../internal/v3'
import {
  canPresentPopupV3,
  dismissPopupV3,
  popupsHeldByGame,
  popupsV3Entries,
  presentPopupV3,
  resetPopupsV3Presenter,
  subscribeGameRelease,
} from '../lib/popupsV3/presenter'
import { GAME_MODAL_SETTLE, closeGame, currentGame, openGame, registerGameHost, resetGamesForTests, setGameWebViewForTests } from '../lib/games/container'
import { isSdkPopupVisible, showPopup } from '../components/Popup/SdkPopupOverlay'

// Попапы v3 и игра SDK через настоящий инстанс SDK: пока игра держит экран (открывается, открыта, её
// модалка уходит), попапы v3 — по триггеру и ручные — и старые in-app попапы ждут; попап, в модалке которого
// игра, уходит, а его пустая модалка остаётся под игрой. Подменены axios, наличие <SdkPopupOverlay> и WebView.

jest.mock('axios', () => jest.fn())
jest.mock('../components/Popup/overlayLayers', () => ({
  registerOverlayLayer: () => {},
  hasOverlayHost: () => true,
  OverlayLayers: () => null,
}))

const APP = `https://${SDK_APP_HOST}/api/v3/storefront/popups`
const MODAL = live.payload.popups[1] // 182, модалка на app_start

function backend(popups) {
  axios.mockImplementation((config) => {
    const url = String(config.url)
    if (url.endsWith('/init')) return Promise.resolve({ status: 200, data: { did: 'did-1', seance: 'sid-1', popups_v3: true } })
    if (url === APP) return Promise.resolve({ status: 200, data: { status: 'success', payload: { ttl: 300, popups, excluded: [] } } })
    if (url === `${APP}/182`) return Promise.resolve({ status: 200, data: { status: 'success', payload: { popup: MODAL } } })
    return Promise.resolve({ status: 200, data: { status: 'success' } })
  })
}

const calls = (predicate) => axios.mock.calls.map((call) => call[0]).filter(predicate)
const popupEvents = () => calls((config) => /\/events$/.test(String(config.url))).map((config) => config.data.event)
const flush = async () => {
  for (let i = 0; i < 30; i++) await jest.advanceTimersByTimeAsync(0)
}
const shownIds = () => popupsV3Entries().filter((entry) => !entry.parked).map((entry) => entry.popup.id)

let shopSeq = 0
const newSdk = () => new PersonaClick(`shop-popups-games-${++shopSeq}`, 'android', false, false)

let offHost = null
beforeEach(() => {
  jest.useFakeTimers()
  jest.replaceProperty(Platform, 'OS', 'ios')
  axios.mockReset()
  resetGamesForTests()
  resetPopupsV3Presenter()
  setGameWebViewForTests(() => null)
  offHost = registerGameHost({})
  jest.spyOn(console, 'log').mockImplementation(() => {})
})
afterEach(() => {
  offHost()
  resetGamesForTests()
  setGameWebViewForTests(undefined)
  jest.clearAllTimers()
  jest.useRealTimers()
  jest.restoreAllMocks()
})

describe('Popups v3 — a game of the SDK on the screen', () => {
  test('a popup of a trigger waits for the game — no show — and comes up once its modal is gone (iOS)', async () => {
    backend([MODAL])
    const sdk = newSdk()
    await flush()
    expect(await openGame(sdk, 'wheel')).toBe(true)
    const popups = PersonalizationPopups.of(sdk)
    popups.enabled = true
    popups.screenOpened('home')
    await flush()
    expect(shownIds()).toEqual([])
    closeGame()
    await jest.advanceTimersByTimeAsync(GAME_MODAL_SETTLE - 1)
    expect(shownIds()).toEqual([])
    await jest.advanceTimersByTimeAsync(1)
    await flush()
    expect(shownIds()).toEqual([182])
    popupsV3Entries()[0].onShown()
    await flush()
    expect(popupEvents()).toEqual(['show'])
  })

  test('a manual show waits for the game too and comes up after it; a screen opened meanwhile drops it', async () => {
    backend([])
    const sdk = newSdk()
    await flush()
    const popups = PersonalizationPopups.of(sdk)
    popups.enabled = true
    popups.screenOpened('home')
    await flush()

    expect(await openGame(sdk, 'wheel')).toBe(true)
    const waited = popups.show(182)
    await flush()
    await expect(waited).resolves.toBe(false)
    closeGame()
    await jest.advanceTimersByTimeAsync(GAME_MODAL_SETTLE)
    await flush()
    expect(shownIds()).toEqual([182])
    popupsV3Entries()[0].close()

    expect(await openGame(sdk, 'wheel')).toBe(true)
    popups.show(182)
    await flush()
    popups.screenOpened('cart')
    closeGame()
    await jest.advanceTimersByTimeAsync(GAME_MODAL_SETTLE)
    await flush()
    expect(shownIds()).toEqual([])
  })

  test('a popup closed under the game hosted in its modal keeps the empty modal until the game is gone, then the popups wait for it to go', async () => {
    const entry = { owner: 'shop', popup: { key: '182', layout: 'modal', id: 182 }, model: {} }
    expect(presentPopupV3(entry)).toBe(true)
    // Хост игры внутри модалки попапа (GameNestedHost) — верхний.
    const offNested = registerGameHost({ popupEntry: 'shop:182' })
    const released = jest.fn()
    const off = subscribeGameRelease(released)
    expect(await openGame({ shop_id: 'shop', push: (fn) => fn(), getDeviceId: () => Promise.resolve('did') }, 'wheel')).toBe(true)
    dismissPopupV3('shop:182')
    // Ушёл (слот свободен), но модалка с игрой — на месте.
    expect(popupsV3Entries().map((item) => [item.id, item.parked])).toEqual([['shop:182', true]])
    expect(canPresentPopupV3({ key: '182', layout: 'modal' }, 'shop')).toEqual({ ok: true })
    expect(popupsHeldByGame()).toBe(true)
    closeGame()
    expect(currentGame()).toBeNull()
    expect(popupsV3Entries()).toHaveLength(1)
    // Модалка игры ушла — пустая модалка уходит следом, попапы ждут и её.
    await jest.advanceTimersByTimeAsync(GAME_MODAL_SETTLE)
    offNested()
    expect(popupsV3Entries()).toEqual([])
    expect(popupsHeldByGame()).toBe(true)
    expect(released).not.toHaveBeenCalled()
    await jest.advanceTimersByTimeAsync(GAME_MODAL_SETTLE)
    expect(popupsHeldByGame()).toBe(false)
    expect(released).toHaveBeenCalledTimes(1)
    off()
  })

  test('Android: nothing to wait for after close but the next turn of the event loop', async () => {
    jest.replaceProperty(Platform, 'OS', 'android')
    const released = jest.fn()
    const off = subscribeGameRelease(released)
    expect(await openGame({ shop_id: 'shop', push: (fn) => fn(), getDeviceId: () => Promise.resolve('did') }, 'wheel')).toBe(true)
    closeGame()
    expect(popupsHeldByGame()).toBe(true)
    await jest.advanceTimersByTimeAsync(0)
    expect(popupsHeldByGame()).toBe(false)
    expect(released).toHaveBeenCalledTimes(1)
    off()
  })

  // Последним: старый попап остаётся на экране в синглтоне оверлея до конца файла.
  test('the old in-app popups wait for the game and go on once it is gone', async () => {
    backend([])
    const sdk = newSdk()
    await flush()
    const queued = []
    const opening = openGame({ shop_id: sdk.shop_id, push: (fn) => queued.push(fn), getDeviceId: () => Promise.resolve('did') }, 'wheel')
    // Игра держит экран уже пока открывается.
    showPopup({ id: 1, html: '<p>old</p>' }, sdk)
    expect(isSdkPopupVisible()).toBe(false)
    queued.forEach((fn) => fn())
    expect(await opening).toBe(true)
    closeGame()
    await jest.advanceTimersByTimeAsync(GAME_MODAL_SETTLE - 1)
    expect(isSdkPopupVisible()).toBe(false)
    await jest.advanceTimersByTimeAsync(1)
    expect(isSdkPopupVisible()).toBe(true)
  })
})
