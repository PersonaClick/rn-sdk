/**
 * Сообщения кабинета без UI: тексты по умолчанию, группы и страницы хоста, лента по датам, слияние
 * страниц. Виджеты — MessagesScreen (группы) и MessageGroupScreen (лента группы).
 *
 * Сообщения — рассылки, которые магазин уже отправил покупателю; это не чат. Данные — только от хоста:
 * история уведомлений (`GET /notifications`) требует секрет магазина, а кит его не хранит и не шлёт.
 * Даты и время хост форматирует сам — кит строки не локализует.
 */

/** Коды экранов для попапов v3 по умолчанию: группы и лента группы. */
export const MESSAGES_SCREEN_NAME = 'messages'
export const MESSAGE_GROUP_SCREEN_NAME = 'message_group'

/** Тексты списка групп по умолчанию; хост заменяет любые своими (пустая строка — умолчание). */
export const MESSAGES_TEXTS = Object.freeze({
  title: 'Messages',
  readAllLabel: 'Mark all as read',
  emptyText: 'You have no messages yet.',
  errorText: 'Could not load the messages.',
  retryText: 'Retry',
  readAllErrorText: 'Could not mark the messages as read. Try again.',
})

/** Тексты ленты группы по умолчанию. */
export const MESSAGE_GROUP_TEXTS = Object.freeze({
  emptyText: 'No messages here yet.',
  errorText: 'Could not load the messages.',
  retryText: 'Retry',
})

/** Тексты списка групп: умолчания кита, поверх — непустые строки хоста. */
export function messagesTexts(overrides) {
  return texts(MESSAGES_TEXTS, overrides)
}

/** Тексты ленты: умолчания кита, поверх — непустые строки хоста. */
export function messageGroupTexts(overrides) {
  return texts(MESSAGE_GROUP_TEXTS, overrides)
}

function texts(defaults, overrides) {
  const result = { ...defaults }
  if (overrides && typeof overrides === 'object') {
    for (const key of Object.keys(defaults)) {
      const value = overrides[key]
      if (hasText(value)) result[key] = value
    }
  }
  return result
}

// --- Группы -------------------------------------------------------------------------------------

/** Группы хоста, которые рисуются, по порядку хоста: объект с непустым `id`; повтор id — остаётся первая. */
export function inboxGroupsOf(list) {
  return uniqueById(list)
}

/** Непрочитанные группы целым числом; не число и меньше 1 — 0. */
export function inboxUnread(group) {
  const count = group && typeof group === 'object' ? Math.floor(Number(group.unreadCount)) : 0
  return count > 0 ? count : 0
}

/** Есть ли непрочитанные хоть в одной группе. */
export function hasUnread(groups) {
  return groups.some((group) => inboxUnread(group) > 0)
}

/** Те же группы без непрочитанных. */
export function readGroups(groups) {
  return groups.map((group) => (inboxUnread(group) > 0 ? { ...group, unreadCount: 0 } : group))
}

/**
 * Аватар группы для MessageGroup и PageTitle: картинка (`source` главнее `imageUrl`), инициалы (нет —
 * первая буква названия) и подложка `avatarView`.
 */
export function inboxAvatar(group) {
  const source = group.source && (typeof group.source === 'object' || typeof group.source === 'number') ? group.source : undefined
  const title = hasText(group.title) ? group.title.trim() : ''
  return {
    initials: hasText(group.initials) ? group.initials : (Array.from(title)[0] ?? '').toUpperCase(),
    source: source ?? (hasText(group.imageUrl) ? { uri: group.imageUrl } : undefined),
    view: hasText(group.avatarView) ? group.avatarView : 'neutral',
  }
}

/** Загрузчик групп хоста: промис массива. Исключение, отклонённый промис и ответ не-массив — ошибка. */
export function loadInboxGroups(loader) {
  return call(() => loader()).then((list) => {
    if (!Array.isArray(list)) throw new TypeError('loadGroups must resolve with an array of message groups')
    return inboxGroupsOf(list)
  })
}

// --- Страницы ленты -----------------------------------------------------------------------------

/**
 * Страница хоста: `{ messages, hasMore }`, новые первыми. Пустая страница — конец, даже если хост
 * сказал `hasMore`. Исключение, отклонённый промис и ответ без массива `messages` — ошибка.
 */
export function loadInboxPage(loader, page) {
  return call(() => loader(page)).then((answer) => {
    if (!answer || !Array.isArray(answer.messages)) {
      throw new TypeError('loadMessages must resolve with { messages, hasMore }')
    }
    return { messages: uniqueById(answer.messages), hasMore: answer.hasMore === true && answer.messages.length > 0 }
  })
}

/** Сколько страниц подряд без единого нового сообщения грузить дальше: потом — конец ленты. */
export const MAX_REPEATED_PAGES = 5

/** Старые сообщения следующей страницы — за известными, без повторов: новые сообщения сдвигают страницы. */
export function appendMessages(messages, older) {
  const known = new Set(messages.map((message) => message.id))
  const fresh = older.filter((message) => !known.has(message.id))
  return fresh.length > 0 ? [...messages, ...fresh] : messages
}

/**
 * Страница 1 при повторном показе поверх ленты. На своём отрезке она — правда: её сообщения в её
 * порядке, за ними — загруженные раньше, которые старше последнего общего; чего на отрезке больше нет,
 * убирается. `null` — лента заменяется страницей целиком: ни одного общего `id` или у известного
 * сообщения другая `date` (прошла полночь — у старых страниц подписи дней тоже прежние).
 */
export function mergeFirstPage(messages, first) {
  const page = new Map(first.map((message) => [message.id, message]))
  let last = -1
  for (let i = 0; i < messages.length; i += 1) {
    const again = page.get(messages[i].id)
    if (!again) continue
    if (dateOf(again) !== dateOf(messages[i])) return null
    last = i
  }
  if (last < 0) return null
  return [...first, ...messages.slice(last + 1)]
}

/**
 * Строки ленты для перевёрнутого списка, НОВЫЕ ПЕРВЫМИ. Дата стоит в строке самого старого сообщения
 * своей секции, над ним: подряд идущие сообщения одной `date` — одна секция, без даты — без неё. Своей
 * строки у даты нет: список держит на месте строку, а не точку, и подпись, которая сменилась или
 * переехала, увела бы ленту.
 */
export function inboxRows(messages) {
  return messages.map((message, index) => {
    const date = dateOf(message)
    const next = messages[index + 1]
    return { key: message.id, message, date: date && !(next && dateOf(next) === date) ? date : '' }
  })
}

const dateOf = (message) => (hasText(message.date) ? message.date : '')

/** Нажимается ли сообщение при обработчике хоста: `clickable` по умолчанию `true`. */
export function isClickable(message) {
  return message.clickable !== false
}

/** Непрочитанные, о которых хосту ещё не сообщали; их id добавляются в `reported`. */
export function takeUnread(messages, reported) {
  const unread = messages.filter((message) => message.unread === true && !reported.has(message.id))
  unread.forEach((message) => reported.add(message.id))
  return unread
}

function uniqueById(list) {
  if (!Array.isArray(list)) return []
  const seen = new Set()
  return list.filter((item) => {
    if (!item || typeof item !== 'object' || !hasText(item.id) || seen.has(item.id)) return false
    seen.add(item.id)
    return true
  })
}

/** Вызов хоста промисом: исключение — отклонённый промис. */
function call(run) {
  try {
    return Promise.resolve(run())
  } catch (error) {
    return Promise.reject(error)
  }
}

function hasText(value) {
  return typeof value === 'string' && value.length > 0
}
