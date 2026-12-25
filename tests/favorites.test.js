import AsyncStorage from '@react-native-async-storage/async-storage'
import {
  FAVORITES_REMOVED_LIMIT,
  FAVORITES_REMOVED_TTL,
  PersonalizationFavorites,
  createFavoritesStore,
  favoriteSnapshot,
  favoritesKey,
  forgetFavorites,
  parseFavorites,
  resetFavoritesForTests,
} from '../lib/favorites'
import {
  favoritesBlockCode,
  favoritesView,
  loadFavoritesBlock,
  refreshFavorites,
} from '../components/widgets/favoritesSupport'
import * as ui from '../ui'

// The kit's favorites without UI: the store on the device, its events, the merge with the
// favorites block, what the screen shows. Rendering — app/__tests__/favoritesScreen.test.tsx.

const KEY = favoritesKey('shop')
const DAY = 24 * 60 * 60 * 1000

const kettle = { id: '7', name: 'Kettle', price: '1 500 ₽', brand: 'Bork', imageUrl: 'https://example.test/7.jpg' }
const lamp = { id: '9', name: 'Lamp', price: '990 ₽' }
// A product of the API's answer, as the favorites block and the results screens give it.
const apiProduct = (id, price = 100, extra = {}) => ({
  id,
  name: `Product ${id}`,
  price,
  price_formatted: `${price} ₽`,
  currency: '₽',
  picture: `https://example.test/${id}.jpg`,
  url: `https://example.test/p/${id}`,
  ...extra,
})

function memoryStorage(initial = {}) {
  const data = { ...initial }
  return {
    data,
    getItem: jest.fn(async (key) => (key in data ? data[key] : null)),
    setItem: jest.fn(async (key, value) => {
      data[key] = value
    }),
    removeItem: jest.fn(async (key) => {
      delete data[key]
    }),
  }
}

function fakeTracking() {
  const calls = []
  const record = (name) => jest.fn(async (...args) => calls.push([name, ...args]))
  return {
    calls,
    addToFavorites: record('addToFavorites'),
    removeFromFavorites: record('removeFromFavorites'),
    syncFavorites: record('syncFavorites'),
  }
}

const flush = () => new Promise((resolve) => setImmediate(resolve))

function setup({ storage = memoryStorage(), start = 1_000_000 } = {}) {
  let time = start
  const tracking = fakeTracking()
  const log = jest.fn()
  const store = createFavoritesStore({ key: KEY, storage, tracking: () => tracking, now: () => time, log })
  return {
    store,
    storage,
    tracking,
    log,
    tick: (ms) => {
      time += ms
    },
    // The same storage after a restart of the app.
    restart: () => createFavoritesStore({ key: KEY, storage, tracking: () => fakeTracking(), now: () => time, log: jest.fn() }),
  }
}

const ids = (store) => store.items.map((item) => item.id)

describe('Favorites store — the device', () => {
  test('kept on the device under the shop key and read back after a restart, in order', async () => {
    const t = setup()
    await t.store.ready
    t.store.add(kettle)
    t.tick(1000)
    t.store.add(lamp)
    t.store.merge([apiProduct('11')])
    await flush()
    expect(Object.keys(t.storage.data)).toEqual(['personalization.ui.favorites.shop'])
    const next = t.restart()
    await next.ready
    expect(ids(next)).toEqual(['9', '7', '11'])
    expect(next.items.map((item) => [item.origin, item.addedAt])).toEqual([
      ['local', 1_001_000],
      ['local', 1_000_000],
      ['server', 1_001_000],
    ])
    expect(next.items[1].product).toEqual({ ...kettle, source: { uri: kettle.imageUrl } })
    expect(next.contains('7')).toBe(true)
    expect(next.contains(7)).toBe(true)
  })

  test.each([
    ['not JSON', '{'],
    ['not an object', '"text"'],
    ['no list of items', '{"version":1,"items":{}}'],
  ])('stored data that is %s: an empty list and a line in the log, no crash', async (_, raw) => {
    const t = setup({ storage: memoryStorage({ [KEY]: raw }) })
    await t.store.ready
    expect(t.store.items).toEqual([])
    expect(t.store.loaded).toBe(true)
    expect(t.log).toHaveBeenCalled()
  })

  test('broken entries and marks are dropped with a line in the log, the others stay', () => {
    const log = jest.fn()
    const raw = JSON.stringify({
      version: 1,
      items: [
        { id: '1', product: { name: 'One', price: '1 ₽' }, addedAt: 5, origin: 'local' },
        { id: '', product: { name: 'No id', price: '1' }, addedAt: 5, origin: 'local' },
        { id: '2', product: { name: 'Bad price', price: 2 }, addedAt: 5, origin: 'local' },
        { id: '3', product: { name: 'Bad origin', price: '3' }, addedAt: 5, origin: 'cloud' },
        { id: '4', product: { name: 'No time', price: '4' }, origin: 'server' },
        'junk',
        { id: '1', product: { name: 'Again', price: '1' }, addedAt: 6, origin: 'server' },
      ],
      removed: [{ id: '8', removedAt: 9 }, { id: 8, removedAt: 9 }, { id: '9' }, null],
    })
    const state = parseFavorites(raw, 10, log)
    expect(state.items.map((item) => [item.id, item.product.name])).toEqual([['1', 'One']])
    expect([...state.removed]).toEqual([['8', 9]])
    expect(log).toHaveBeenCalledWith('8 broken stored favorites entries dropped')
  })

  test('a storage that fails to write: the store keeps working, a line in the log', async () => {
    const storage = memoryStorage()
    storage.setItem.mockImplementation(async () => {
      throw new Error('full')
    })
    const t = setup({ storage })
    await t.store.ready
    t.store.add(kettle)
    await flush()
    expect(ids(t.store)).toEqual(['7'])
    expect(t.log.mock.calls.map((call) => call[0])).toContain('favorites were not saved')
  })

  // What failed to read may be whole on the device (Android's "Row too big to fit into CursorWindow" on a
  // long value): an empty list written over it would lose the favorites and the marks for good.
  const onDisk = JSON.stringify({
    version: 1,
    items: [{ id: '1', product: { name: 'One', price: '1 ₽' }, addedAt: 1, origin: 'local' }],
    removed: [{ id: '2', removedAt: 1_000_000 }],
  })
  const unreadable = () => {
    const storage = memoryStorage({ [KEY]: onDisk })
    storage.getItem.mockImplementationOnce(async () => {
      throw new Error('read failed once')
    })
    return storage
  }

  test('a failed read does not overwrite what is stored: the session keeps its changes in memory, a line in the log', async () => {
    const t = setup({ storage: unreadable() })
    await t.store.ready
    await flush()
    expect(t.store.loaded).toBe(true)
    expect(t.store.items).toEqual([])
    t.store.add(kettle)
    t.store.add(lamp)
    t.store.remove('9')
    t.store.merge([apiProduct('31')])
    await flush()
    expect(ids(t.store)).toEqual(['7', '31'])
    expect(t.tracking.calls).toEqual([
      ['addToFavorites', '7'],
      ['addToFavorites', '9'],
      ['removeFromFavorites', '9'],
    ])
    expect(t.storage.setItem).not.toHaveBeenCalled()
    expect(t.storage.data[KEY]).toBe(onDisk)
    expect(t.log.mock.calls.map((call) => call[0])).toEqual(
      expect.arrayContaining([
        'stored favorites were not read',
        'the stored favorites are kept as they are: this session keeps its changes in memory',
      ]),
    )
    // The next start reads it whole.
    const next = t.restart()
    await next.ready
    expect(ids(next)).toEqual(['1'])
  })

  test('a failed read, then the wipe: what is stored goes, and the next changes are written', async () => {
    const t = setup({ storage: unreadable() })
    await t.store.ready
    t.store.clear()
    await flush()
    expect(KEY in t.storage.data).toBe(false)
    t.store.add(kettle)
    await flush()
    expect(JSON.parse(t.storage.data[KEY]).items.map((item) => item.id)).toEqual(['7'])
  })

  test('a failed read with a wipe before it ended: what is stored is wiped as asked', async () => {
    const storage = memoryStorage({ [KEY]: onDisk })
    let fail
    storage.getItem.mockImplementation(() => new Promise((_, reject) => (fail = reject)))
    const t = setup({ storage })
    t.store.clear()
    t.store.add(lamp)
    fail(new Error('read failed once'))
    await t.store.ready
    await flush()
    expect(ids(t.store)).toEqual(['9'])
    const stored = JSON.parse(storage.data[KEY])
    expect(stored.items.map((item) => item.id)).toEqual(['9'])
    expect(stored.removed).toEqual([])
  })

  test('stored data that is not JSON may be written over: it could not be read anyway', async () => {
    const t = setup({ storage: memoryStorage({ [KEY]: '{' }) })
    await t.store.ready
    t.store.add(kettle)
    await flush()
    expect(JSON.parse(t.storage.data[KEY]).items.map((item) => item.id)).toEqual(['7'])
  })

  test('changes made before the stored list is read go over it, without events of their own twice', async () => {
    let read
    const storage = memoryStorage()
    storage.getItem.mockImplementation(() => new Promise((resolve) => (read = resolve)))
    const stored = JSON.stringify({
      version: 1,
      items: [{ id: '1', product: { name: 'One', price: '1 ₽' }, addedAt: 1, origin: 'local' }],
      removed: [],
    })
    const t = setup({ storage })
    t.store.add(kettle)
    expect(ids(t.store)).toEqual(['7'])
    expect(t.store.loaded).toBe(false)
    read(stored)
    await t.store.ready
    expect(ids(t.store)).toEqual(['7', '1'])
    expect(t.tracking.calls).toEqual([['addToFavorites', '7']])
    await flush()
    expect(JSON.parse(storage.data[KEY]).items.map((item) => item.id)).toEqual(['7', '1'])
  })
})

describe('Favorites store — order and events', () => {
  test('a new add goes on top; add sends wish, remove sends remove_wish; repeats send nothing', async () => {
    const t = setup()
    await t.store.ready
    t.store.add(kettle)
    t.store.add(kettle)
    t.store.set(lamp, true)
    t.store.remove('7')
    t.store.remove('7')
    t.store.set(lamp, false)
    t.store.set(lamp, false)
    t.store.add(apiProduct(12))
    expect(ids(t.store)).toEqual(['12'])
    expect(t.tracking.calls).toEqual([
      ['addToFavorites', '7'],
      ['addToFavorites', '9'],
      ['removeFromFavorites', '7'],
      ['removeFromFavorites', '9'],
      ['addToFavorites', '12'],
    ])
  })

  test('never a full sync of the favorites', async () => {
    const t = setup()
    await t.store.ready
    t.store.add(kettle)
    t.store.merge([apiProduct('11'), apiProduct('12')])
    t.store.remove('11')
    expect(t.tracking.syncFavorites).not.toHaveBeenCalled()
    expect(t.tracking.calls.map((call) => call[0])).not.toContain('syncFavorites')
  })

  test('a product without an id is not added; a failed event is logged', async () => {
    const t = setup()
    await t.store.ready
    t.store.add({ name: 'Nameless', price: '1' })
    t.store.add(null)
    expect(t.store.items).toEqual([])
    t.tracking.addToFavorites.mockImplementationOnce(() => Promise.reject(new Error('offline')))
    t.store.add(kettle)
    await flush()
    expect(ids(t.store)).toEqual(['7'])
    expect(t.log).toHaveBeenCalledWith('addToFavorites(7) failed', expect.any(Error))
  })

  test('listeners hear every change of the list and can stop', async () => {
    const t = setup()
    await t.store.ready
    const heard = jest.fn()
    const stop = t.store.subscribe(heard)
    const before = t.store.items
    t.store.add(kettle)
    t.store.add(kettle)
    expect(heard).toHaveBeenCalledTimes(1)
    expect(t.store.items).not.toBe(before)
    expect([...t.store.ids]).toEqual(['7'])
    stop()
    t.store.remove('7')
    expect(heard).toHaveBeenCalledTimes(1)
  })
})

describe('Favorites store — removal marks', () => {
  test('a removed product the server still returns is skipped; adding it again lifts the mark', async () => {
    const t = setup()
    await t.store.ready
    t.store.add(kettle)
    t.store.remove('7')
    t.store.merge([{ ...kettle, price: '1 400 ₽' }])
    expect(t.store.items).toEqual([])
    t.store.add(kettle)
    t.store.remove('7')
    t.store.add(kettle)
    t.store.remove(kettle.id)
    t.store.add(kettle)
    expect(ids(t.store)).toEqual(['7'])
    // The mark is gone: the next answer refreshes the product instead of skipping it.
    t.store.merge([{ ...kettle, price: '1 400 ₽' }])
    expect(t.store.items[0].product.price).toBe('1 400 ₽')
  })

  test('a mark lives 30 days', async () => {
    const t = setup()
    await t.store.ready
    t.store.add(kettle)
    t.store.remove('7')
    t.tick(FAVORITES_REMOVED_TTL - 1)
    t.store.merge([kettle])
    expect(t.store.items).toEqual([])
    t.tick(1)
    await flush()
    // Read again after a restart 30 days on: the mark has expired, the server's answer brings it back.
    const next = t.restart()
    await next.ready
    next.merge([kettle])
    expect(next.items.map((item) => [item.id, item.origin])).toEqual([['7', 'server']])
    expect(FAVORITES_REMOVED_TTL).toBe(30 * DAY)
  })

  test('no more than 500 marks: the oldest go first', async () => {
    const t = setup()
    await t.store.ready
    for (let i = 0; i < FAVORITES_REMOVED_LIMIT + 2; i += 1) {
      t.store.add({ id: `p${i}`, name: `P${i}`, price: '1' })
      t.tick(1)
      t.store.remove(`p${i}`)
    }
    await flush()
    const stored = JSON.parse(t.storage.data[KEY]).removed
    expect(stored).toHaveLength(500)
    expect(stored.map((mark) => mark.id)).not.toContain('p0')
    expect(stored.map((mark) => mark.id)).not.toContain('p1')
    expect(stored.map((mark) => mark.id)).toContain('p2')
    // p0's mark was pushed out: the server's answer brings it back, p2's is still skipped.
    t.store.merge([{ id: 'p0', name: 'P0', price: '1' }, { id: 'p2', name: 'P2', price: '1' }])
    expect(ids(t.store)).toEqual(['p0'])
  })
})

describe('Favorites store — merge with the server', () => {
  test('rule 2: a product already in the list gets the fresh snapshot in its place, keeps its origin and time', async () => {
    const t = setup()
    await t.store.ready
    t.store.add(apiProduct('1', 100))
    t.store.add(apiProduct('2', 200))
    const heard = jest.fn()
    t.store.subscribe(heard)
    t.tick(5000)
    t.store.merge([apiProduct('1', 90, { oldprice: 100, oldprice_formatted: '100 ₽', discount: 10, picture: 'https://example.test/new.jpg' })])
    expect(ids(t.store)).toEqual(['2', '1'])
    expect(t.store.items[1]).toMatchObject({
      origin: 'local',
      addedAt: 1_000_000,
      product: { price: '90 ₽', oldPrice: '100 ₽', discount: '-10%', imageUrl: 'https://example.test/new.jpg' },
    })
    expect(heard).toHaveBeenCalledTimes(1)
    // The same answer again changes nothing.
    t.store.merge([apiProduct('1', 90, { oldprice: 100, oldprice_formatted: '100 ₽', discount: 10, picture: 'https://example.test/new.jpg' })])
    expect(heard).toHaveBeenCalledTimes(1)
  })

  test('rule 3: a new product goes to the end as server, in the order of the answer, without an event', async () => {
    const t = setup()
    await t.store.ready
    t.store.add(kettle)
    t.store.merge([apiProduct('21'), apiProduct('7'), apiProduct('22')])
    t.store.add(lamp)
    expect(ids(t.store)).toEqual(['9', '7', '21', '22'])
    expect(t.store.items.map((item) => item.origin)).toEqual(['local', 'local', 'server', 'server'])
    expect(t.tracking.calls).toEqual([
      ['addToFavorites', '7'],
      ['addToFavorites', '9'],
    ])
  })

  test('local products the answer does not have stay; an empty answer changes nothing', async () => {
    const t = setup()
    await t.store.ready
    t.store.add(kettle)
    t.store.add(lamp)
    const before = t.store.items
    t.store.merge([])
    t.store.merge(undefined)
    expect(t.store.items).toBe(before)
    t.store.merge([apiProduct('9')])
    expect(ids(t.store)).toEqual(['9', '7'])
  })
})

describe('Favorites store — snapshots', () => {
  test('a product of the API goes through the kit mapper; a kit card keeps what the card draws', () => {
    expect(favoriteSnapshot(apiProduct(5, 90, { oldprice: 100, oldprice_formatted: '100 ₽', discount: 10, brand: 'Acme' }))).toEqual({
      id: '5',
      name: 'Product 5',
      price: '90 ₽',
      brand: 'Acme',
      imageUrl: 'https://example.test/5.jpg',
      oldPrice: '100 ₽',
      discount: '-10%',
      url: 'https://example.test/p/5',
    })
    expect(
      favoriteSnapshot({
        id: '6',
        name: 'Card',
        price: '9 999 ₽',
        source: { uri: 'https://example.test/6.jpg' },
        rating: { value: '4,7', reviews: 257 },
        actionText: 'Add to cart',
        deeplink: null,
      }),
    ).toEqual({ id: '6', name: 'Card', price: '9 999 ₽', imageUrl: 'https://example.test/6.jpg', rating: { value: '4,7', reviews: 257 } })
    expect(favoriteSnapshot({ uniqid: 'u1', name: 'Uniq', price: 1, currency: '₽' })).toMatchObject({ id: 'u1', price: '1 ₽' })
    expect(favoriteSnapshot({ name: 'No id', price: '1' })).toBeNull()
  })

  test('a kit product with a field the API also has keeps its price and picture', () => {
    // The host's own product: a ready price and the kit's imageUrl, plus a currency of its own.
    expect(favoriteSnapshot({ id: '1', name: 'Kettle', price: '1 500 ₽', currency: '₽', imageUrl: 'https://example.test/1.jpg' })).toEqual({
      id: '1',
      name: 'Kettle',
      price: '1 500 ₽',
      imageUrl: 'https://example.test/1.jpg',
    })
    // A ready price alone is the kit's: the API's price is a number.
    expect(favoriteSnapshot({ id: '2', name: 'Lamp', price: '990 ₽', uniqid: '2', picture: 'https://example.test/2.jpg' })).toMatchObject({
      price: '990 ₽',
    })
    // The kit's picture alone is the kit's too.
    expect(favoriteSnapshot({ id: '3', name: 'Cup', price: '', currency: '₽', source: { uri: 'https://example.test/3.jpg' } })).toEqual({
      id: '3',
      name: 'Cup',
      price: '',
      imageUrl: 'https://example.test/3.jpg',
    })
    // The API gives numbers as strings at times (products/get): still the API's.
    expect(
      favoriteSnapshot({ id: '4', name: 'Pot', price: '1500', price_formatted: '1 500 ₽', picture: 'https://example.test/4.jpg' }),
    ).toEqual({ id: '4', name: 'Pot', price: '1 500 ₽', imageUrl: 'https://example.test/4.jpg' })
  })
})

describe('Favorites store — wiped with the customer (deleteUserCredentials)', () => {
  test('clear: the entries and the marks go, in memory and on the device, listeners hear it, no events', async () => {
    const t = setup()
    await t.store.ready
    t.store.add(kettle)
    t.store.add(lamp)
    t.store.remove('9')
    const listener = jest.fn()
    t.store.subscribe(listener)
    const calls = t.tracking.calls.length

    t.store.clear()

    expect(t.store.items).toEqual([])
    expect(t.store.ids.size).toBe(0)
    expect(t.store.snapshot.items).toEqual([])
    expect(listener).toHaveBeenCalledTimes(1)
    expect(t.tracking.calls).toHaveLength(calls)
    await flush()
    expect(t.storage.data[KEY]).toBeUndefined()
    // The marks went too: the server's answer brings the removed lamp back.
    t.store.merge([lamp])
    expect(ids(t.store)).toEqual(['9'])
  })

  test('a write that started before the wipe does not bring the list back', async () => {
    const storage = memoryStorage()
    let release
    const slow = new Promise((resolve) => {
      release = resolve
    })
    const t = setup({ storage })
    await t.store.ready
    storage.setItem.mockImplementationOnce(async (key, value) => {
      await slow
      storage.data[key] = value
    })
    t.store.add(kettle)
    t.store.clear()
    release()
    await flush()
    await flush()
    expect(storage.data[KEY]).toBeUndefined()
    const restarted = t.restart()
    await restarted.ready
    expect(restarted.items).toEqual([])
  })

  test('wiped before the stored list is read: what is read is wiped too', async () => {
    const before = setup()
    await before.store.ready
    before.store.add(kettle)
    before.store.remove('7')
    before.store.add(lamp)
    await flush()
    const t = setup({ storage: before.storage })
    t.store.clear()
    await t.store.ready
    expect(t.store.items).toEqual([])
    await flush()
    const stored = JSON.parse(t.storage.data[KEY])
    expect(stored.items).toEqual([])
    expect(stored.removed).toEqual([])
  })

  test('forgetFavorites(shop) empties that shop\'s open store only', async () => {
    resetFavoritesForTests()
    const shop = PersonalizationFavorites.of({ shop_id: 'wiped', tracking: fakeTracking() })
    const other = PersonalizationFavorites.of({ shop_id: 'kept', tracking: fakeTracking() })
    await Promise.all([shop.ready, other.ready])
    shop.add(kettle)
    other.add(lamp)
    forgetFavorites('wiped')
    forgetFavorites('never-opened')
    expect(shop.items).toEqual([])
    expect(ids(other)).toEqual(['9'])
  })

  test('a block answer that comes after the wipe is the former customer\'s: dropped', async () => {
    const t = setup()
    await t.store.ready
    let answer
    const sdk = {
      shop_id: 'shop',
      recommend: jest.fn(
        () =>
          new Promise((resolve) => {
            answer = resolve
          }),
      ),
    }
    const log = jest.fn()
    const done = refreshFavorites({ sdk, store: t.store, blockCode: 'fav-wipe', log })
    t.store.clear()
    answer({ title: 'Favorites', recommends: [apiProduct('31')] })
    await done
    expect(t.store.items).toEqual([])
    expect(log).toHaveBeenCalledWith('favorites block fav-wipe: the favorites were cleared meanwhile, the answer is dropped')
  })
})

describe('Favorites — one store per shop', () => {
  beforeEach(() => resetFavoritesForTests())

  test('of(sdk) is the same store for the shop, events go through the instance tracking', async () => {
    await AsyncStorage.removeItem(favoritesKey('shop-of'))
    const tracking = fakeTracking()
    const sdk = { shop_id: 'shop-of', tracking }
    const store = PersonalizationFavorites.of(sdk)
    expect(PersonalizationFavorites.of(sdk)).toBe(store)
    await store.ready
    const later = { shop_id: 'shop-of', tracking: fakeTracking() }
    expect(PersonalizationFavorites.of(later)).toBe(store)
    store.add(kettle)
    expect(later.tracking.calls).toEqual([['addToFavorites', '7']])
    expect(tracking.calls).toEqual([])
    expect(PersonalizationFavorites.of({ shop_id: 'other', tracking })).not.toBe(store)
    await flush()
    expect(JSON.parse(await AsyncStorage.getItem(favoritesKey('shop-of'))).items.map((item) => item.id)).toEqual(['7'])
    expect(() => PersonalizationFavorites.of(null)).toThrow()
  })

  test('the kit exports the store and the screen', () => {
    expect(ui.PersonalizationFavorites).toBe(PersonalizationFavorites)
    expect(typeof ui.PersonalizationFavoritesScreen).toBe('function')
  })
})

describe('Favorites screen without UI', () => {
  test('a loader while the list is empty and the device or the block has not answered; then the empty state', () => {
    expect(favoritesView({ count: 0, loaded: false, requesting: false })).toBe('loader')
    expect(favoritesView({ count: 0, loaded: true, requesting: true })).toBe('loader')
    expect(favoritesView({ count: 0, loaded: true, requesting: false })).toBe('empty')
    expect(favoritesView({ count: 2, loaded: false, requesting: true })).toBe('list')
  })

  test('the block code: a trimmed string, anything else is no block', () => {
    expect(favoritesBlockCode(' abc ')).toBe('abc')
    expect([null, undefined, '', '  ', 5].map(favoritesBlockCode)).toEqual([null, null, null, null, null])
  })

  test('the block is asked as the recommender block asks it, and its answer is merged', async () => {
    const products = [apiProduct('31'), apiProduct('32')]
    const sdk = { shop_id: 'shop', recommend: jest.fn(async () => ({ title: 'Favorites', recommends: products })) }
    expect(await loadFavoritesBlock(sdk, 'fav')).toEqual(products)
    expect(sdk.recommend).toHaveBeenCalledWith('fav', { extended: 1 })
    const t = setup()
    await t.store.ready
    t.store.add(kettle)
    await refreshFavorites({ sdk, store: t.store, blockCode: 'fav', log: jest.fn() })
    expect(ids(t.store)).toEqual(['7', '31', '32'])
    expect(t.tracking.calls).toEqual([['addToFavorites', '7']])
  })

  test.each([
    ['an error body', async () => ({ status: 'error', message: 'Shop not found' })],
    ['a failed request', async () => new Error('Network Error')],
    ['a rejected promise', () => Promise.reject(new Error('offline'))],
    ['an empty answer', async () => ({ title: 'Favorites', recommends: [] })],
    ['a throwing method', () => {
      throw new Error('released')
    }],
  ])('%s leaves the list as it is: a line in the log, no screen of its own', async (name, recommend) => {
    const t = setup()
    await t.store.ready
    t.store.add(kettle)
    const before = t.store.items
    const log = jest.fn()
    const onError = jest.fn()
    await refreshFavorites({ sdk: { shop_id: 'shop', recommend: jest.fn(recommend) }, store: t.store, blockCode: 'fav', log, onError })
    expect(t.store.items).toBe(before)
    expect(log).toHaveBeenCalledTimes(1)
    expect(onError).toHaveBeenCalledTimes(name === 'an empty answer' ? 0 : 1)
  })
})
