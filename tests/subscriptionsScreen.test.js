import * as ui from '../ui'
import { SdkError } from '../lib/facade/errors'
import {
  SUBSCRIPTION_FLAGS,
  SUBSCRIPTION_ROWS,
  SUBSCRIPTIONS_SCREEN_NAME,
  SUBSCRIPTIONS_TEXTS,
  UNSUBSCRIBE_ALL_FLAGS,
  anyServiceOn,
  currentDeviceId,
  customChanges,
  customSavedFor,
  customSubscriptionRows,
  customValues,
  isUnknownClient,
  loadSubscriptions,
  needsCheck,
  rowChecked,
  saveSubscriptions,
  setRow,
  subscriptionFlags,
  subscriptionsRequest,
  subscriptionsTexts,
  unsubscribeAll,
  warnsLastService,
} from '../components/widgets/subscriptionsSupport'

// The kit's subscriptions screen without UI: the rows and their flags of the API, the request with
// the changed flags only, "Unsubscribe from all", the warning's rule and the save. Only mocks; the
// rendered screen — app/__tests__/subscriptionsScreen.test.tsx.

const row = (id) => SUBSCRIPTION_ROWS.find((entry) => entry.id === id)
const none = () => subscriptionFlags({})
const status = (on) => subscriptionFlags(Object.fromEntries(on.map((flag) => [flag, true])))

describe('Subscriptions — the rows and the flags of the API', () => {
  test('the kit exports the screen; its popups code is "subscriptions"', () => {
    expect(typeof ui.PersonalizationSubscriptionsScreen).toBe('function')
    expect(SUBSCRIPTIONS_SCREEN_NAME).toBe('subscriptions')
  })

  test('the table of the spec: service, promo, other', () => {
    expect(SUBSCRIPTION_ROWS.map(({ id, section, flags }) => [id, section, flags])).toEqual([
      ['email', 'service', ['emailTransactional']],
      ['sms', 'service', ['smsTransactional']],
      ['push', 'service', ['mobilePushTransactional']],
      ['mailings', 'promo', ['emailBulk', 'smsBulk', 'mobilePushBulk']],
      ['messengers', 'promo', ['telegramBulk', 'whatsappBulk', 'maxBulk']],
      ['triggered', 'other', ['emailChain', 'smsChain', 'mobilePushChain', 'telegramChain', 'whatsappChain', 'maxChain']],
    ])
    // Web push and wallet are not on the screen; they go only with "Unsubscribe from all".
    const shown = SUBSCRIPTION_ROWS.flatMap((entry) => entry.flags)
    expect(shown.filter((flag) => /^(webPush|wallet)/.test(flag))).toEqual([])
    expect(SUBSCRIPTION_FLAGS).toHaveLength(24)
  })

  test('the answer of check(): only a true is on; a non-object is an unexpected answer', () => {
    const flags = subscriptionFlags({ exists: true, emailBulk: true, smsBulk: 'yes', hasMobilePush: true, unknown: true })
    expect(Object.keys(flags).sort()).toEqual([...SUBSCRIPTION_FLAGS].sort())
    expect(flags.emailBulk).toBe(true)
    expect(flags.smsBulk).toBe(false)
    expect([null, undefined, 'x', [], 5].map(subscriptionFlags)).toEqual([null, null, null, null, null])
  })

  test('a composite row is on when any of its flags is on', () => {
    expect(rowChecked(row('mailings'), none())).toBe(false)
    expect(rowChecked(row('mailings'), status(['smsBulk']))).toBe(true)
    expect(rowChecked(row('messengers'), status(['maxBulk']))).toBe(true)
    expect(rowChecked(row('triggered'), status(['whatsappChain']))).toBe(true)
    // A flag of another row does not count.
    expect(rowChecked(row('triggered'), status(['emailBulk', 'webPushChain']))).toBe(false)
    expect(rowChecked(row('email'), status(['emailBulk']))).toBe(false)
  })

  test('a tap on a composite row sets every flag of it; the others stay', () => {
    const loaded = status(['smsBulk', 'emailTransactional'])
    const on = setRow(loaded, row('mailings'), true)
    expect([on.emailBulk, on.smsBulk, on.mobilePushBulk, on.emailTransactional]).toEqual([true, true, true, true])
    const off = setRow(loaded, row('mailings'), false)
    expect([off.emailBulk, off.smsBulk, off.mobilePushBulk, off.emailTransactional]).toEqual([false, false, false, true])
    expect(loaded.smsBulk).toBe(true)
  })
})

describe('Subscriptions — the request', () => {
  test('only the flags that differ from the loaded ones; a row not touched is not in it', () => {
    const loaded = status(['emailTransactional', 'smsBulk', 'telegramBulk'])
    expect(subscriptionsRequest(loaded, loaded)).toBeNull()
    let local = setRow(loaded, row('mailings'), false)
    expect(subscriptionsRequest(loaded, local)).toEqual({ smsBulk: false })
    local = setRow(local, row('push'), true)
    expect(subscriptionsRequest(loaded, local)).toEqual({ smsBulk: false, mobilePushTransactional: true })
    // Push back off: only the mailings are left. The sms flag back on too: nothing to send.
    local = setRow(local, row('push'), false)
    expect(subscriptionsRequest(loaded, local)).toEqual({ smsBulk: false })
    expect(subscriptionsRequest(loaded, { ...local, smsBulk: true })).toBeNull()
  })

  test('a partly-on row turned on sends the flags that were off', () => {
    const loaded = status(['whatsappBulk'])
    expect(subscriptionsRequest(loaded, setRow(loaded, row('messengers'), true))).toEqual({ telegramBulk: true, maxBulk: true })
  })

  test('"Unsubscribe from all": every Bulk and Chain of every channel off, web push and wallet too; service stays', () => {
    expect(UNSUBSCRIBE_ALL_FLAGS).toHaveLength(16)
    expect(UNSUBSCRIBE_ALL_FLAGS.every((flag) => /(Bulk|Chain)$/.test(flag))).toBe(true)
    const loaded = status(['emailTransactional', 'emailBulk', 'webPushBulk', 'walletChain', 'telegramChain', 'smsTransactional'])
    const local = unsubscribeAll(loaded)
    expect(subscriptionsRequest(loaded, local)).toEqual({ emailBulk: false, webPushBulk: false, walletChain: false, telegramChain: false })
    expect([local.emailTransactional, local.smsTransactional]).toEqual([true, true])
    // Nothing on: nothing to send.
    expect(subscriptionsRequest(none(), unsubscribeAll(none()))).toBeNull()
  })
})

describe('Subscriptions — rows of the host', () => {
  const calls = { id: 'calls', section: 'service', title: 'Courier calls', value: true }
  const offers = { id: 'offers', section: 'promo', title: 'Offer calls', description: 'By phone', value: false }

  test('only rows with an id, a section of the screen and a title; the first of a repeated id', () => {
    expect(customSubscriptionRows(undefined)).toEqual([])
    expect(customSubscriptionRows(null)).toEqual([])
    const rows = customSubscriptionRows([
      calls,
      { ...offers, id: 'calls' },
      offers,
      { id: '', section: 'promo', title: 'x', value: true },
      { id: 'y', section: 'ads', title: 'x', value: true },
      { id: 'z', section: 'other', value: true },
      null,
    ])
    expect(rows).toEqual([calls, offers])
  })

  test('values: the host\'s, or the saved one while the host gives the same value', () => {
    const rows = [calls, offers]
    expect(customValues(rows)).toEqual({ calls: true, offers: false })
    const saved = { offers: { given: false, value: true } }
    expect(customValues(rows, saved)).toEqual({ calls: true, offers: true })
    // The host gives a value of its own: it wins.
    expect(customValues([calls, { ...offers, value: true }], { offers: { given: false, value: false } })).toEqual({ calls: true, offers: true })
  })

  test('a new value of the host replaces the saved one for good, a return to the former value too', () => {
    // The user turned the host's row on and saved; the host had it off.
    const saved = { calls: { given: false, value: true }, offers: { given: false, value: true } }
    // The host has not given a new value yet: the saved one stays.
    const before = [{ ...calls, value: false }, offers]
    expect(customSavedFor(before, saved)).toBe(saved)
    expect(customValues(before, saved)).toEqual({ calls: true, offers: true })
    // The host followed the save for calls: its entry goes, offers keeps its own.
    const followed = [{ ...calls, value: true }, offers]
    const left = customSavedFor(followed, saved)
    expect(left).toEqual({ offers: { given: false, value: true } })
    expect(customValues(followed, left)).toEqual({ calls: true, offers: true })
    // Later the host says off again (read anew, changed elsewhere): the screen shows the host's off.
    const back = [{ ...calls, value: false }, offers]
    expect(customSavedFor(back, left)).toBe(left)
    expect(customValues(back, left)).toEqual({ calls: false, offers: true })
    // A row the host no longer gives keeps its entry.
    expect(customSavedFor([], saved)).toBe(saved)
  })

  test('changes: the rows that differ from the baseline', () => {
    const rows = [calls, offers]
    const baseline = customValues(rows)
    expect(customChanges(rows, baseline, baseline)).toBeNull()
    expect(customChanges(rows, baseline, { ...baseline, offers: true })).toEqual({ offers: true })
    expect(customChanges(rows, baseline, { calls: false, offers: false })).toEqual({ calls: false })
  })
})

describe('Subscriptions — the warning', () => {
  const calls = { id: 'calls', section: 'service', title: 'Courier calls', value: true }

  test('any service channel: Email, SMS, Push and the service rows of the host', () => {
    expect(anyServiceOn(none(), [], {})).toBe(false)
    expect(anyServiceOn(status(['smsTransactional']), [], {})).toBe(true)
    expect(anyServiceOn(status(['emailBulk', 'emailChain']), [], {})).toBe(false)
    expect(anyServiceOn(none(), [calls], { calls: true })).toBe(true)
    expect(anyServiceOn(none(), [{ ...calls, section: 'promo' }], { calls: true })).toBe(false)
  })

  test('only when the user turns off the last service channel that was on', () => {
    expect(warnsLastService({ section: 'service', checked: false, before: true, after: false })).toBe(true)
    expect(warnsLastService({ section: 'service', checked: false, before: true, after: true })).toBe(false)
    expect(warnsLastService({ section: 'service', checked: true, before: false, after: true })).toBe(false)
    expect(warnsLastService({ section: 'promo', checked: false, before: true, after: false })).toBe(false)
  })
})

describe('Subscriptions — whose subscriptions are loaded', () => {
  test('the did now: the instance\'s deviceId, an empty one or none is null', () => {
    expect(currentDeviceId({ deviceId: 'd1' })).toBe('d1')
    expect([{ deviceId: '' }, { deviceId: null }, {}, null].map(currentDeviceId)).toEqual([null, null, null, null])
  })

  test('a showing asks check() again only for another instance or another customer', () => {
    const sdk = {}
    const other = {}
    // First showing; after a failed load nothing is loaded either.
    expect(needsCheck({ sdk, did: 'd1', loading: null, loaded: null })).toBe(true)
    // Loaded for this customer: no; another did, or none (deleteUserCredentials): yes; another instance: yes.
    const loaded = { sdk, did: 'd1' }
    expect(needsCheck({ sdk, did: 'd1', loading: null, loaded })).toBe(false)
    expect(needsCheck({ sdk, did: 'd2', loading: null, loaded })).toBe(true)
    expect(needsCheck({ sdk, did: null, loading: null, loaded })).toBe(true)
    expect(needsCheck({ sdk: other, did: 'd1', loading: null, loaded })).toBe(true)
    // Loaded with no did at all: the next did is another customer.
    expect(needsCheck({ sdk, did: 'd2', loading: null, loaded: { sdk, did: null } })).toBe(true)
    // Going for this customer: no; begun for another did: yes; begun without a did waits for the next one: no.
    expect(needsCheck({ sdk, did: 'd1', loading: { sdk, did: 'd1' }, loaded: null })).toBe(false)
    expect(needsCheck({ sdk, did: 'd2', loading: { sdk, did: 'd1' }, loaded: null })).toBe(true)
    expect(needsCheck({ sdk, did: null, loading: { sdk, did: 'd1' }, loaded: null })).toBe(true)
    expect(needsCheck({ sdk, did: 'd2', loading: { sdk, did: null }, loaded: null })).toBe(false)
    expect(needsCheck({ sdk: other, did: 'd1', loading: { sdk, did: 'd1' }, loaded: null })).toBe(true)
  })
})

describe('Subscriptions — load and save', () => {
  test('check() → the flags; an error or an unexpected answer rejects', async () => {
    const sdk = (check) => ({ subscriptions: { check: jest.fn(check) } })
    expect((await loadSubscriptions(sdk(async () => ({ emailBulk: true })))).emailBulk).toBe(true)
    await expect(loadSubscriptions(sdk(async () => 'ok'))).rejects.toThrow('Unexpected response')
    await expect(loadSubscriptions(sdk(() => Promise.reject(new Error('offline'))))).rejects.toThrow('offline')
    await expect(
      loadSubscriptions(
        sdk(() => {
          throw new Error('notInitialized')
        }),
      ),
    ).rejects.toThrow('notInitialized')
  })

  test('an unknown client: only the SDK\'s http 400 without a server code — the answer "Client not found" of check()', () => {
    // As the native core rejects check() for a did the server does not know: the code, no body.
    expect(isUnknownClient(new SdkError('http', 'The server answered 400', { httpCode: 400 }))).toBe(true)
    // Another 400: once the server sends a code, it is not the unknown client's answer.
    expect(isUnknownClient(new SdkError('http', 'HTTP 400', { httpCode: 400, serverCode: 'invalid_params' }))).toBe(false)
    expect(isUnknownClient(new SdkError('http', 'HTTP 404', { httpCode: 404 }))).toBe(false)
    expect(isUnknownClient(new SdkError('http', 'HTTP 500', { httpCode: 500 }))).toBe(false)
    expect(isUnknownClient(new SdkError('network', 'No connection to the server'))).toBe(false)
    expect(isUnknownClient(new SdkError('decoding', 'The answer could not be read'))).toBe(false)
    // No guessing by the text: a message alone, or a code of another type, is not the answer.
    expect(isUnknownClient(new Error('400 Client not found'))).toBe(false)
    expect(isUnknownClient(new SdkError('invalidArgument', 'Client not found', { httpCode: 400 }))).toBe(false)
    expect(isUnknownClient({ type: 'http', httpCode: '400' })).toBe(false)
    expect(isUnknownClient(null)).toBe(false)
    expect(isUnknownClient('http 400')).toBe(false)
  })

  test('check() of an unknown client → every flag off; another 400 still rejects', async () => {
    jest.spyOn(console, 'log').mockImplementation(() => {})
    const sdk = (error) => ({ subscriptions: { check: jest.fn(() => Promise.reject(error)) } })
    expect(await loadSubscriptions(sdk(new SdkError('http', 'The server answered 400', { httpCode: 400 })))).toEqual(none())
    const other = new SdkError('http', 'HTTP 400', { httpCode: 400, serverCode: 'invalid_params' })
    await expect(loadSubscriptions(sdk(other))).rejects.toBe(other)
    const server = new SdkError('http', 'HTTP 500', { httpCode: 500 })
    await expect(loadSubscriptions(sdk(server))).rejects.toBe(server)
    console.log.mockRestore()
  })

  test('manage() with the request and onSaveCustom with the changes; an empty part is not called', async () => {
    const manage = jest.fn(async () => {})
    const onSaveCustom = jest.fn(async () => {})
    const sdk = { subscriptions: { manage } }
    expect(await saveSubscriptions({ sdk, request: { emailBulk: false }, changes: { calls: true }, onSaveCustom })).toEqual({
      flags: true,
      custom: true,
      error: null,
    })
    expect(manage.mock.calls).toEqual([[{ emailBulk: false }]])
    expect(onSaveCustom.mock.calls).toEqual([[{ calls: true }]])
    await saveSubscriptions({ sdk, request: null, changes: { calls: false }, onSaveCustom })
    await saveSubscriptions({ sdk, request: { smsBulk: true }, changes: null, onSaveCustom })
    expect(manage).toHaveBeenCalledTimes(2)
    expect(onSaveCustom).toHaveBeenCalledTimes(2)
  })

  test('a failed part: the other one still counts, the error is the first failed one', async () => {
    const offline = new Error('offline')
    const failing = { subscriptions: { manage: jest.fn(() => Promise.reject(offline)) } }
    expect(await saveSubscriptions({ sdk: failing, request: { emailBulk: true }, changes: { calls: true }, onSaveCustom: async () => {} })).toEqual({
      flags: false,
      custom: true,
      error: offline,
    })
    const host = new Error('host')
    const ok = { subscriptions: { manage: jest.fn(async () => {}) } }
    const result = await saveSubscriptions({
      sdk: ok,
      request: { emailBulk: true },
      changes: { calls: true },
      onSaveCustom: () => {
        throw host
      },
    })
    expect(result).toEqual({ flags: true, custom: false, error: host })
  })

  test('texts: the kit\'s English defaults, a non-empty string of the host instead', () => {
    expect(subscriptionsTexts()).toEqual(SUBSCRIPTIONS_TEXTS)
    const texts = subscriptionsTexts({ title: 'Подписки', saveText: '', unknown: 'x', alertText: 5 })
    expect(texts.title).toBe('Подписки')
    expect(texts.saveText).toBe('Save changes')
    expect(texts.alertText).toBe('Keep at least one channel, or we will not be able to tell you about your delivery')
    expect(texts).not.toHaveProperty('unknown')
  })
})
