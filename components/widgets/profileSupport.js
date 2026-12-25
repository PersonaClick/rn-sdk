/**
 * Персональные данные покупателя без UI: тексты по умолчанию, данные хоста, проверка полей, признаки
 * «подтверждено» и ответы сохранения. Виджет — ProfileEditScreen.
 *
 * Имя, телефон и e-mail покупателя без секрета магазина API не отдаёт, поэтому кит их не грузит и не
 * сохраняет: данные даёт хост (`profile`), сохраняет — его обработчик `save(form)`.
 */
import { accountInitials } from './accountSupport'
import { errorKind, isEmail, shownPhone } from './authSupport'

/** Код экрана для попапов v3 по умолчанию. */
export const PROFILE_SCREEN_NAME = 'profile'

/** Тексты экрана по умолчанию; хост заменяет любые своими (пустая строка — умолчание). */
export const PROFILE_TEXTS = Object.freeze({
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
  /** Тост после `ok`. */
  savedText: 'Changes saved',
  /** Тост после `error` без своего сообщения. */
  saveErrorText: 'Could not save the changes. Try again.',
  /** Пустое имя — тот же текст, что у регистрации. */
  emptyFirstNameText: 'Enter your name',
  invalidEmailText: 'Enter a valid e-mail',
  /** Галочка «подтверждено» в поле для скринридера. */
  verifiedLabel: 'Verified',
  /** Стрелка «назад» в заголовке для скринридера. */
  backLabel: 'Back',
})

/** Тексты экрана: умолчания кита, поверх — непустые строки хоста. */
export function profileTexts(overrides) {
  const texts = { ...PROFILE_TEXTS }
  if (overrides && typeof overrides === 'object') {
    for (const key of Object.keys(PROFILE_TEXTS)) {
      const value = overrides[key]
      if (typeof value === 'string' && value.length > 0) texts[key] = value
    }
  }
  return texts
}

/** Поля анкеты по порядку экрана. */
export const PROFILE_FIELDS = Object.freeze(['firstName', 'lastName', 'phone', 'email'])

const EMPTY_FORM = Object.freeze({ firstName: '', lastName: '', phone: '', email: '' })

/**
 * Поля из данных хоста: строки как есть (не строка — пусто); телефон — `formatPhone` хоста, если он
 * есть (пусто или исключение — как есть).
 */
export function profileFieldsOf(profile, formatPhone) {
  if (!profile || typeof profile !== 'object') return EMPTY_FORM
  const text = (value) => (typeof value === 'string' ? value : '')
  const phone = text(profile.phone)
  return {
    firstName: text(profile.firstName),
    lastName: text(profile.lastName),
    phone: profileShownPhone(phone, formatPhone),
    email: text(profile.email),
  }
}

/** Анкета для хоста: все четыре поля без пробелов по краям; пустое — пустая строка. */
export function profileForm(fields) {
  const form = {}
  for (const key of PROFILE_FIELDS) form[key] = trimmed(fields && fields[key])
  return form
}

/** Телефон хоста, каким его показывает поле: `formatPhone` хоста (пусто или исключение — как есть). */
export function profileShownPhone(phone, formatPhone) {
  const text = typeof phone === 'string' ? phone : ''
  return text.trim() ? shownPhone(text, formatPhone) : text
}

/**
 * Не изменил ли покупатель телефон: в поле — телефон хоста, как его показал `formatPhone`, или как хост
 * его дал (набран вручную). Без пробелов по краям.
 */
export function profilePhoneUntouched(field, rawPhone, shown) {
  const value = trimmed(field)
  return value === trimmed(rawPhone) || value === trimmed(shown)
}

/**
 * Поля, как их видят «изменено», галочки и анкета: телефон, который покупатель не менял, — ровно как дал
 * хост, а не текст `formatPhone`.
 */
export function profileEffectiveFields(fields, rawPhone, shown) {
  if (!profilePhoneUntouched(fields && fields.phone, rawPhone, shown)) return fields
  return { ...fields, phone: typeof rawPhone === 'string' ? rawPhone : '' }
}

/**
 * Анкета для хоста по полям экрана: все без пробелов по краям, но телефон, который покупатель не менял, —
 * ровно как дал хост (не через `formatPhone`).
 */
export function profileFormOf(fields, rawPhone, shown) {
  const form = profileForm(fields)
  if (profilePhoneUntouched(fields && fields.phone, rawPhone, shown)) form.phone = typeof rawPhone === 'string' ? rawPhone : ''
  return form
}

/** Изменено ли что-нибудь: поля сравниваются без пробелов по краям. */
export function profileChanged(baseline, fields) {
  return PROFILE_FIELDS.some((key) => trimmed(baseline && baseline[key]) !== trimmed(fields && fields[key]))
}

/**
 * Галочка «подтверждено» в поле: признак хоста, значение не пустое и не изменено относительно исходного
 * (без пробелов по краям).
 */
export function profileVerified(verified, baseline, current) {
  const value = trimmed(current)
  return verified === true && value.length > 0 && value === trimmed(baseline)
}

/**
 * Кнопка «Confirm e-mail»: есть обработчик хоста, e-mail не пустой и верный (`x@y.z`), и он не
 * подтверждён — или изменён.
 */
export function profileConfirmsEmail({ onConfirmEmail, email, baseline, verified }) {
  if (typeof onConfirmEmail !== 'function') return false
  if (!isEmail(email)) return false
  return !profileVerified(verified, baseline, email)
}

/**
 * Ошибки полей: пустое имя; телефон — только непустой и только `validatePhone` хоста (пустой телефон
 * допустим, без проверки хоста любой непустой хорош); e-mail — только если введён (`x@y.z`). Нет ошибок
 * — пустой объект.
 */
export function profileErrors(fields, { validatePhone, texts: shown = PROFILE_TEXTS } = {}) {
  const errors = {}
  if (!trimmed(fields && fields.firstName)) errors.firstName = shown.emptyFirstNameText
  const phone = trimmed(fields && fields.phone)
  if (phone && typeof validatePhone === 'function') {
    try {
      const message = validatePhone(phone)
      if (typeof message === 'string' && message.length > 0) errors.phone = message
    } catch (error) {
      console.log('[Profile] validatePhone failed', errorKind(error))
    }
  }
  const email = trimmed(fields && fields.email)
  if (email && !isEmail(email)) errors.email = shown.invalidEmailText
  return errors
}

/** Инициалы аватара — правило карточки профиля: первые буквы имени и фамилии. */
export function profileInitials(fields) {
  return accountInitials(`${trimmed(fields && fields.firstName)} ${trimmed(fields && fields.lastName)}`)
}

// --- Ответы сохранения --------------------------------------------------------------------------

const OK = Object.freeze({ type: 'ok' })
const ERROR = Object.freeze({ type: 'error' })

/**
 * Ответы обработчика сохранения хоста: `ok` — сохранено, `error(message?)` — не сохранено; экран
 * показывает `message` (без него — свой `saveErrorText`). Те же объекты хост может собрать сам:
 * `{ type: 'ok' }`, `{ type: 'error', message }`.
 */
export const PersonalizationProfileSaveResult = Object.freeze({
  ok: OK,
  error: (message) => (hasText(message) ? Object.freeze({ type: 'error', message }) : ERROR),
})

/**
 * Ответ сохранения — как его читает экран: `{ type: 'ok' }` (и строка `'ok'`) или `{ type: 'error',
 * message?, cause? }`. Всё прочее — ошибка без сообщения, сам ответ — в `cause`.
 */
export function profileSaveResultOf(answer) {
  const type = typeof answer === 'string' ? answer : answer && typeof answer === 'object' ? answer.type : undefined
  if (type === 'ok') return OK
  if (type === 'error') return hasText(answer && answer.message) ? { type: 'error', message: answer.message } : ERROR
  return { type: 'error', cause: answer }
}

/**
 * Сохранение у хоста: промис ответа, который не отклоняется. Исключение и отклонённый промис — ошибка
 * без сообщения, исключение — в `cause` (оно уходит в `onError`).
 */
export function askProfileSave(call) {
  let request
  try {
    request = Promise.resolve(call())
  } catch (error) {
    return Promise.resolve({ type: 'error', cause: error })
  }
  return request.then(profileSaveResultOf, (error) => ({ type: 'error', cause: error }))
}

/** Что отдать в `onError` хоста: исключение, иначе сам ответ-ошибка (`{ type: 'error', message? }`). */
export function profileErrorOf(result) {
  if (result && result.cause !== undefined) return result.cause
  return hasText(result && result.message) ? { type: 'error', message: result.message } : ERROR
}

/**
 * Вид ошибки сохранения для лога — без текста хоста (в нём могут быть телефон или e-mail): имя
 * исключения, тип прочего брошенного или странного ответа, `error with a message` или `error`.
 */
export function profileFailureKind(result) {
  if (result && result.cause !== undefined) {
    const cause = result.cause
    return cause instanceof Error ? cause.name || 'Error' : cause === null ? 'null' : typeof cause
  }
  return hasText(result && result.message) ? 'error with a message' : 'error'
}

function trimmed(value) {
  return typeof value === 'string' ? value.trim() : ''
}

function hasText(value) {
  return typeof value === 'string' && value.length > 0
}
