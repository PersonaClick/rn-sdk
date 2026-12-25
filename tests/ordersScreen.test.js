import * as ui from '../ui'
import {
  ORDER_BUTTONS,
  ORDER_SCREEN_NAME,
  ORDER_TEXTS,
  ORDERS_SCREEN_NAME,
  ORDERS_TEXTS,
  defaultOrderQuantity,
  defaultOrdersTab,
  formatOrderText,
  loadOrders,
  orderButtons,
  orderItems,
  orderProducts,
  orderQuantityText,
  orderTexts,
  orderTitle,
  ordersOf,
  ordersTexts,
  ordersView,
  splitOrders,
} from '../components/widgets/ordersSupport'
import { orderTotalsRow, orderTotalsRows, orderTotalsTone, orderTotalsToneColor } from '../components/design-system/OrderTotalsView'
import { PERSONALIZATION_COLORS } from '../constants/colors.constants'

// The kit's orders screens without UI: the host's orders, the tabs, what the list shows, the products
// of a card, the order's title and buttons, the rows of the totals. Only mocks; the rendered screens —
// app/__tests__/ordersScreen.test.tsx.

const order = (id, extra = {}) => ({ id, statusText: `Order ${id}`, finished: false, items: [], ...extra })

describe('Orders — the kit', () => {
  test('exports both screens and the totals view; the popups codes are "orders" and "order"', () => {
    expect(typeof ui.PersonalizationOrdersScreen).toBe('function')
    expect(typeof ui.PersonalizationOrderScreen).toBe('function')
    expect(typeof ui.PersonalizationOrderTotalsView).toBe('function')
    // PersonalizationOrderTotals is the data type only.
    expect(ui.PersonalizationOrderTotals).toBeUndefined()
    expect([ORDERS_SCREEN_NAME, ORDER_SCREEN_NAME]).toEqual(['orders', 'order'])
  })

  test('the texts of the kit; the host replaces any with a non-empty string', () => {
    expect(ORDERS_TEXTS).toEqual({
      title: 'Orders',
      currentText: 'Current',
      finishedText: 'Finished',
      noCurrentText: 'No current orders',
      noFinishedText: 'No finished orders',
      emptyText: "You haven't ordered anything yet.",
      startShoppingText: 'Place an order',
      errorText: 'Could not load the orders.',
      retryText: 'Retry',
    })
    expect(ORDER_TEXTS).toEqual({ titleFormat: 'Order #%s', repeatText: 'Repeat', returnText: 'Return', cancelText: 'Cancel' })
    expect(ordersTexts({ title: 'Заказы', currentText: '', finishedText: 5, unknown: 'x' })).toEqual({ ...ORDERS_TEXTS, title: 'Заказы' })
    expect(orderTexts({ titleFormat: 'Заказ № %s', cancelText: null })).toEqual({ ...ORDER_TEXTS, titleFormat: 'Заказ № %s' })
    expect(ordersTexts(undefined)).toEqual(ORDERS_TEXTS)
  })
})

describe('Orders — the list', () => {
  test('orders of the host in its order: an object with an id; a repeated id keeps the first', () => {
    const list = [order('1'), null, 'x', { statusText: 'no id' }, order(''), order('2'), order('1', { statusText: 'again' }), order('3')]
    expect(ordersOf(list).map((item) => [item.id, item.statusText])).toEqual([
      ['1', 'Order 1'],
      ['2', 'Order 2'],
      ['3', 'Order 3'],
    ])
    expect(ordersOf(undefined)).toEqual([])
    expect(ordersOf({ length: 1, 0: order('1') })).toEqual([])
  })

  test('the tabs by `finished`, each in the order of the host; only `true` is finished', () => {
    const { current, finished } = splitOrders([
      order('a', { finished: true }),
      order('b'),
      order('c', { finished: 'yes' }),
      order('d', { finished: true }),
      order('e', { finished: false }),
    ])
    expect(current.map((item) => item.id)).toEqual(['b', 'c', 'e'])
    expect(finished.map((item) => item.id)).toEqual(['a', 'd'])
  })

  test('the tab by default: Current; Finished only when there are no current orders and there are finished', () => {
    const tab = (list) => defaultOrdersTab(splitOrders(list))
    expect(tab([order('a'), order('b', { finished: true })])).toBe('current')
    expect(tab([order('b', { finished: true })])).toBe('finished')
    expect(tab([order('a')])).toBe('current')
    expect(tab([])).toBe('current')
  })

  test('what it shows: the loader, the error, "no orders" or the tabs', () => {
    expect(ordersView({ status: 'loading', orders: [order('a')] })).toBe('loader')
    expect(ordersView({ status: 'error', orders: [] })).toBe('error')
    expect(ordersView({ status: 'content', orders: [] })).toBe('empty')
    expect(ordersView({ status: 'content', orders: [null, { id: '' }] })).toBe('empty')
    expect(ordersView({ status: 'content', orders: [order('a', { finished: true })] })).toBe('list')
  })

  test('the loader of the host: an array; a rejection, a throw or not an array is an error; no loader — no orders', async () => {
    const list = [order('a')]
    await expect(loadOrders(() => Promise.resolve(list))).resolves.toBe(list)
    await expect(loadOrders(() => list)).resolves.toBe(list)
    await expect(loadOrders(undefined)).resolves.toEqual([])
    await expect(loadOrders(null)).resolves.toEqual([])
    const failure = new Error('offline')
    await expect(loadOrders(() => Promise.reject(failure))).rejects.toBe(failure)
    await expect(
      loadOrders(() => {
        throw failure
      }),
    ).rejects.toBe(failure)
    await expect(loadOrders(() => Promise.resolve({ orders: list }))).rejects.toThrow('loadOrders must resolve with an array of orders')
    await expect(loadOrders(async () => undefined)).rejects.toThrow(TypeError)
  })
})

describe('Orders — the products of a card', () => {
  test('the quantity badge: "1 pc", "2 pcs" by default, the host\'s quantityText of the whole number; under 1 or not a number — no badge', () => {
    expect([1, 2, 2.7, 12].map((quantity) => orderQuantityText(quantity))).toEqual(['1 pc', '2 pcs', '2 pcs', '12 pcs'])
    expect(defaultOrderQuantity(5)).toBe('5 pcs')
    const format = jest.fn((quantity) => `${quantity} шт.`)
    expect(orderQuantityText(3.9, format)).toBe('3 шт.')
    expect(format).toHaveBeenCalledWith(3)
    expect([0, -1, NaN, Infinity, '2', undefined].map((quantity) => orderQuantityText(quantity, format))).toEqual([undefined, undefined, undefined, undefined, undefined, undefined])
    // Nothing to say, or a formatter that throws — no badge; not a function — the kit's.
    expect([() => '', () => null, () => 3].map((empty) => orderQuantityText(2, empty))).toEqual([undefined, undefined, undefined])
    expect(
      orderQuantityText(2, () => {
        throw new Error('format')
      }),
    ).toBeUndefined()
    expect(orderQuantityText(2, null)).toBe('2 pcs')
  })

  test('picture, badge, price and the screen reader label; source is above imageUrl; an item without an id is not drawn', () => {
    const asset = 42
    const products = orderProducts(
      order('a', {
        items: [
          { id: '1', name: 'Kettle', price: '1 500 ₽', imageUrl: 'https://shop.test/1.jpg', quantity: 2 },
          { id: '2', price: '990 ₽', source: asset, imageUrl: 'https://shop.test/2.jpg', quantity: 1 },
          { id: '', name: 'No id', price: '1 ₽', quantity: 1 },
          null,
          { id: '3', name: 'Lamp', price: 0, quantity: 0 },
        ],
      }),
    )
    expect(products).toEqual([
      { id: '1', source: { uri: 'https://shop.test/1.jpg' }, quantityText: '2 pcs', price: '1 500 ₽', accessibilityLabel: 'Kettle, 2 pcs, 1 500 ₽' },
      { id: '2', source: asset, quantityText: '1 pc', price: '990 ₽', accessibilityLabel: '1 pc, 990 ₽' },
      { id: '3', source: undefined, quantityText: undefined, price: '', accessibilityLabel: 'Lamp' },
    ])
    expect(orderProducts(order('a', { items: [{ id: '1', price: '1 ₽', quantity: 4 }] }), (quantity) => `${quantity} шт.`)[0].quantityText).toBe('4 шт.')
    expect(orderItems(null)).toEqual([])
    expect(orderItems(order('a', { items: 'x' }))).toEqual([])
  })
})

describe('Order — the title and the buttons', () => {
  test('the title: the format with the number, without it the id', () => {
    expect(orderTitle(order('o-1', { number: '345' }))).toBe('Order #345')
    expect(orderTitle(order('o-1'))).toBe('Order #o-1')
    expect(orderTitle(order('o-1', { number: '' }))).toBe('Order #o-1')
    expect(orderTitle(order('o-1', { number: '345' }), 'Заказ № %s')).toBe('Заказ № 345')
    expect(orderTitle(null)).toBe('Order #')
    expect(formatOrderText('%s of %s', 3)).toBe('3 of 3')
    expect(formatOrderText('Order', 3)).toBe('Order')
  })

  test('the buttons of the mock-up in order, each only with its handler', () => {
    expect(ORDER_BUTTONS.map(({ id, icon, handler }) => [id, icon, handler])).toEqual([
      ['repeat', 'arrowRotateCw', 'onRepeat'],
      ['return', 'arrowToTopBar', 'onReturn'],
      ['cancel', 'crossLarge', 'onCancel'],
    ])
    // Every icon is the kit's.
    expect(ORDER_BUTTONS.every((button) => typeof ui.PERSONALIZATION_ICONS[button.icon] === 'string')).toBe(true)
    const noop = () => {}
    expect(orderButtons({}).map((button) => button.id)).toEqual([])
    expect(orderButtons(undefined)).toEqual([])
    expect(orderButtons({ onRepeat: noop, onCancel: noop, onReturn: 'x' }).map((button) => [button.id, button.label])).toEqual([
      ['repeat', 'Repeat'],
      ['cancel', 'Cancel'],
    ])
    expect(orderButtons({ onReturn: noop }, orderTexts({ returnText: 'Вернуть' }))[0]).toEqual({ id: 'return', label: 'Вернуть', icon: 'arrowToTopBar', handler: noop })
  })
})

describe('Order totals — the rows', () => {
  test('a row with a label or a value; the note only as a non-empty string', () => {
    expect(orderTotalsRows([
      { label: 'Subtotal', value: '2 000 ₽' },
      { label: 'Delivery', note: 'Courier:', value: '250 ₽' },
      { label: 'Bonuses', note: '', value: '−500' },
      { label: '', value: '' },
      null,
      'x',
      { value: '1 ₽' },
    ])).toEqual([
      { label: 'Subtotal', value: '2 000 ₽', note: null, tone: 'neutral' },
      { label: 'Delivery', value: '250 ₽', note: 'Courier:', tone: 'neutral' },
      { label: 'Bonuses', value: '−500', note: null, tone: 'neutral' },
      { label: '', value: '1 ₽', note: null, tone: 'neutral' },
    ])
    expect(orderTotalsRows(undefined)).toEqual([])
    expect(orderTotalsRow(null)).toBeNull()
    expect(orderTotalsRow({ label: 'Paid', value: '1 250 ₽' })).toEqual({ label: 'Paid', value: '1 250 ₽', note: null, tone: 'neutral' })
  })

  test('the tone of a value: neutral by default, success / warning / danger as given, anything else — neutral', () => {
    expect(['neutral', 'success', 'warning', 'danger', undefined, null, 'info', 'toString', 3].map(orderTotalsTone)).toEqual([
      'neutral',
      'success',
      'warning',
      'danger',
      'neutral',
      'neutral',
      'neutral',
      'neutral',
      'neutral',
    ])
    expect(orderTotalsRow({ label: 'Discount', value: '−500 ₽', tone: 'success' }).tone).toBe('success')
    for (const scheme of ['light', 'dark']) {
      const colors = PERSONALIZATION_COLORS[scheme]
      expect(['neutral', 'success', 'warning', 'danger', 'other'].map((tone) => orderTotalsToneColor(colors, tone))).toEqual([
        colors.textPrimary,
        colors.semanticSuccess,
        colors.semanticWarning,
        colors.semanticDanger,
        colors.textPrimary,
      ])
    }
  })
})
