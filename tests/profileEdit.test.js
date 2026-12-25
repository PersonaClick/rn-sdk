import * as ui from '../ui'
import {
  PROFILE_FIELDS,
  PROFILE_SCREEN_NAME,
  PROFILE_TEXTS,
  PersonalizationProfileSaveResult,
  askProfileSave,
  profileChanged,
  profileConfirmsEmail,
  profileErrorOf,
  profileEffectiveFields,
  profileErrors,
  profileFailureKind,
  profileFieldsOf,
  profileForm,
  profileFormOf,
  profileInitials,
  profilePhoneUntouched,
  profileShownPhone,
  profileSaveResultOf,
  profileTexts,
  profileVerified,
} from '../components/widgets/profileSupport'
import { REGISTRATION_TEXTS } from '../components/widgets/authSupport'

// The personal info screen without UI: the texts, the host's data, the checks, the "verified" marks and
// the answers of the host's save. Only mocks; the rendered screen — app/__tests__/profileEditScreen.test.tsx.

describe('Profile edit — the kit', () => {
  test('exports the screen and the answers; the popups code is "profile"', () => {
    expect(typeof ui.PersonalizationProfileEditScreen).toBe('function')
    expect(ui.PersonalizationProfileSaveResult).toBe(PersonalizationProfileSaveResult)
    expect(PROFILE_SCREEN_NAME).toBe('profile')
    expect(PROFILE_FIELDS).toEqual(['firstName', 'lastName', 'phone', 'email'])
  })

  test('the English texts of the kit; the empty name is the registration\'s text; the host replaces any with a non-empty string', () => {
    expect(PROFILE_TEXTS).toEqual({
      title: 'Personal info',
      firstNameLabel: 'First name',
      lastNameLabel: 'Last name',
      phoneLabel: 'Phone',
      emailLabel: 'E-mail',
      firstNamePlaceholder: '',
      lastNamePlaceholder: '',
      phonePlaceholder: '',
      emailPlaceholder: '',
      confirmEmailText: 'Confirm e-mail',
      saveText: 'Save',
      savedText: 'Changes saved',
      saveErrorText: 'Could not save the changes. Try again.',
      emptyFirstNameText: 'Enter your name',
      invalidEmailText: 'Enter a valid e-mail',
      verifiedLabel: 'Verified',
      backLabel: 'Back',
    })
    expect(PROFILE_TEXTS.emptyFirstNameText).toBe(REGISTRATION_TEXTS.emptyNameText)
    expect(PROFILE_TEXTS.invalidEmailText).toBe(REGISTRATION_TEXTS.invalidEmailText)
    expect(profileTexts({ title: 'Персональные данные', saveText: '', savedText: 5, unknown: 'x' })).toEqual({ ...PROFILE_TEXTS, title: 'Персональные данные' })
  })
})

describe('Profile edit — the host\'s data and the form', () => {
  test('the fields of the host\'s profile: strings as they are, anything else empty; no profile — all empty', () => {
    expect(profileFieldsOf({ firstName: 'User', lastName: 'Name', phone: '+71231234568', email: 'username@mail.ru' })).toEqual({
      firstName: 'User',
      lastName: 'Name',
      phone: '+71231234568',
      email: 'username@mail.ru',
    })
    expect(profileFieldsOf({ firstName: 7, lastName: null })).toEqual({ firstName: '', lastName: '', phone: '', email: '' })
    expect(profileFieldsOf(null)).toEqual({ firstName: '', lastName: '', phone: '', email: '' })
  })

  test('the phone in the field is formatPhone of the host; empty, a throw or no phone — as it is', () => {
    const format = jest.fn((phone) => `F(${phone})`)
    expect(profileFieldsOf({ phone: '+7123' }, format).phone).toBe('F(+7123)')
    expect(profileFieldsOf({ phone: '' }, format).phone).toBe('')
    expect(format).toHaveBeenCalledTimes(1)
    expect(profileFieldsOf({ phone: '+7123' }, () => '').phone).toBe('+7123')
    jest.spyOn(console, 'log').mockImplementation(() => {})
    expect(
      profileFieldsOf({ phone: '+7123' }, () => {
        throw new Error('no')
      }).phone,
    ).toBe('+7123')
  })

  test('the form for the host: the four fields trimmed, an empty one is an empty string', () => {
    expect(profileForm({ firstName: ' User ', lastName: '', phone: ' +7 (123) 123-45-68 ', email: undefined })).toEqual({
      firstName: 'User',
      lastName: '',
      phone: '+7 (123) 123-45-68',
      email: '',
    })
  })

  test('changed: any field other than the baseline, spaces at the ends do not count', () => {
    const base = { firstName: 'User', lastName: 'Name', phone: '+7', email: '' }
    expect(profileChanged(base, { ...base })).toBe(false)
    expect(profileChanged(base, { ...base, firstName: ' User ' })).toBe(false)
    expect(profileChanged(base, { ...base, lastName: 'Other' })).toBe(true)
    expect(profileChanged(base, { ...base, email: 'a@b.c' })).toBe(true)
    expect(profileChanged(base, { ...base, phone: '' })).toBe(true)
  })

  test('initials by the rule of the profile card: the first letters of the first and the last name', () => {
    expect(profileInitials({ firstName: 'User', lastName: 'Name' })).toBe('UN')
    expect(profileInitials({ firstName: 'oleg', lastName: '' })).toBe('O')
    expect(profileInitials({ firstName: '', lastName: 'Lee' })).toBe('L')
    expect(profileInitials({ firstName: '', lastName: '' })).toBe('')
  })
})

describe('Profile edit — the checks', () => {
  test('a validatePhone that throws: no error of its own, the log has the kind only, never the phone', () => {
    const log = jest.spyOn(console, 'log').mockImplementation(() => {})
    log.mockClear()
    try {
      const fields = { firstName: 'User', lastName: '', phone: '+79991234567', email: '' }
      expect(profileErrors(fields, { validatePhone: () => { throw new Error('+79991234567 is not valid') } })).toEqual({})
      expect(log.mock.calls).toEqual([['[Profile] validatePhone failed', 'Error']])
    } finally {
      log.mockRestore()
    }
  })

  test('the first name is required; the last name is not', () => {
    expect(profileErrors({ firstName: '  ', lastName: '', phone: '', email: '' })).toEqual({ firstName: 'Enter your name' })
    expect(profileErrors({ firstName: 'User', lastName: '', phone: '', email: '' })).toEqual({})
  })

  test('an empty phone is fine, also with validatePhone, which is not asked; a non-empty one — validatePhone of the host, trimmed', () => {
    const validate = jest.fn((phone) => (phone.length < 5 ? 'Too short' : null))
    expect(profileErrors({ firstName: 'U', phone: ' ' }, { validatePhone: validate })).toEqual({})
    expect(validate).not.toHaveBeenCalled()
    expect(profileErrors({ firstName: 'U', phone: ' 12 ' }, { validatePhone: validate })).toEqual({ phone: 'Too short' })
    expect(validate).toHaveBeenLastCalledWith('12')
    expect(profileErrors({ firstName: 'U', phone: '12345' }, { validatePhone: validate })).toEqual({})
    // Without the host's check any non-empty phone is fine.
    expect(profileErrors({ firstName: 'U', phone: '1' })).toEqual({})
    // A throw of the host's check — no error.
    jest.spyOn(console, 'log').mockImplementation(() => {})
    expect(
      profileErrors(
        { firstName: 'U', phone: '1' },
        {
          validatePhone: () => {
            throw new Error('no')
          },
        },
      ),
    ).toEqual({})
  })

  test('the e-mail only when typed: x@y.z; the host\'s texts', () => {
    expect(profileErrors({ firstName: 'U', email: 'user@mail' })).toEqual({ email: 'Enter a valid e-mail' })
    expect(profileErrors({ firstName: 'U', email: ' user@mail.ru ' })).toEqual({})
    const texts = profileTexts({ emptyFirstNameText: 'Введите имя', invalidEmailText: 'Неверный e-mail' })
    expect(profileErrors({ firstName: '', email: 'x' }, { texts })).toEqual({ firstName: 'Введите имя', email: 'Неверный e-mail' })
  })

  test('the "verified" check: the host\'s mark, a non-empty value, unchanged against the baseline', () => {
    expect(profileVerified(true, '+7 (123)', '+7 (123)')).toBe(true)
    expect(profileVerified(true, '+7 (123)', ' +7 (123) ')).toBe(true)
    expect(profileVerified(true, '+7 (123)', '+7 (124)')).toBe(false)
    expect(profileVerified(false, '+7 (123)', '+7 (123)')).toBe(false)
    expect(profileVerified(true, '', '')).toBe(false)
  })

  test('"Confirm e-mail": the host\'s handler, a valid non-empty e-mail, not verified or changed', () => {
    const onConfirmEmail = () => {}
    const base = { onConfirmEmail, email: 'username@mail.ru', baseline: 'username@mail.ru', verified: false }
    expect(profileConfirmsEmail(base)).toBe(true)
    expect(profileConfirmsEmail({ ...base, onConfirmEmail: undefined })).toBe(false)
    expect(profileConfirmsEmail({ ...base, email: '' })).toBe(false)
    expect(profileConfirmsEmail({ ...base, email: 'username@mail' })).toBe(false)
    expect(profileConfirmsEmail({ ...base, verified: true })).toBe(false)
    expect(profileConfirmsEmail({ ...base, verified: true, email: 'other@mail.ru' })).toBe(true)
  })
})

describe('Profile edit — the answers of the save', () => {
  test('ready answers: ok, error with or without a message', () => {
    expect(PersonalizationProfileSaveResult.ok).toEqual({ type: 'ok' })
    expect(PersonalizationProfileSaveResult.error('The phone is taken')).toEqual({ type: 'error', message: 'The phone is taken' })
    expect(PersonalizationProfileSaveResult.error()).toEqual({ type: 'error' })
    expect(PersonalizationProfileSaveResult.error('')).toEqual({ type: 'error' })
  })

  test('how the screen reads an answer: "ok" too; anything else is an error with the answer as the cause', () => {
    expect(profileSaveResultOf('ok')).toEqual({ type: 'ok' })
    expect(profileSaveResultOf({ type: 'ok' })).toEqual({ type: 'ok' })
    expect(profileSaveResultOf({ type: 'error', message: 'No' })).toEqual({ type: 'error', message: 'No' })
    expect(profileSaveResultOf({ type: 'error', message: 7 })).toEqual({ type: 'error' })
    expect(profileSaveResultOf('wrongCode')).toEqual({ type: 'error', cause: 'wrongCode' })
    expect(profileSaveResultOf(undefined)).toEqual({ type: 'error', cause: undefined })
  })

  test('a save never rejects: a throw and a rejection are an error without a message, the exception is the cause', async () => {
    const boom = new Error('offline')
    await expect(askProfileSave(() => Promise.resolve(PersonalizationProfileSaveResult.ok))).resolves.toEqual({ type: 'ok' })
    await expect(askProfileSave(() => Promise.reject(boom))).resolves.toEqual({ type: 'error', cause: boom })
    await expect(
      askProfileSave(() => {
        throw boom
      }),
    ).resolves.toEqual({ type: 'error', cause: boom })
    expect(profileErrorOf({ type: 'error', cause: boom })).toBe(boom)
    expect(profileErrorOf({ type: 'error', message: 'No' })).toEqual({ type: 'error', message: 'No' })
    expect(profileErrorOf({ type: 'error' })).toEqual({ type: 'error' })
  })
})

describe('Profile edit — the phone as the host gave it', () => {
  const format = (phone) => (phone === '+71231234568' ? '+7 (123) 123-45-68' : phone)
  const shown = profileShownPhone('+71231234568', format)

  test('the shown phone: formatPhone of a non-empty one; an empty one, none or a throwing one — as given', () => {
    jest.spyOn(console, 'log').mockImplementation(() => {})
    expect(shown).toBe('+7 (123) 123-45-68')
    expect(profileShownPhone('', format)).toBe('')
    expect(profileShownPhone('+7', undefined)).toBe('+7')
    expect(
      profileShownPhone('+7', () => {
        throw new Error('x')
      }),
    ).toBe('+7')
    console.log.mockRestore()
  })

  test('untouched: the shown phone or the raw one, spaces at the ends do not count; anything else is a change', () => {
    expect(profilePhoneUntouched('+7 (123) 123-45-68', '+71231234568', shown)).toBe(true)
    expect(profilePhoneUntouched(' +71231234568 ', '+71231234568', shown)).toBe(true)
    expect(profilePhoneUntouched('81231234568', '+71231234568', shown)).toBe(false)
    expect(profilePhoneUntouched('', '', '')).toBe(true)
  })

  test('the form and the fields for "changed": an untouched phone is the raw one, a changed one as typed, trimmed', () => {
    const fields = { firstName: ' Ann ', lastName: 'Lee', phone: '+7 (123) 123-45-68', email: '' }
    expect(profileFormOf(fields, '+71231234568', shown)).toEqual({ firstName: 'Ann', lastName: 'Lee', phone: '+71231234568', email: '' })
    expect(profileFormOf({ ...fields, phone: ' 8 999 ' }, '+71231234568', shown).phone).toBe('8 999')
    expect(profileEffectiveFields(fields, '+71231234568', shown).phone).toBe('+71231234568')
    expect(profileChanged({ ...fields, firstName: 'Ann', phone: '+71231234568' }, profileEffectiveFields(fields, '+71231234568', shown))).toBe(false)
  })

  test('the kind of a failed save for the log: never the host\'s text', () => {
    expect(profileFailureKind({ type: 'error', message: '+79991234567 is taken' })).toBe('error with a message')
    expect(profileFailureKind({ type: 'error' })).toBe('error')
    expect(profileFailureKind({ type: 'error', cause: new TypeError('a@b.c') })).toBe('TypeError')
    expect(profileFailureKind({ type: 'error', cause: 'a@b.c' })).toBe('string')
    expect(profileFailureKind({ type: 'error', cause: null })).toBe('null')
  })
})
