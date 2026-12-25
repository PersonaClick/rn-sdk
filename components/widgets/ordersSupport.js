/**
 * Заказы кабинета без UI: тексты по умолчанию, заказы хоста, вкладки Current / Finished, что
 * показать, товары карточки, заголовок и кнопки экрана заказа. Виджеты — OrdersScreen и OrderScreen.
 *
 * Заказы — только от хоста: история заказов (`orders/by_user`) требует секрет магазина, а кит его не
 * хранит и не шлёт. Даты, статусы словами и способ получения хост форматирует сам — кит строки не
 * локализует и статусы не переводит.
 */

/** Коды экранов для попапов v3 по умолчанию: список и заказ. */
export const ORDERS_SCREEN_NAME = 'orders'
export const ORDER_SCREEN_NAME = 'order'

/** Бейдж количества товара по умолчанию: «1 pc», «2 pcs». */
export function defaultOrderQuantity(quantity) {
  return quantity === 1 ? '1 pc' : `${quantity} pcs`
}

/** Тексты списка заказов по умолчанию; хост заменяет любые своими (пустая строка — умолчание). */
export const ORDERS_TEXTS = Object.freeze({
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

/** Тексты экрана заказа по умолчанию; `titleFormat` — `%s` — номер заказа (нет — его id). */
export const ORDER_TEXTS = Object.freeze({
  titleFormat: 'Order #%s',
  repeatText: 'Repeat',
  returnText: 'Return',
  cancelText: 'Cancel',
})

/** Тексты списка: умолчания кита, поверх — непустые строки хоста. */
export function ordersTexts(overrides) {
  return texts(ORDERS_TEXTS, overrides)
}

/** Тексты экрана заказа: умолчания кита, поверх — непустые строки хоста. */
export function orderTexts(overrides) {
  return texts(ORDER_TEXTS, overrides)
}

function texts(defaults, overrides) {
  const result = { ...defaults }
  if (overrides && typeof overrides === 'object') {
    for (const key of Object.keys(defaults)) {
      const value = overrides[key]
      if (typeof value === 'string' && value.length > 0) result[key] = value
    }
  }
  return result
}

/** Строка формата с подставленным значением: каждое `%s` — `value`. */
export function formatOrderText(format, value) {
  return String(format).split('%s').join(String(value))
}

/** Заголовок экрана заказа: формат с номером заказа, без номера — с его id («Order #345»). */
export function orderTitle(order, format = ORDER_TEXTS.titleFormat) {
  if (!order || typeof order !== 'object') return formatOrderText(format, '')
  const number = hasText(order.number) ? order.number : hasText(order.id) ? order.id : ''
  return formatOrderText(format, number)
}

/**
 * Заказы хоста, которые экран рисует, по порядку хоста: объект с непустым `id`; повтор id —
 * остаётся первый.
 */
export function ordersOf(list) {
  if (!Array.isArray(list)) return []
  const seen = new Set()
  return list.filter((order) => {
    if (!order || typeof order !== 'object' || !hasText(order.id) || seen.has(order.id)) return false
    seen.add(order.id)
    return true
  })
}

/** Товары заказа, которые рисуются: объекты с непустым `id`. */
export function orderItems(order) {
  if (!order || !Array.isArray(order.items)) return []
  return order.items.filter((item) => item && typeof item === 'object' && hasText(item.id))
}

/** Вкладки по `finished` (только `true` — завершённый): текущие и завершённые, порядок хоста в каждой. */
export function splitOrders(orders) {
  const current = []
  const finished = []
  for (const order of ordersOf(orders)) (order.finished === true ? finished : current).push(order)
  return { current, finished }
}

/**
 * Вкладка, пока пользователь не выбрал свою: Current; если текущих нет, а завершённые есть —
 * Finished.
 *
 * @returns {'current'|'finished'}
 */
export function defaultOrdersTab({ current, finished }) {
  return current.length === 0 && finished.length > 0 ? 'finished' : 'current'
}

/**
 * Что рисует список: загрузчик (первая загрузка), ошибка (первая загрузка не удалась), «нет заказов»
 * (загружено, а заказов нет ни в одной вкладке) или вкладки.
 *
 * @param {{ status: 'loading'|'content'|'error', orders: object[] }} state
 * @returns {'loader'|'error'|'empty'|'list'}
 */
export function ordersView({ status, orders }) {
  if (status === 'loading') return 'loader'
  if (status === 'error') return 'error'
  return ordersOf(orders).length > 0 ? 'list' : 'empty'
}

/**
 * Загрузчик хоста: промис массива заказов. Исключение, отклонённый промис и ответ не-массив —
 * ошибка загрузки (промис отклоняется). Нет загрузчика — заказов нет.
 */
export function loadOrders(loader) {
  if (typeof loader !== 'function') return Promise.resolve([])
  let request
  try {
    request = Promise.resolve(loader())
  } catch (error) {
    return Promise.reject(error)
  }
  return request.then((list) => {
    if (!Array.isArray(list)) throw new TypeError('loadOrders must resolve with an array of orders')
    return list
  })
}

/**
 * Текст бейджа количества: функция хоста `quantityText` (по умолчанию «1 pc», «2 pcs») от целого
 * числа. Число меньше 1 (в том числе 0 и отрицательное) или не число, пустой ответ и исключение
 * функции — без бейджа.
 */
export function orderQuantityText(quantity, quantityText = defaultOrderQuantity) {
  if (typeof quantity !== 'number' || !Number.isFinite(quantity) || quantity < 1) return undefined
  const format = typeof quantityText === 'function' ? quantityText : defaultOrderQuantity
  try {
    const text = format(Math.floor(quantity))
    return hasText(text) ? text : undefined
  } catch (error) {
    return undefined
  }
}

/** Картинка товара для Image: `source` хоста (как у карточек кита), иначе `imageUrl`. */
export function orderItemSource(item) {
  if (item.source && (typeof item.source === 'object' || typeof item.source === 'number')) return item.source
  return hasText(item.imageUrl) ? { uri: item.imageUrl } : undefined
}

/**
 * Товары заказа для OrderCard / OrderProduct: картинка, бейдж количества (функция хоста
 * `quantityText`), цена (строка хоста) и подпись для скринридера (название, количество, цена).
 */
export function orderProducts(order, quantityText = defaultOrderQuantity) {
  return orderItems(order).map((item) => {
    const badge = orderQuantityText(item.quantity, quantityText)
    const price = hasText(item.price) ? item.price : ''
    return {
      id: item.id,
      source: orderItemSource(item),
      quantityText: badge,
      price,
      accessibilityLabel: [hasText(item.name) ? item.name : null, badge, price || null].filter(Boolean).join(', ') || undefined,
    }
  })
}

/**
 * Кнопки панели экрана заказа по порядку макета: id, ключ текста, иконка (имя в
 * PERSONALIZATION_ICONS) и обработчик.
 */
export const ORDER_BUTTONS = Object.freeze([
  { id: 'repeat', text: 'repeatText', icon: 'arrowRotateCw', handler: 'onRepeat' },
  { id: 'return', text: 'returnText', icon: 'arrowToTopBar', handler: 'onReturn' },
  { id: 'cancel', text: 'cancelText', icon: 'crossLarge', handler: 'onCancel' },
])

/** Видимые кнопки: только с обработчиком хоста — что можно сделать с заказом, решает хост. */
export function orderButtons(props, texts = ORDER_TEXTS) {
  const source = props && typeof props === 'object' ? props : {}
  return ORDER_BUTTONS.filter((button) => typeof source[button.handler] === 'function').map((button) => ({
    id: button.id,
    label: texts[button.text],
    icon: button.icon,
    handler: source[button.handler],
  }))
}

function hasText(value) {
  return typeof value === 'string' && value.length > 0
}
