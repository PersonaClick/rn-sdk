/**
 * Вход и регистрация по SMS-коду без UI: тексты по умолчанию, ответы источника кодов хоста, проверка
 * телефона и анкеты, отсчёт повтора и прокрутка к полю над клавиатурой. Виджеты — LoginScreen и
 * RegistrationScreen, общий шаг кода — AuthCodeStep.
 *
 * Коды шлёт и проверяет хост (`PersonalizationAuthSource`): OTP программы лояльности (`otp/send`,
 * `otp/check`) требует секрет магазина, а кит его не держит и сервер PersonaClick сам не зовёт. Кит ничего не
 * хранит о входе: профиль сохраняет хост.
 */

/** Коды экранов для попапов v3 по умолчанию. */
export const LOGIN_SCREEN_NAME = 'login'
export const REGISTRATION_SCREEN_NAME = 'registration'

/** Через сколько секунд можно отправить код снова. */
export const AUTH_RESEND_SECONDS = 30

/** Цифр в коде по умолчанию. */
export const AUTH_CODE_LENGTH = 6

/**
 * Тексты шага кода, общие у входа и регистрации. `codeSentFormat` и `resendInFormat` — строки формата:
 * `%s` — телефон (как его отформатировал хост) и секунды до повтора.
 */
export const AUTH_CODE_TEXTS = Object.freeze({
  codeSentFormat: 'We sent an SMS with a confirmation code to %s',
  confirmText: 'Confirm',
  resendText: 'Send the code again',
  resendInFormat: 'Resend code in %s s',
  wrongCodeText: 'Wrong code',
  /** Ошибка источника без своего сообщения. */
  errorText: 'Something went wrong. Try again.',
  /** Поле кода для скринридера. */
  codeLabel: 'Confirmation code',
  /** Стрелка «назад» в заголовке для скринридера. */
  backLabel: 'Back',
})

/** Тексты входа по умолчанию; хост заменяет любые своими (пустая строка — умолчание). */
export const LOGIN_TEXTS = Object.freeze({
  title: 'Log in',
  phoneLabel: 'Phone',
  phonePlaceholder: '',
  getCodeText: 'Get code',
  registerText: 'Create an account',
  emptyPhoneText: 'Enter your phone number',
  ...AUTH_CODE_TEXTS,
})

/** Тексты регистрации по умолчанию; хост заменяет любые своими (пустая строка — умолчание). */
export const REGISTRATION_TEXTS = Object.freeze({
  title: 'Sign up',
  nameLabel: 'Name',
  phoneLabel: 'Phone',
  emailLabel: 'E-mail',
  namePlaceholder: '',
  phonePlaceholder: '',
  emailPlaceholder: '',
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

/** Тексты входа: умолчания кита, поверх — непустые строки хоста. */
export function loginTexts(overrides) {
  return texts(LOGIN_TEXTS, overrides)
}

/** Тексты регистрации: умолчания кита, поверх — непустые строки хоста. */
export function registrationTexts(overrides) {
  return texts(REGISTRATION_TEXTS, overrides)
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
export function formatAuthText(format, value) {
  return String(format).split('%s').join(String(value))
}

// --- Ответы источника ---------------------------------------------------------------------------

const OK = Object.freeze({ type: 'ok' })
const WRONG_CODE = Object.freeze({ type: 'wrongCode' })
const ERROR = Object.freeze({ type: 'error' })

/**
 * Ответы источника кодов хоста: `ok` — код отправлен / верный, `wrongCode` — код неверный (только у
 * `checkCode`), `error(message?)` — запрос не удался; экран показывает `message` (без него — свой
 * `errorText`). Те же объекты источник может собрать сам: `{ type: 'ok' }`, `{ type: 'wrongCode' }`,
 * `{ type: 'error', message }`.
 */
export const PersonalizationAuthResult = Object.freeze({
  ok: OK,
  wrongCode: WRONG_CODE,
  error: (message) => (hasText(message) ? Object.freeze({ type: 'error', message }) : ERROR),
})

/**
 * Ответ источника — как его читает экран: `{ type: 'ok' }`, `{ type: 'wrongCode' }` или `{ type: 'error',
 * message?, cause? }`. Принимаются и строки `'ok'` / `'wrongCode'`. `wrongCode` от `sendCode` (`check` —
 * `false`) — ошибка без сообщения. Всё прочее — ошибка без сообщения, сам ответ — в `cause`.
 */
export function authResultOf(answer, check = true) {
  const type = typeof answer === 'string' ? answer : answer && typeof answer === 'object' ? answer.type : undefined
  if (type === 'ok') return OK
  if (type === 'wrongCode') return check ? WRONG_CODE : ERROR
  if (type === 'error') return hasText(answer && answer.message) ? { type: 'error', message: answer.message } : ERROR
  return { type: 'error', cause: answer }
}

/**
 * Запрос к источнику: промис ответа, который не отклоняется. Исключение и отклонённый промис — ошибка
 * без сообщения, исключение — в `cause` (оно уходит в `onError`).
 */
export function askAuthSource(call, check = true) {
  let request
  try {
    request = Promise.resolve(call())
  } catch (error) {
    return Promise.resolve({ type: 'error', cause: error })
  }
  return request.then(
    (answer) => authResultOf(answer, check),
    (error) => ({ type: 'error', cause: error }),
  )
}

/** Что отдать в `onError` хоста: исключение источника, иначе сам ответ-ошибка (`{ type: 'error', message? }`). */
export function authErrorOf(result) {
  if (result && result.cause !== undefined) return result.cause
  return hasText(result && result.message) ? { type: 'error', message: result.message } : ERROR
}

/** Источник, с которым экран может работать: обе функции на месте. */
export function isAuthSource(source) {
  return !!source && typeof source.sendCode === 'function' && typeof source.checkCode === 'function'
}

// --- Проверка полей -----------------------------------------------------------------------------

/**
 * Ошибка телефона или `null`. С `validatePhone` хоста — её ответ (пустая строка и `null` — телефон
 * хороший; исключение — правило по умолчанию); без неё пустой телефон — `emptyText`.
 */
export function phoneError(phone, validatePhone, emptyText) {
  const value = typeof phone === 'string' ? phone.trim() : ''
  if (typeof validatePhone === 'function') {
    try {
      const error = validatePhone(value)
      return hasText(error) ? error : null
    } catch (error) {
      console.log('[Auth] validatePhone failed', errorKind(error))
    }
  }
  return value ? null : emptyText
}

/**
 * Вид исключения функции хоста для лога: имя класса ошибки, `null` или тип значения. Не текст: в нём может
 * быть телефон или e-mail покупателя.
 */
export function errorKind(error) {
  if (error instanceof Error) return error.name || 'Error'
  return error === null ? 'null' : typeof error
}

/** Простая проверка e-mail: `x@y.z` без пробелов. */
export function isEmail(value) {
  return typeof value === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())
}

/**
 * Ошибки анкеты регистрации по полям: пустое имя, телефон (`validatePhone` или «пусто / не пусто»),
 * e-mail — только если введён. Нет ошибок — пустой объект.
 */
export function registrationErrors({ name, phone, email }, { validatePhone, texts: shown = REGISTRATION_TEXTS } = {}) {
  const errors = {}
  if (!(typeof name === 'string' && name.trim())) errors.name = shown.emptyNameText
  const phoneMessage = phoneError(phone, validatePhone, shown.emptyPhoneText)
  if (phoneMessage) errors.phone = phoneMessage
  if (typeof email === 'string' && email.trim() && !isEmail(email)) errors.email = shown.invalidEmailText
  return errors
}

/** Анкета для хоста: без пробелов по краям; пустой e-mail — `null`. */
export function registrationForm({ name, phone, email, newsletter }) {
  const trimmed = typeof email === 'string' ? email.trim() : ''
  return {
    name: typeof name === 'string' ? name.trim() : '',
    phone: typeof phone === 'string' ? phone.trim() : '',
    email: trimmed ? trimmed : null,
    newsletter: newsletter === true,
  }
}

/** Телефон для текста шага кода: `formatPhone` хоста (пусто или исключение — как есть). */
export function shownPhone(phone, formatPhone) {
  if (typeof formatPhone === 'function') {
    try {
      const text = formatPhone(phone)
      if (hasText(text)) return text
    } catch (error) {
      console.log('[Auth] formatPhone failed', errorKind(error))
    }
  }
  return phone
}

// --- Отсчёт и прокрутка -------------------------------------------------------------------------

/** Секунд до повтора с округлением вверх: 30, 29 … 1, потом 0. */
export function resendSeconds(resendAt, now) {
  return Math.max(0, Math.ceil((resendAt - now) / 1000))
}

/**
 * Куда прокрутить, чтобы над клавиатурой было видно поле в фокусе и кнопку шага: от `top` поля до
 * `bottom` кнопки с полем `margin`. Не помещается — только поле (`top` … `fieldBottom`). Всё и так видно —
 * `null`. `viewport` — видимая над клавиатурой высота прокрутки, `scrollY` — её смещение.
 */
export function keepInViewOffset({ scrollY, viewport, top, fieldBottom, bottom, margin = 16 }) {
  if (!(viewport > 0)) return null
  const fits = bottom - top + 2 * margin <= viewport
  const end = fits ? bottom : fieldBottom
  if (top - margin < scrollY) return Math.max(0, top - margin)
  if (end + margin > scrollY + viewport) return Math.max(0, Math.min(top - margin, end + margin - viewport))
  return null
}

function hasText(value) {
  return typeof value === 'string' && value.length > 0
}
