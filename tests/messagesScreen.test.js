import * as ui from '../ui'
import {
  MAX_REPEATED_PAGES,
  MESSAGE_GROUP_SCREEN_NAME,
  MESSAGE_GROUP_TEXTS,
  MESSAGES_SCREEN_NAME,
  MESSAGES_TEXTS,
  appendMessages,
  hasUnread,
  inboxAvatar,
  inboxGroupsOf,
  inboxRows,
  inboxUnread,
  isClickable,
  loadInboxGroups,
  loadInboxPage,
  mergeFirstPage,
  messageGroupTexts,
  messagesTexts,
  readGroups,
  takeUnread,
} from '../components/widgets/messagesSupport'

// The kit's messages screens without UI: the host's groups and pages, the feed's rows by date, the merge
// of pages. Only mocks; the rendered screens — app/__tests__/messagesScreen.test.tsx.

const group = (id, extra = {}) => ({ id, title: `Group ${id}`, ...extra })
const message = (id, date = 'Today', extra = {}) => ({ id, text: `Message ${id}`, date, ...extra })
const ids = (list) => list.map((item) => item.id)

describe('Messages — the kit', () => {
  test('exports both screens; the popups codes are "messages" and "message_group"', () => {
    expect(typeof ui.PersonalizationMessagesScreen).toBe('function')
    expect(typeof ui.PersonalizationMessageGroupScreen).toBe('function')
    expect([MESSAGES_SCREEN_NAME, MESSAGE_GROUP_SCREEN_NAME]).toEqual(['messages', 'message_group'])
  })

  test('the texts of the kit; the host replaces any with a non-empty string', () => {
    expect(MESSAGES_TEXTS).toEqual({
      title: 'Messages',
      readAllLabel: 'Mark all as read',
      emptyText: 'You have no messages yet.',
      errorText: 'Could not load the messages.',
      retryText: 'Retry',
      readAllErrorText: 'Could not mark the messages as read. Try again.',
    })
    expect(MESSAGE_GROUP_TEXTS).toEqual({ emptyText: 'No messages here yet.', errorText: 'Could not load the messages.', retryText: 'Retry' })
    expect(messagesTexts({ title: 'Сообщения', emptyText: '', retryText: 5 })).toEqual({ ...MESSAGES_TEXTS, title: 'Сообщения' })
    expect(messageGroupTexts({ emptyText: 'Пусто' })).toEqual({ ...MESSAGE_GROUP_TEXTS, emptyText: 'Пусто' })
    expect(messageGroupTexts(undefined)).toEqual(MESSAGE_GROUP_TEXTS)
  })
})

describe('Messages — the groups', () => {
  test('groups with an id in the order of the host; a repeated id keeps the first', () => {
    expect(ids(inboxGroupsOf([group('b'), null, group(''), group('a'), group('b', { title: 'again' }), 'x']))).toEqual(['b', 'a'])
    expect(inboxGroupsOf(undefined)).toEqual([])
  })

  test('the unread are a whole number from 1, else none; reading them all makes every one 0', () => {
    expect([5, 2.9, '3', 0, -1, NaN, null, undefined].map((unreadCount) => inboxUnread({ unreadCount }))).toEqual([5, 2, 3, 0, 0, 0, 0, 0])
    const groups = [group('a', { unreadCount: 2 }), group('b')]
    expect(hasUnread(groups)).toBe(true)
    expect(hasUnread(readGroups(groups))).toBe(false)
    expect(readGroups(groups)[1]).toBe(groups[1])
    expect(groups[0].unreadCount).toBe(2)
  })

  test('the avatar: the first letter of the title without initials, source above imageUrl, neutral without a view', () => {
    expect(inboxAvatar(group('a', { title: ' orders' }))).toEqual({ initials: 'O', source: undefined, view: 'neutral' })
    expect(inboxAvatar({ id: 'a', title: '😀 fun', initials: '', avatarView: 'info' })).toMatchObject({ initials: '😀', view: 'info' })
    expect(inboxAvatar({ id: 'a', title: 'Orders', initials: 'OR', imageUrl: 'https://shop.test/a.png' })).toMatchObject({ initials: 'OR', source: { uri: 'https://shop.test/a.png' } })
    expect(inboxAvatar({ id: 'a', title: 'Orders', source: 42, imageUrl: 'https://shop.test/a.png' }).source).toBe(42)
    expect(inboxAvatar({})).toEqual({ initials: '', source: undefined, view: 'neutral' })
  })

  test('the loader of the groups: an array; a rejection, a throw or not an array is an error', async () => {
    const failure = new Error('offline')
    await expect(loadInboxGroups(() => [group('a'), group('a')])).resolves.toEqual([group('a')])
    await expect(loadInboxGroups(() => Promise.reject(failure))).rejects.toBe(failure)
    await expect(
      loadInboxGroups(() => {
        throw failure
      }),
    ).rejects.toBe(failure)
    await expect(loadInboxGroups(async () => ({ groups: [] }))).rejects.toThrow('loadGroups must resolve with an array')
  })
})

describe('Messages — the pages of a feed', () => {
  test('a page gets its number; an empty one is the end whatever hasMore says; no messages — an error', async () => {
    const loader = jest.fn(async () => ({ messages: [message('1'), message('1'), null], hasMore: true }))
    await expect(loadInboxPage(loader, 3)).resolves.toEqual({ messages: [message('1')], hasMore: true })
    expect(loader).toHaveBeenCalledWith(3)
    await expect(loadInboxPage(async () => ({ messages: [], hasMore: true }), 1)).resolves.toEqual({ messages: [], hasMore: false })
    await expect(loadInboxPage(async () => ({ messages: [message('1')] }), 1)).resolves.toMatchObject({ hasMore: false })
    for (const broken of [undefined, null, [], { messages: 'x' }]) {
      await expect(loadInboxPage(async () => broken, 1)).rejects.toThrow('loadMessages must resolve with { messages, hasMore }')
    }
  })

  test('older messages go after the known ones, the repeats dropped; only repeats — the same list', () => {
    const known = [message('5'), message('4')]
    expect(ids(appendMessages(known, [message('4'), message('3')]))).toEqual(['5', '4', '3'])
    expect(appendMessages(known, [message('5')])).toBe(known)
    expect(MAX_REPEATED_PAGES).toBe(5)
  })

  test('page 1 again: the new first, the known updated, the older kept; nothing in common — null', () => {
    const known = [message('5', 'Today', { unread: true }), message('4'), message('3')]
    const merged = mergeFirstPage(known, [message('7'), message('6'), message('5'), message('4')])
    expect(ids(merged)).toEqual(['7', '6', '5', '4', '3'])
    expect(merged[2]).toEqual(message('5'))
    expect(mergeFirstPage(known, [message('9')])).toBeNull()
    expect(mergeFirstPage(known, [])).toBeNull()
    expect(mergeFirstPage([], [message('1')])).toBeNull()
  })

  test('page 1 is the truth of its stretch: an unknown message takes its place, a missing one goes, the older stay', () => {
    const range = (from, to) => Array.from({ length: from - to + 1 }, (_, i) => message(`m${from - i}`))
    const loaded = range(40, 21)
    const without35 = (list) => list.filter(({ id }) => id !== 'm35')
    // m20 is older than all the known: the last, on the top of the screen, not a new one below.
    expect(ids(mergeFirstPage(loaded, without35(range(40, 20))))).toEqual(ids(without35(range(40, 20))))
    // With older pages loaded: what is older than the last common stays, a late one inside takes its place.
    const page = [...range(40, 38), message('late'), ...range(37, 30)]
    expect(ids(mergeFirstPage(loaded, without35(page)))).toEqual([...ids(without35(page)), ...ids(range(29, 21))])
  })

  test('a known message with another date (midnight has passed): null, the older pages have old dates too', () => {
    const loaded = [message('3', 'Today'), message('2', 'Yesterday'), message('1', 'Yesterday')]
    expect(mergeFirstPage(loaded, [message('4', 'Today'), message('3', 'Yesterday')])).toBeNull()
    expect(ids(mergeFirstPage(loaded, [message('4', 'Tomorrow'), message('3', 'Today')]))).toEqual(['4', '3', '2', '1'])
  })
})

describe('Messages — the rows of a feed', () => {
  const keys = (messages) => inboxRows(messages).flatMap((row) => (row.date ? [row.message.id, row.date] : [row.message.id]))

  test('for the inverted list: the newest first, the date with the oldest message of its section', () => {
    expect(keys([message('4', 'Today'), message('3', '20 December'), message('2', '20 December'), message('1', '19 December')])).toEqual([
      '4', 'Today', '3', '2', '20 December', '1', '19 December',
    ])
    expect(keys([])).toEqual([])
  })

  test('only messages next to each other share a section; no date — none is shown', () => {
    expect(keys([message('3', 'A'), message('2', 'B'), message('1', 'A'), message('0', '')])).toEqual(['3', 'A', '2', 'B', '1', 'A', '0'])
  })

  test('a row is a message, whatever its date: the list holds its place by the row', () => {
    const rowKeys = (list) => inboxRows(list).map((row) => row.key)
    expect(rowKeys([message('2', 'Today'), message('1', 'Today')])).toEqual(['2', '1'])
    expect(rowKeys([message('2', 'Yesterday'), message('1', 'Yesterday'), message('0', 'Yesterday')])).toEqual(['2', '1', '0'])
  })

  test('unread ones are taken once per id; clickable unless it is false', () => {
    const reported = new Set()
    expect(ids(takeUnread([message('2', 'A', { unread: true }), message('1', 'A', { unread: 'yes' })], reported))).toEqual(['2'])
    expect(ids(takeUnread([message('3', 'A', { unread: true }), message('2', 'A', { unread: true })], reported))).toEqual(['3'])
    expect([undefined, true, false].map((clickable) => isClickable({ clickable }))).toEqual([true, true, false])
  })
})
