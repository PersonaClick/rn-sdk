import AsyncStorage from '@react-native-async-storage/async-storage'
import axios from 'axios'

// Атрибуция попапам v3 (DEV-4970) на нативном SDK: нативные SDK типа источника `popup` не знают,
// поэтому view / cart с источником попапа уходит сырой записью нативной очереди, остальное — прежними
// нативными методами. Нативный модуль подменён.

jest.mock('axios', () => jest.fn())
jest.mock('../lib/native/bridge', () => ({
  nativeBridge: {},
  toSdkError: (e) => e,
  DEFAULT_STREAM: jest.requireActual('../lib/native/bridge').DEFAULT_STREAM,
}))

// eslint-disable-next-line import/first
import { nativeBridge as mockNative } from '../lib/native/bridge'
// eslint-disable-next-line import/first
import PersonaClick from '../index.js'
// eslint-disable-next-line import/first
import { rememberPopupSource, resetPopupSourcesForTests } from '../lib/popupsV3/attribution'

const SHOP = 'attr-native-shop'
const { NAMESPACE_METHODS } = jest.requireActual('../lib/native/bridge')
let listeners

const settle = async () => {
  for (let i = 0; i < 30; i++) await Promise.resolve()
  await new Promise((resolve) => setTimeout(resolve, 0))
}

beforeEach(async () => {
  await AsyncStorage.clearAll()
  resetPopupSourcesForTests()
  axios.mockReset()
  axios.mockImplementation(() => Promise.resolve({ data: { status: 'success' } }))
  listeners = []
  for (const name of NAMESPACE_METHODS) mockNative[name] = jest.fn(async () => undefined)
  Object.assign(mockNative, {
    initializeShop: jest.fn(async () => ({ shopId: SHOP, state: 'ready', deviceId: 'd', sessionId: 's', segment: 'A' })),
    getDeviceId: jest.fn(async () => 'd'),
    queueEvent: jest.fn(async () => undefined),
    setSource: jest.fn(async () => undefined),
    onStateChanged: jest.fn((listener) => {
      listeners.push(listener)
      return () => {}
    }),
  })
})

test('the next view without a source goes raw with recommended_by=popup; the cart after it — natively', async () => {
  const sdk = new PersonaClick(SHOP, 'android', false, false)
  await settle()
  rememberPopupSource(SHOP, 182)
  await sdk.tracking.productView('p1')
  await sdk.tracking.addToCart({ id: 'p1', quantity: 1 })
  await sdk.tracking.productView('p2', { type: 'dynamic', code: 'b' })
  expect(mockNative.queueEvent).toHaveBeenCalledWith(SHOP, 'push', { event: 'view', items: [{ id: 'p1' }], recommended_by: 'popup', recommended_code: '182' })
  expect(mockNative.trackingProductView).toHaveBeenCalledTimes(1)
  expect(mockNative.trackingProductView).toHaveBeenCalledWith(SHOP, 'p2', { type: 'dynamic', code: 'b' })
  expect(mockNative.trackingAddToCart).toHaveBeenCalledWith(SHOP, { id: 'p1', quantity: 1 }, null)
})

test('an event with the popup source of the app goes raw; legacy track(view) takes the stored one', async () => {
  const sdk = new PersonaClick(SHOP, 'android', false, false)
  await settle()
  await sdk.tracking.addToCart({ id: 'p3' }, { type: 'popup', code: '9' })
  rememberPopupSource(SHOP, 10)
  sdk.track('view', { id: 'p4' })
  await settle()
  const raw = mockNative.queueEvent.mock.calls.map(([, path, body]) => [path, body.event, body.recommended_by, body.recommended_code])
  expect(raw).toEqual([
    ['push', 'cart', 'popup', '9'],
    ['push', 'view', 'popup', '10'],
  ])
  expect(mockNative.setSource).not.toHaveBeenCalled()
})

test('a rejected product event does not consume the pending popup source', async () => {
  const sdk = new PersonaClick(SHOP, 'android', false, false)
  await settle()
  rememberPopupSource(SHOP, 42)
  mockNative.trackingProductView.mockRejectedValueOnce(new Error('invalid itemId'))
  await expect(sdk.tracking.productView('')).rejects.toThrow('invalid itemId')
  await sdk.tracking.productView('valid')
  expect(mockNative.queueEvent).toHaveBeenCalledWith(SHOP, 'push', {
    event: 'view', items: [{ id: 'valid' }], recommended_by: 'popup', recommended_code: '42',
  })
})
