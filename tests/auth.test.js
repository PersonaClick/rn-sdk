import * as ui from '../ui'
import {
  AUTH_CODE_LENGTH,
  AUTH_CODE_TEXTS,
  AUTH_RESEND_SECONDS,
  LOGIN_SCREEN_NAME,
  LOGIN_TEXTS,
  PersonalizationAuthResult,
  REGISTRATION_SCREEN_NAME,
  REGISTRATION_TEXTS,
  askAuthSource,
  authErrorOf,
  authResultOf,
  formatAuthText,
  isAuthSource,
  isEmail,
  keepInViewOffset,
  loginTexts,
  phoneError,
  registrationErrors,
  registrationForm,
  registrationTexts,
  resendSeconds,
  shownPhone,
} from '../components/widgets/authSupport'
import { CODE_FIELD_METRICS, codeDigits, codeFieldGroups, codeFieldInput, codeFieldLength } from '../components/design-system/CodeField'

// Login and registration by an SMS code without UI: the texts, the answers of the host's source, the
// checks of the phone and the form, the resend countdown, the scroll over the keyboard, the code
// field's input. Only mocks; the rendered screens — app/__tests__/authScreens.test.tsx.

describe('Auth — the kit', () => {
  test('exports the code field, both screens and the answers; the popups codes are "login" and "registration"', () => {
    expect(typeof ui.PersonalizationCodeField).toBe('object') // forwardRef
    // forwardRef: the host's goBack() through the ref
    expect(typeof ui.PersonalizationLoginScreen).toBe('object')
    expect(typeof ui.PersonalizationRegistrationScreen).toBe('object')
    expect(ui.PersonalizationAuthResult).toBe(PersonalizationAuthResult)
    expect([LOGIN_SCREEN_NAME, REGISTRATION_SCREEN_NAME]).toEqual(['login', 'registration'])
    expect([AUTH_CODE_LENGTH, AUTH_RESEND_SECONDS]).toEqual([6, 30])
  })

  test('the English texts of the kit; the host replaces any with a non-empty string', () => {
    expect(AUTH_CODE_TEXTS).toEqual({
      codeSentFormat: 'We sent an SMS with a confirmation code to %s',
      confirmText: 'Confirm',
      resendText: 'Send the code again',
      resendInFormat: 'Resend code in %s s',
      wrongCodeText: 'Wrong code',
      errorText: 'Something went wrong. Try again.',
      codeLabel: 'Confirmation code',
      backLabel: 'Back',
    })
    expect(LOGIN_TEXTS).toEqual({
      title: 'Log in',
      phoneLabel: 'Phone',
      phonePlaceholder: '',
      getCodeText: 'Get code',
      registerText: 'Create an account',
      emptyPhoneText: 'Enter your phone number',
      ...AUTH_CODE_TEXTS,
    })
    expect(REGISTRATION_TEXTS).toMatchObject({
      title: 'Sign up',
      nameLabel: 'Name',
      phoneLabel: 'Phone',
      emailLabel: 'E-mail',
      consentText: 'I agree to the processing of personal data',
      newsletterText: 'I want to receive news and offers',
      signUpText: 'Sign up',
      emptyNameText: 'Enter your name',
      emptyPhoneText: 'Enter your phone number',
      invalidEmailText: 'Enter a valid e-mail',
      successText: 'You are registered',
      continueText: 'Continue',
      ...AUTH_CODE_TEXTS,
    })
    expect(loginTexts({ title: 'Вход', getCodeText: '', confirmText: 5, unknown: 'x' })).toEqual({ ...LOGIN_TEXTS, title: 'Вход' })
    expect(registrationTexts({ consentText: 'Согласен', wrongCodeText: 'Неверный код' })).toEqual({
      ...REGISTRATION_TEXTS,
      consentText: 'Согласен',
      wrongCodeText: 'Неверный код',
    })
    expect(formatAuthText(LOGIN_TEXTS.codeSentFormat, '+7 (999) 123-45-67')).toBe('We sent an SMS with a confirmation code to +7 (999) 123-45-67')
    expect(formatAuthText(LOGIN_TEXTS.resendInFormat, 29)).toBe('Resend code in 29 s')
  })
})

describe('Auth — the answers of the source', () => {
  test('ready answers: ok, wrongCode, error with or without a message', () => {
    expect(PersonalizationAuthResult.ok).toEqual({ type: 'ok' })
    expect(PersonalizationAuthResult.wrongCode).toEqual({ type: 'wrongCode' })
    expect(PersonalizationAuthResult.error('Too many attempts')).toEqual({ type: 'error', message: 'Too many attempts' })
    expect(PersonalizationAuthResult.error()).toEqual({ type: 'error' })
    expect(PersonalizationAuthResult.error('')).toEqual({ type: 'error' })
  })

  test('how the screen reads an answer: strings too; wrongCode of sendCode is an error; anything else is an error with the answer as the cause', () => {
    expect(authResultOf('ok')).toEqual({ type: 'ok' })
    expect(authResultOf({ type: 'ok' })).toEqual({ type: 'ok' })
    expect(authResultOf('wrongCode')).toEqual({ type: 'wrongCode' })
    expect(authResultOf({ type: 'wrongCode' }, false)).toEqual({ type: 'error' })
    expect(authResultOf({ type: 'error', message: 'No' })).toEqual({ type: 'error', message: 'No' })
    expect(authResultOf({ type: 'error', message: 7 })).toEqual({ type: 'error' })
    expect(authResultOf(undefined)).toEqual({ type: 'error', cause: undefined })
    expect(authResultOf({ status: 200 })).toEqual({ type: 'error', cause: { status: 200 } })
  })

  test('a request never rejects: a throw and a rejection are an error without a message, the exception is the cause', async () => {
    const boom = new Error('offline')
    await expect(askAuthSource(() => Promise.resolve(PersonalizationAuthResult.ok))).resolves.toEqual({ type: 'ok' })
    await expect(askAuthSource(() => 'wrongCode', false)).resolves.toEqual({ type: 'error' })
    await expect(askAuthSource(() => Promise.reject(boom))).resolves.toEqual({ type: 'error', cause: boom })
    await expect(
      askAuthSource(() => {
        throw boom
      }),
    ).resolves.toEqual({ type: 'error', cause: boom })
    // onError gets the exception, else the error answer.
    expect(authErrorOf({ type: 'error', cause: boom })).toBe(boom)
    expect(authErrorOf({ type: 'error', message: 'No' })).toEqual({ type: 'error', message: 'No' })
    expect(authErrorOf({ type: 'error' })).toEqual({ type: 'error' })
  })

  test('a source is usable with both functions only', () => {
    const fn = () => Promise.resolve('ok')
    expect(isAuthSource({ sendCode: fn, checkCode: fn })).toBe(true)
    expect([null, undefined, {}, { sendCode: fn }, { checkCode: fn }].map(isAuthSource)).toEqual([false, false, false, false, false])
  })
})

describe('Auth — the checks', () => {
  test('the phone: empty is an error without the host check; the host check decides when it is there, trimmed', () => {
    expect(phoneError('', undefined, 'Enter')).toBe('Enter')
    expect(phoneError('   ', undefined, 'Enter')).toBe('Enter')
    expect(phoneError(' 123 ', undefined, 'Enter')).toBeNull()
    const validate = jest.fn((phone) => (phone.length < 3 ? 'Too short' : null))
    expect(phoneError(' 12 ', validate, 'Enter')).toBe('Too short')
    expect(validate).toHaveBeenLastCalledWith('12')
    expect(phoneError('1234', validate, 'Enter')).toBeNull()
    // The host check may pass an empty phone; an empty answer is no error.
    expect(phoneError('', () => '', 'Enter')).toBeNull()
    // A host check that throws gives way to the kit's rule.
    const log = jest.spyOn(console, 'log').mockImplementation(() => {})
    expect(phoneError('', () => { throw new Error('x') }, 'Enter')).toBe('Enter')
    log.mockRestore()
  })

  test('the e-mail: x@y.z without spaces', () => {
    expect(['a@b.c', ' user.name+tag@mail.example.org '].map(isEmail)).toEqual([true, true])
    expect(['', 'a', 'a@b', '@b.c', 'a@.c', 'a b@c.d', 'a@b.', 7].map(isEmail)).toEqual([false, false, false, false, false, false, false, false])
  })

  test('the form: an empty name, the phone, an e-mail only when typed', () => {
    expect(registrationErrors({ name: ' ', phone: '', email: '' })).toEqual({ name: 'Enter your name', phone: 'Enter your phone number' })
    expect(registrationErrors({ name: 'Anna', phone: '+7 999', email: 'anna@' })).toEqual({ email: 'Enter a valid e-mail' })
    expect(registrationErrors({ name: 'Anna', phone: '+7 999', email: ' ' })).toEqual({})
    expect(registrationErrors({ name: 'Anna', phone: '12', email: '' }, { validatePhone: () => 'Bad phone' })).toEqual({ phone: 'Bad phone' })
    expect(
      registrationErrors({ name: '', phone: '', email: 'x' }, { texts: { ...REGISTRATION_TEXTS, emptyNameText: 'Имя', invalidEmailText: 'Почта' } }),
    ).toEqual({ name: 'Имя', phone: 'Enter your phone number', email: 'Почта' })
  })

  test('the form for the host: trimmed, no e-mail is null, the newsletter is a boolean', () => {
    expect(registrationForm({ name: ' Anna ', phone: ' +7 999 ', email: ' a@b.c ', newsletter: true })).toEqual({
      name: 'Anna',
      phone: '+7 999',
      email: 'a@b.c',
      newsletter: true,
    })
    expect(registrationForm({ name: 'Anna', phone: '1', email: '  ', newsletter: 'yes' })).toEqual({ name: 'Anna', phone: '1', email: null, newsletter: false })
  })

  test('the phone of the code step: the host formats it; empty or a throw — as typed', () => {
    expect(shownPhone('79991234567', (phone) => `+${phone}`)).toBe('+79991234567')
    expect(shownPhone('7999', undefined)).toBe('7999')
    expect(shownPhone('7999', () => '')).toBe('7999')
    const log = jest.spyOn(console, 'log').mockImplementation(() => {})
    expect(shownPhone('7999', () => { throw new Error('x') })).toBe('7999')
    log.mockRestore()
  })
})

describe('Auth — the log of a throwing host function', () => {
  test('validatePhone and formatPhone that throw: the log has the kind only, never the text, which may hold the phone', () => {
    const log = jest.spyOn(console, 'log').mockImplementation(() => {})
    log.mockClear()
    try {
      phoneError('+79991234567', () => { throw new Error('+79991234567 is not valid') }, 'Enter')
      shownPhone('+79991234567', () => { throw new TypeError('cannot format +79991234567') })
      shownPhone('+79991234567', () => { throw '+79991234567' })
      expect(log.mock.calls).toEqual([
        ['[Auth] validatePhone failed', 'Error'],
        ['[Auth] formatPhone failed', 'TypeError'],
        ['[Auth] formatPhone failed', 'string'],
      ])
    } finally {
      log.mockRestore()
    }
  })
})

describe('Auth — the countdown and the keyboard', () => {
  test('seconds to resend, rounded up: 30 … 1, then 0', () => {
    const at = 100_000 + 30_000
    expect(resendSeconds(at, 100_000)).toBe(30)
    expect(resendSeconds(at, 100_001)).toBe(30)
    expect(resendSeconds(at, 101_000)).toBe(29)
    expect(resendSeconds(at, 129_001)).toBe(1)
    expect(resendSeconds(at, 130_000)).toBe(0)
    expect(resendSeconds(at, 140_000)).toBe(0)
  })

  test('the scroll over the keyboard: the field and the button in view; when they do not fit — the field', () => {
    const at = (scrollY, viewport, top, fieldBottom, bottom) => keepInViewOffset({ scrollY, viewport, top, fieldBottom, bottom, margin: 16 })
    // All in view: no scroll.
    expect(at(0, 400, 100, 180, 300)).toBeNull()
    // The button under the keyboard: up to its bottom plus the margin.
    expect(at(0, 300, 100, 180, 360)).toBe(76)
    // The field above the view: down to its top minus the margin.
    expect(at(200, 400, 120, 200, 300)).toBe(104)
    // Field and button do not fit: the field only, its top kept.
    expect(at(0, 200, 100, 180, 500)).toBeNull()
    expect(at(0, 150, 100, 280, 500)).toBe(84)
    // No height yet: nothing.
    expect(at(0, 0, 100, 180, 300)).toBeNull()
  })
})

describe('Code field — the input', () => {
  test('the length: a whole number from 1, otherwise 6; the groups of 3 when it divides by 3, else one', () => {
    expect([6, 4, 1, 4.7, 0, -1, NaN, '6', undefined].map(codeFieldLength)).toEqual([6, 4, 1, 4, 6, 6, 6, 6, 6])
    expect(codeFieldGroups(6)).toEqual([3, 3])
    expect(codeFieldGroups(9)).toEqual([3, 3, 3])
    expect(codeFieldGroups(3)).toEqual([3])
    expect(codeFieldGroups(4)).toEqual([4])
    expect(codeFieldGroups(5)).toEqual([5])
    expect(CODE_FIELD_METRICS).toEqual({ cellWidth: 36, cellHeight: 56, cellGap: 4, groupGap: 16, messageGap: 16 })
  })

  test('only the digits 0-9', () => {
    expect(codeDigits('1a2 3-4٥')).toBe('1234')
    expect(codeDigits(undefined)).toBe('')
  })

  test('typing, backspace, a pasted whole code replaces what was typed, a part is added and cut to the length', () => {
    expect(codeFieldInput('', '1', 6)).toBe('1')
    expect(codeFieldInput('12', '12a', 6)).toBe('12')
    expect(codeFieldInput('123', '12', 6)).toBe('12')
    expect(codeFieldInput('12', '12654321', 6)).toBe('654321')
    expect(codeFieldInput('12', '12 34', 6)).toBe('1234')
    expect(codeFieldInput('1234', '123456789', 6)).toBe('123456')
    expect(codeFieldInput('123456', '1234567', 6)).toBe('123456')
    // Autofill that replaces the whole text.
    expect(codeFieldInput('12', 'Code: 987 654', 6)).toBe('987654')
    expect(codeFieldInput('', '12345', 4)).toBe('1234')
  })

  test('the caret moved off the end: a digit typed anywhere goes to the end, an erase anywhere takes the last digit', () => {
    // Typed at the start, in the middle.
    expect(codeFieldInput('12', '512', 6)).toBe('125')
    expect(codeFieldInput('123', '1523', 6)).toBe('1235')
    // A whole field takes no more, wherever the digit went.
    expect(codeFieldInput('123456', '7123456', 6)).toBe('123456')
    // Not a digit — nothing.
    expect(codeFieldInput('12', 'a12', 6)).toBe('12')
    // Erased at the start, in the middle.
    expect(codeFieldInput('123', '23', 6)).toBe('12')
    expect(codeFieldInput('123', '13', 6)).toBe('12')
    // Autofill of a whole code that ends as the typed one still replaces it.
    expect(codeFieldInput('12', '345612', 6)).toBe('345612')
  })
})
