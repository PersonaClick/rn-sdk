import * as ui from '../ui'
import {
  ACCOUNT_BALANCE_LABEL,
  ACCOUNT_ITEMS,
  ACCOUNT_LEVEL_LABEL,
  ACCOUNT_SCREEN_NAME,
  ACCOUNT_TEXTS,
  accountBadge,
  accountInitials,
  accountLoyaltyCard,
  accountMenu,
  accountProfile,
  accountTexts,
} from '../components/widgets/accountSupport'

// The kit's account main screen without UI: the menu items of the host's handlers, the badges, the
// profile and its initials, the loyalty card. Only mocks; the rendered screen —
// app/__tests__/accountScreen.test.tsx.

const noop = () => {}
const all = {
  onOrders: noop,
  onFavorites: noop,
  onMessages: noop,
  onReviews: noop,
  onSubscriptions: noop,
  onLogout: noop,
}

describe('Account — the menu', () => {
  test('the kit exports the screen; its popups code is "account"', () => {
    expect(typeof ui.PersonalizationAccountScreen).toBe('function')
    expect(ACCOUNT_SCREEN_NAME).toBe('account')
  })

  test('the items of the mock-up in order, each with its icon, handler and badge', () => {
    expect(ACCOUNT_ITEMS.map(({ id, icon, handler, badge }) => [id, icon, handler, badge])).toEqual([
      ['orders', 'bags', 'onOrders', 'ordersBadge'],
      ['favorites', 'heart', 'onFavorites', 'favoritesBadge'],
      ['messages', 'messageCenter', 'onMessages', 'messagesBadge'],
      ['reviews', 'star', 'onReviews', 'reviewsBadge'],
      ['subscriptions', 'envelope', 'onSubscriptions', 'subscriptionsBadge'],
      ['logout', 'logOut', 'onLogout', null],
    ])
    // Every icon is the kit's.
    expect(ACCOUNT_ITEMS.every((item) => typeof ui.PERSONALIZATION_ICONS[item.icon] === 'string')).toBe(true)
  })

  test('an item without a handler is not shown; a handler that is not a function neither', () => {
    expect(accountMenu({})).toEqual([])
    expect(accountMenu(undefined)).toEqual([])
    const items = accountMenu({ onFavorites: noop, onSubscriptions: noop, onOrders: 'x', onLogout: null })
    expect(items.map((item) => item.id)).toEqual(['favorites', 'subscriptions'])
    expect(accountMenu(all).map((item) => item.label)).toEqual(['Orders', 'Favorites', 'Messages', 'Reviews', 'Subscriptions', 'Log out'])
  })

  test('each item carries its own handler; "Log out" has no arrow, the others have', () => {
    const handlers = Object.fromEntries(Object.keys(all).map((key) => [key, jest.fn()]))
    const items = accountMenu(handlers)
    items.forEach((item) => item.onPress())
    for (const key of Object.keys(handlers)) expect(handlers[key]).toHaveBeenCalledTimes(1)
    expect(items.map((item) => [item.id, item.arrow])).toEqual([
      ['orders', true],
      ['favorites', true],
      ['messages', true],
      ['reviews', true],
      ['subscriptions', true],
      ['logout', false],
    ])
  })

  test('a badge: a number above zero is shown; null, 0 and the rest are not', () => {
    expect([2, 33, 1, 120].map(accountBadge)).toEqual(['2', '33', '1', '120'])
    expect([null, undefined, 0, -3, 0.5, NaN, Infinity, '2', {}].map(accountBadge)).toEqual([null, null, null, null, null, null, null, null, null])
    const items = accountMenu({ ...all, ordersBadge: 2, reviewsBadge: 33, messagesBadge: 0, favoritesBadge: null, subscriptionsBadge: 5 })
    expect(Object.fromEntries(items.map((item) => [item.id, item.badge]))).toEqual({
      orders: '2',
      favorites: null,
      messages: null,
      reviews: '33',
      subscriptions: '5',
      logout: null,
    })
  })

  test('texts of the host replace the kit\'s; an empty one keeps the default', () => {
    expect(accountTexts(undefined)).toEqual(ACCOUNT_TEXTS)
    const texts = accountTexts({ ordersText: 'Заказы', logoutText: '', reviewsText: 5, editLabel: 'Изменить' })
    expect(texts).toMatchObject({ ordersText: 'Заказы', logoutText: 'Log out', reviewsText: 'Reviews', editLabel: 'Изменить' })
    expect(accountMenu(all, texts).map((item) => item.label)[0]).toBe('Заказы')
  })
})

describe('Account — the profile', () => {
  test('initials: the first letters of the first two words that have letters, in capitals', () => {
    expect(accountInitials('User Name')).toBe('UN')
    expect(accountInitials('  oleg  ')).toBe('O')
    expect(accountInitials('анна мария петрова')).toBe('АМ')
    expect(accountInitials('Jean-Luc Picard')).toBe('JP')
    // A letter outside the basic plane stays whole; a word without letters gives none.
    expect(accountInitials('\uD835\uDC9Clice Bob')).toBe('\uD835\uDC9CB')
    expect(accountInitials('😀 Smile')).toBe('S')
    // A phone as the name (signed in by phone): no letters, no initials.
    expect(accountInitials('+7 (999) 123-45-67')).toBe('')
    expect(accountInitials('+7 Anna (Lee)')).toBe('AL')
    expect([undefined, null, '', '   ', 7].map(accountInitials)).toEqual(['', '', '', '', ''])
  })

  test('no profile or no name — no card; a name — the card with its details and initials', () => {
    expect([null, undefined, 'User', {}, { name: '  ' }, { name: 5 }].map(accountProfile)).toEqual([null, null, null, null, null, null])
    expect(accountProfile({ name: 'User Name', details: '+7 (123) 123-45-67' })).toEqual({
      name: 'User Name',
      details: '+7 (123) 123-45-67',
      initials: 'UN',
      onEdit: undefined,
    })
    expect(accountProfile({ name: 'User Name', details: '' }).details).toBeUndefined()
  })

  test('onEdit is the pencil; not a function — none', () => {
    const onEdit = jest.fn()
    expect(accountProfile({ name: 'U', onEdit }).onEdit).toBe(onEdit)
    expect(accountProfile({ name: 'U', onEdit: 'x' }).onEdit).toBeUndefined()
  })
})

describe('Account — the loyalty card', () => {
  test('no loyalty — no card', () => {
    expect([null, undefined, 'x'].map(accountLoyaltyCard)).toEqual([null, null, null])
  })

  test('the balance with "bonuses" in the header, the level as the "LEVEL" field, stamps, the code and the pictures', () => {
    const logo = { uri: 'logo' }
    const stripe = { uri: 'stripe' }
    expect(
      accountLoyaltyCard({ balance: '50 550', level: 'Basic', code: '2000012345678', stamps: 2, stampsTotal: 5, logoSource: logo, stripeSource: stripe }),
    ).toEqual({
      logoSource: logo,
      balanceLabel: ACCOUNT_BALANCE_LABEL,
      balanceValue: '50 550',
      stripeSource: stripe,
      emblemSource: undefined,
      stamps: 2,
      stampsTotal: 5,
      fields: [{ label: ACCOUNT_LEVEL_LABEL, value: 'Basic' }],
      code: '2000012345678',
    })
    expect([ACCOUNT_BALANCE_LABEL, ACCOUNT_LEVEL_LABEL]).toEqual(['bonuses', 'LEVEL'])
  })

  test('labels of the host; a number balance as it is; nothing of a part — no part', () => {
    const card = accountLoyaltyCard({ balance: 50550, balanceLabel: 'бонусы', level: 'Базовый', levelLabel: 'Уровень' })
    expect(card).toMatchObject({ balanceLabel: 'бонусы', balanceValue: '50550', fields: [{ label: 'Уровень', value: 'Базовый' }] })
    const empty = accountLoyaltyCard({})
    expect(empty).toMatchObject({ balanceLabel: undefined, balanceValue: undefined, fields: [], code: undefined, stamps: 0, stampsTotal: 0 })
    expect(accountLoyaltyCard({ balance: 0 }).balanceValue).toBe('0')
    expect(accountLoyaltyCard({ balance: '', stamps: -1, stampsTotal: 'x' })).toMatchObject({ balanceValue: undefined, stamps: 0, stampsTotal: 0 })
  })
})
