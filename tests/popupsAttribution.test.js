import AsyncStorage from '@react-native-async-storage/async-storage'
import axios from 'axios'

// Атрибуция заказов попапам v3 и платформа событий (DEV-4970): метки в ссылке, источник `popup` на
// 48 ч для следующего view / cart без своего источника, `stream` событий. Без нативного модуля
// события уходят из JS — подменён только axios.

jest.mock('axios', () => jest.fn())

// eslint-disable-next-line import/first
import PersonaClick from '../index.js'
// eslint-disable-next-line import/first
import {
  POPUP_SOURCE_TTL,
  markPopupUrl,
  popupStream,
  rememberPopupSource,
  resetPopupSourcesForTests,
  takePopupSource,
  takesPopupSource,
  withPopupSource,
} from '../lib/popupsV3/attribution'
// eslint-disable-next-line import/first
import { createPopupsV3Api } from '../lib/popupsV3/api'

const settle = async () => {
  for (let i = 0; i < 30; i++) await Promise.resolve()
  await new Promise((resolve) => setTimeout(resolve, 0))
}

beforeEach(async () => {
  await AsyncStorage.clearAll()
  resetPopupSourcesForTests()
  axios.mockReset()
  axios.mockImplementation((config) =>
    Promise.resolve({ data: config.url.endsWith('/init') ? { did: 'js-did', seance: 'js-sid' } : { status: 'success' } }),
  )
})

describe('popup events — stream', () => {
  test('the platform, or the app’s own stream when it is not the shared react-native', () => {
    expect(popupStream({}, 'ios')).toBe('ios')
    expect(popupStream({ stream: 'react-native' }, 'android')).toBe('android')
    expect(popupStream({ stream: ' ios ' }, 'android')).toBe('ios')
    expect(popupStream({ stream: 'x'.repeat(80) }, 'ios')).toHaveLength(64)
  })

  test('every event of a popup carries it', async () => {
    const post = jest.fn(async () => ({ code: 200, data: {} }))
    const api = createPopupsV3Api({
      host: () => 'app.test',
      identity: async () => ({ shopId: 's', did: 'd', sid: 'x' }),
      testMode: () => false,
      debug: () => false,
      log: () => {},
      stream: () => 'ios',
      http: { get: jest.fn(), post },
    })
    await api.event(5, 'show')
    await api.event(5, 'subscribe', 'email')
    expect(post.mock.calls.map(([, body]) => body)).toEqual([
      { shop_id: 's', did: 'd', sid: 'x', event: 'show', stream: 'ios' },
      { shop_id: 's', did: 'd', sid: 'x', event: 'subscribe', channel: 'email', stream: 'ios' },
    ])
  })
})

describe('popup links — order attribution marks', () => {
  test('recommended_by=popup&recommended_code=<id> in http(s) and app links', () => {
    expect(markPopupUrl('https://shop.ru/p/1', 12)).toBe('https://shop.ru/p/1?recommended_by=popup&recommended_code=12')
    expect(markPopupUrl('https://shop.ru/p?a=1#top', '12')).toBe('https://shop.ru/p?a=1&recommended_by=popup&recommended_code=12#top')
    expect(markPopupUrl('shop://product/42?', 7)).toBe('shop://product/42?recommended_by=popup&recommended_code=7')
  })

  test('a link with its own recommended_by, a variable, mailto / tel or no id stays as it is', () => {
    ;[
      'https://shop.ru/p?recommended_by=dynamic&recommended_code=b',
      'https://shop.ru/{{city}}',
      'mailto:a@b.ru',
      'tel:+7000',
      '/relative',
      '',
    ].forEach((url) => expect(markPopupUrl(url, 3)).toBe(url))
    expect(markPopupUrl('https://shop.ru', null)).toBe('https://shop.ru')
  })
})

describe('popup source — 48 hours, the next view or cart without a source', () => {
  test('taken once; older than 48 h — none', async () => {
    rememberPopupSource('s', 12, 1000)
    expect(await takePopupSource('s', 2000)).toEqual({ recommended_by: 'popup', recommended_code: '12' })
    expect(await takePopupSource('s', 3000)).toBeNull()
    rememberPopupSource('s', 13, 0)
    expect(await takePopupSource('s', POPUP_SOURCE_TTL + 1)).toBeNull()
  })

  test('kept on the device: after a restart of the app the next event still takes it', async () => {
    rememberPopupSource('s', 21)
    await settle()
    resetPopupSourcesForTests()
    expect(await takePopupSource('s')).toEqual({ recommended_by: 'popup', recommended_code: '21' })
    resetPopupSourcesForTests()
    expect(await takePopupSource('s')).toBeNull()
  })

  test('only a product view or a cart of one product without its own source takes it', async () => {
    expect(takesPopupSource({ event: 'view', items: [{ id: '1' }] })).toBe(true)
    expect(takesPopupSource({ event: 'cart', items: [{ id: '1' }] })).toBe(true)
    expect(takesPopupSource({ event: 'cart', items: [], full_cart: true })).toBe(false)
    expect(takesPopupSource({ event: 'view', recommended_by: 'dynamic' })).toBe(false)
    expect(takesPopupSource({ event: 'category' })).toBe(false)
    rememberPopupSource('s', 4)
    expect(await withPopupSource('s', { event: 'category', category_id: '1' })).toEqual({ event: 'category', category_id: '1' })
    expect(await withPopupSource('s', { event: 'view', items: [{ id: '1' }] })).toEqual({
      event: 'view',
      items: [{ id: '1' }],
      recommended_by: 'popup',
      recommended_code: '4',
    })
  })

  test('without the native module: tracking.productView, then addToCart without the source; own source wins', async () => {
    const sdk = new PersonaClick('attr-shop', 'android', false, false)
    await settle()
    axios.mockClear()
    rememberPopupSource('attr-shop', 182)
    await sdk.tracking.addToCart({ id: 'p0' }, { type: 'dynamic', code: 'b1' })
    await sdk.tracking.productView('p1')
    await sdk.tracking.addToCart({ id: 'p1' })
    sdk.track('view', { id: 'p2' })
    await settle()
    const pushes = axios.mock.calls.map(([config]) => config).filter((config) => config.url.endsWith('/push'))
    const bodyOf = (config) => (typeof config.data === 'string' ? JSON.parse(config.data) : config.data || config.params)
    expect(pushes.map((config) => [bodyOf(config).event, bodyOf(config).recommended_by, bodyOf(config).recommended_code])).toEqual([
      ['cart', 'dynamic', 'b1'],
      ['view', 'popup', '182'],
      ['cart', undefined, undefined],
      ['view', undefined, undefined],
    ])
  })

  test('legacy track(view) takes it too; setSource({ type: popup }) keeps it for the next event', async () => {
    const sdk = new PersonaClick('attr-shop-2', 'android', false, false)
    await settle()
    axios.mockClear()
    sdk.tracking.setSource({ type: 'popup', code: '77' })
    sdk.track('view', { id: 'p2' })
    await settle()
    const push = axios.mock.calls.map(([config]) => config).find((config) => config.url.endsWith('/push'))
    const body = typeof push.data === 'string' ? JSON.parse(push.data) : push.data || push.params
    expect([body.recommended_by, body.recommended_code]).toEqual(['popup', '77'])
  })
})
