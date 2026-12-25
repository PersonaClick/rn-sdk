import AsyncStorage from '@react-native-async-storage/async-storage'
import axios from 'axios'

// Popups v3 of a shop on the native SDK: the native instance inits, this JavaScript follows its state,
// and the engine starts from it. The native module and axios are fakes: nothing reaches a real server.

jest.mock('axios', () => jest.fn())
jest.mock('../lib/native/bridge', () => ({
  nativeBridge: {},
  toSdkError: (e) => e,
  DEFAULT_STREAM: jest.requireActual('../lib/native/bridge').DEFAULT_STREAM,
}))
jest.mock('../components/Popup/overlayLayers', () => ({
  registerOverlayLayer: () => {},
  hasOverlayHost: () => true,
  OverlayLayers: () => null,
}))

// eslint-disable-next-line import/first
import { nativeBridge as mockNative } from '../lib/native/bridge'
// eslint-disable-next-line import/first
import PersonaClick, { SDK_APP_HOST } from '../index.js'
// eslint-disable-next-line import/first
import live from './fixtures/popups-v3/live-list-181-182.json'
// eslint-disable-next-line import/first
import { PersonalizationPopups } from '../internal/v3'
// eslint-disable-next-line import/first
import { popupsV3Entries, resetPopupsV3Presenter } from '../lib/popupsV3/presenter'

const APP = `https://${SDK_APP_HOST}/api/v3/storefront/popups`
const { NAMESPACE_METHODS } = jest.requireActual('../lib/native/bridge')

let listeners
let snapshots
let offline
let shopSeq = 0
const newShop = () => `shop-popups-native-${++shopSeq}`

/** The native instance of `shop` changes: every listener hears its snapshot, as from the module. */
function nativeChanges(shop, change) {
  snapshots[shop] = { shopId: shop, state: 'initializing', deviceId: null, sessionId: null, segment: 'A', ...snapshots[shop], ...change }
  listeners.forEach((listener) => listener({ ...snapshots[shop] }))
}

const ready = (shop, did = 'did-1', sid = 'sid-1') => nativeChanges(shop, { state: 'ready', deviceId: did, sessionId: sid })

const settle = async () => {
  for (let i = 0; i < 30; i++) await jest.advanceTimersByTimeAsync(0)
}

const urls = () => axios.mock.calls.map(([config]) => String(config.url))
/** The lists asked for: `[shop, did, sid]` of each. */
const lists = () =>
  axios.mock.calls
    .map(([config]) => config)
    .filter((config) => config.url === APP)
    .map(({ params }) => [params.shop_id, params.did, params.sid])

/** An instance whose host turned popups on right after creating it, before the native init. */
async function enabledShop(shop = newShop(), { ignoreInitFlag = true } = {}) {
  const sdk = new PersonaClick(shop, 'android', false, false)
  const popups = PersonalizationPopups.of(sdk)
  popups.ignoreInitFlag = ignoreInitFlag
  popups.enabled = true
  await settle()
  return { shop, sdk, popups }
}

beforeEach(async () => {
  jest.useFakeTimers()
  await AsyncStorage.clearAll()
  resetPopupsV3Presenter()
  listeners = []
  snapshots = {}
  offline = false
  axios.mockReset()
  axios.mockImplementation((config) => {
    if (offline) return Promise.reject(new Error('Network Error'))
    if (config.url === APP) {
      return Promise.resolve({ status: 200, data: { status: 'success', payload: { ttl: 300, popups: live.payload.popups, excluded: [] } } })
    }
    return Promise.resolve({ status: 200, data: { status: 'success' } })
  })
  for (const name of NAMESPACE_METHODS) mockNative[name] = jest.fn(async () => undefined)
  Object.assign(mockNative, {
    initializeShop: jest.fn(async ({ shopId }) => ({ shopId, state: 'initializing', deviceId: null, sessionId: null, segment: 'A', ...snapshots[shopId] })),
    getDeviceId: jest.fn(async (shopId) => snapshots[shopId]?.deviceId ?? null),
    queueEvent: jest.fn(async () => undefined),
    setSource: jest.fn(async () => undefined),
    releaseShop: jest.fn(),
    deleteUserCredentials: jest.fn(async (shopId) => {
      snapshots[shopId] = { ...snapshots[shopId], state: 'initializing', deviceId: null, sessionId: null }
    }),
    onStateChanged: jest.fn((listener) => {
      listeners.push(listener)
      return () => {
        listeners = listeners.filter((l) => l !== listener)
      }
    }),
  })
  jest.spyOn(console, 'log').mockImplementation(() => {})
})

afterEach(() => {
  jest.clearAllTimers()
  jest.useRealTimers()
  jest.restoreAllMocks()
})

describe('Popups v3 on the native SDK', () => {
  test('enabled before the init: asleep until the native instance is ready, then the list and the popups', async () => {
    const { shop, sdk, popups } = await enabledShop()
    popups.screenOpened('home')
    await settle()
    expect(sdk.isInit()).toBe(false)
    expect(lists()).toEqual([])

    ready(shop)
    await settle()

    expect(lists()).toEqual([[shop, 'did-1', 'sid-1']])
    expect(popupsV3Entries().map((entry) => entry.popup.id).sort()).toEqual([181, 182])
    // The flag costs no /init of this JavaScript.
    expect(urls().filter((url) => url.endsWith('/init'))).toEqual([])
  })

  test('a stored device id: the native instance is ready in the answer of initializeShop itself', async () => {
    const shop = newShop()
    snapshots[shop] = { state: 'ready', deviceId: 'did-1', sessionId: 'sid-1' }
    await enabledShop(shop)
    expect(lists()).toEqual([[shop, 'did-1', 'sid-1']])
  })

  test('enabled after the init: starts at once, and the next snapshots start nothing again', async () => {
    const shop = newShop()
    const sdk = new PersonaClick(shop, 'android', false, false)
    await settle()
    ready(shop)
    await settle()
    const popups = PersonalizationPopups.of(sdk)
    popups.ignoreInitFlag = true
    expect(lists()).toEqual([])
    popups.enabled = true
    await settle()
    nativeChanges(shop, {})
    await settle()
    expect(lists()).toEqual([[shop, 'did-1', 'sid-1']])
  })

  test('snapshots repeated in ready, a new session among them, ask for no second list and show nothing twice', async () => {
    const { shop, popups } = await enabledShop()
    popups.screenOpened('home')
    ready(shop)
    ready(shop)
    await settle()
    nativeChanges(shop, { sessionId: 'sid-2' })
    nativeChanges(shop, { pushToken: { token: 't', provider: 'fcm' } })
    await settle()
    expect(lists()).toHaveLength(1)
    expect(popupsV3Entries().map((entry) => entry.popup.id).sort()).toEqual([181, 182])
  })

  test('/init repeated with a device id at hand: the engine waits for ready', async () => {
    const { shop, sdk } = await enabledShop()
    nativeChanges(shop, { state: 'retrying', deviceId: 'did-1', sessionId: 'sid-1' })
    await settle()
    expect(sdk.isInit()).toBe(true)
    expect(lists()).toEqual([])
    ready(shop)
    await settle()
    expect(lists()).toEqual([[shop, 'did-1', 'sid-1']])
  })

  test('enabled while /init is repeated without the network: ready asks for the list again', async () => {
    const shop = newShop()
    const sdk = new PersonaClick(shop, 'android', false, false)
    await settle()
    offline = true
    nativeChanges(shop, { state: 'retrying', deviceId: 'did-1', sessionId: 'sid-1' })
    const popups = PersonalizationPopups.of(sdk)
    popups.ignoreInitFlag = true
    popups.enabled = true
    popups.screenOpened('home')
    await settle()
    expect(popupsV3Entries()).toEqual([])
    offline = false
    ready(shop)
    await settle()
    expect(popupsV3Entries().map((entry) => entry.popup.id).sort()).toEqual([181, 182])
  })

  test('deleteUserCredentials: the list of the next customer once, when the device id is there', async () => {
    const { shop, sdk } = await enabledShop()
    ready(shop)
    await settle()
    await sdk.deleteUserCredentials()
    await settle()
    expect(lists()).toHaveLength(1)

    ready(shop, 'did-2', 'sid-2')
    ready(shop, 'did-2', 'sid-2')
    await settle()

    expect(lists()).toEqual([
      [shop, 'did-1', 'sid-1'],
      [shop, 'did-2', 'sid-2'],
    ])
  })

  test('release: before ready nothing starts, after it the engine stops and a late snapshot does not revive it', async () => {
    const early = await enabledShop()
    early.sdk.release()
    ready(early.shop)
    await settle()
    expect(lists()).toEqual([])

    const late = await enabledShop()
    ready(late.shop)
    await settle()
    expect(lists()).toHaveLength(1)
    // The module's snapshot that was on its way when the instance was released.
    const heard = listeners.slice()
    late.sdk.release()
    expect(late.popups.enabled).toBe(false)
    heard.forEach((listener) => listener({ ...snapshots[late.shop], deviceId: 'did-9' }))
    await settle()
    expect(lists()).toHaveLength(1)
  })

  test('a fresh instance of the shop after release starts its own engine once', async () => {
    const first = await enabledShop()
    ready(first.shop)
    await settle()
    first.sdk.release()
    await enabledShop(first.shop)
    ready(first.shop)
    await settle()
    expect(lists()).toEqual([
      [first.shop, 'did-1', 'sid-1'],
      [first.shop, 'did-1', 'sid-1'],
    ])
  })

  test('two shops: each engine starts with its own native instance', async () => {
    const a = await enabledShop()
    const b = await enabledShop()
    ready(a.shop, 'did-a', 'sid-a')
    await settle()
    expect(lists()).toEqual([[a.shop, 'did-a', 'sid-a']])
    ready(b.shop, 'did-b', 'sid-b')
    await settle()
    expect(lists()).toEqual([
      [a.shop, 'did-a', 'sid-a'],
      [b.shop, 'did-b', 'sid-b'],
    ])
  })

  test('without ignoreInitFlag: silent, and the log tells why — the native SDK does not pass the flag', async () => {
    const { shop, popups } = await enabledShop(newShop(), { ignoreInitFlag: false })
    popups.debug = true
    ready(shop)
    await settle()
    expect(lists()).toEqual([])
    const said = console.log.mock.calls.map(([message]) => message).filter((message) => /ignoreInitFlag/.test(message))
    expect(said).toEqual(['[Popups v3] the native SDK does not tell the popups_v3 flag of /init: popups are off without ignoreInitFlag'])
  })
})
