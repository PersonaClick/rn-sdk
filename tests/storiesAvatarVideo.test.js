import { AccessibilityInfo } from 'react-native'
import {
  isSlowPreviewNetworkState,
  resetSlowNetworkWatch,
  slowNetworkKnown,
  slowPreviewNetworkKnown,
  watchSlowNetwork,
  watchSlowPreviewNetwork,
} from '../lib/network'
import { reduceMotionKnown, resetReduceMotionWatch, watchReduceMotion } from '../lib/reduceMotion'
import { coverVideoPlayable, storyCoverVideoUri } from '../components/design-system/StoryCover'

// Видео-превью кампании в ленте (DEV-4943, `stories-avatar` JS SDK): ссылка, когда ролик не играет
// (2G / 3G, «уменьшить движение», нет плеера), подписки NetInfo и AccessibilityInfo. Лента и обложка
// целиком — app/__tests__/storiesAvatarVideo.test.tsx.

const mockNetInfo = { listener: null }
jest.mock(
  '@react-native-community/netinfo',
  () => ({
    __esModule: true,
    default: {
      fetch: async () => ({ isConnected: true }),
      addEventListener: (listener) => {
        mockNetInfo.listener = listener
        return () => {
          mockNetInfo.listener = null
        }
      },
    },
  }),
  { virtual: true },
)

const cellular = (generation) => ({ type: 'cellular', isConnected: true, details: { cellularGeneration: generation } })

describe('avatar_video link', () => {
  test('only http(s), like avatarVideo of the JS SDK', () => {
    expect(storyCoverVideoUri('https://cdn/p.mp4')).toBe('https://cdn/p.mp4')
    expect(storyCoverVideoUri(' HTTP://cdn/p.mp4 ')).toBe('HTTP://cdn/p.mp4')
    expect(storyCoverVideoUri('ftp://cdn/p.mp4')).toBe('')
    expect(storyCoverVideoUri('/p.mp4')).toBe('')
    expect(storyCoverVideoUri(undefined)).toBe('')
    expect(storyCoverVideoUri(5)).toBe('')
  })

  test('plays with a player, without reduced motion and on a fast network', () => {
    const ok = { uri: 'https://cdn/p.mp4', player: () => null, reduceMotion: false, slowNetwork: false }
    expect(coverVideoPlayable(ok)).toBe(true)
    expect(coverVideoPlayable({ ...ok, player: null })).toBe(false)
    expect(coverVideoPlayable({ ...ok, reduceMotion: true })).toBe(false)
    expect(coverVideoPlayable({ ...ok, slowNetwork: true })).toBe(false)
    expect(coverVideoPlayable({ ...ok, uri: '' })).toBe(false)
  })
})

describe('slow network for previews', () => {
  afterEach(() => resetSlowNetworkWatch())

  test('2G and 3G cellular are slow for previews; 4G, wifi and unknown are not', () => {
    expect(isSlowPreviewNetworkState(cellular('2g'))).toBe(true)
    expect(isSlowPreviewNetworkState(cellular('3g'))).toBe(true)
    expect(isSlowPreviewNetworkState(cellular('4g'))).toBe(false)
    expect(isSlowPreviewNetworkState({ type: 'wifi', details: {} })).toBe(false)
    expect(isSlowPreviewNetworkState(null)).toBe(false)
  })

  test('one NetInfo subscription for the player and the previews; 3G is slow only for previews', () => {
    const player = jest.fn()
    const preview = jest.fn()
    const stopPlayer = watchSlowNetwork(player)
    watchSlowPreviewNetwork(preview)
    const listener = mockNetInfo.listener
    expect(typeof listener).toBe('function')

    listener(cellular('3g'))
    expect(slowPreviewNetworkKnown()).toBe(true)
    expect(slowNetworkKnown()).toBe(false)
    expect(preview).toHaveBeenLastCalledWith(true)
    expect(player).not.toHaveBeenCalled()

    listener(cellular('2g'))
    expect(player).toHaveBeenLastCalledWith(true)
    expect(preview).toHaveBeenCalledTimes(1)

    stopPlayer()
    listener({ type: 'wifi', details: {} })
    expect(preview).toHaveBeenLastCalledWith(false)
    expect(player).toHaveBeenCalledTimes(1)
    expect(mockNetInfo.listener).toBe(listener)
  })
})

describe('reduce motion', () => {
  afterEach(() => {
    resetReduceMotionWatch()
    jest.restoreAllMocks()
  })

  test('asks the system once and follows reduceMotionChanged', async () => {
    let changed = null
    const remove = jest.fn()
    const ask = jest.spyOn(AccessibilityInfo, 'isReduceMotionEnabled').mockResolvedValue(true)
    jest.spyOn(AccessibilityInfo, 'addEventListener').mockImplementation((name, callback) => {
      if (name === 'reduceMotionChanged') changed = callback
      return { remove }
    })
    const first = jest.fn()
    const second = jest.fn()
    watchReduceMotion(first)
    watchReduceMotion(second)
    expect(ask).toHaveBeenCalledTimes(1)
    expect(reduceMotionKnown()).toBe(false)
    await Promise.resolve()
    await Promise.resolve()
    expect(reduceMotionKnown()).toBe(true)
    expect(first).toHaveBeenCalledWith(true)
    expect(second).toHaveBeenCalledWith(true)
    changed(false)
    expect(reduceMotionKnown()).toBe(false)
    expect(first).toHaveBeenLastCalledWith(false)
    resetReduceMotionWatch()
    expect(remove).toHaveBeenCalled()
  })

  test('a failing system call keeps the motion on', async () => {
    jest.spyOn(AccessibilityInfo, 'isReduceMotionEnabled').mockRejectedValue(new Error('no'))
    jest.spyOn(AccessibilityInfo, 'addEventListener').mockImplementation(() => {
      throw new Error('no events')
    })
    watchReduceMotion(() => {})
    await Promise.resolve()
    await Promise.resolve()
    expect(reduceMotionKnown()).toBe(false)
  })
})
