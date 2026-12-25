/**
 * Главная кабинета без UI: тексты по умолчанию, инициалы из имени, профиль, карта лояльности и пункты
 * меню из свойств хоста. Виджет — AccountScreen.
 */

/** Код экрана для попапов v3 по умолчанию. */
export const ACCOUNT_SCREEN_NAME = 'account'

/** Тексты экрана по умолчанию; хост заменяет любые своими (пустая строка — умолчание). */
export const ACCOUNT_TEXTS = Object.freeze({
  ordersText: 'Orders',
  favoritesText: 'Favorites',
  messagesText: 'Messages',
  reviewsText: 'Reviews',
  subscriptionsText: 'Subscriptions',
  logoutText: 'Log out',
  /** Подпись кнопки правки профиля для скринридера. */
  editLabel: 'Edit',
})

/** Подписи карты по умолчанию; карта кита печатает подписи заглавными. */
export const ACCOUNT_BALANCE_LABEL = 'bonuses'
export const ACCOUNT_LEVEL_LABEL = 'LEVEL'

/** Тексты экрана: умолчания кита, поверх — непустые строки хоста. */
export function accountTexts(overrides) {
  const texts = { ...ACCOUNT_TEXTS }
  if (overrides && typeof overrides === 'object') {
    for (const key of Object.keys(ACCOUNT_TEXTS)) {
      const value = overrides[key]
      if (typeof value === 'string' && value.length > 0) texts[key] = value
    }
  }
  return texts
}

/**
 * Инициалы аватара: первые буквы двух первых слов имени, в которых есть буквы, заглавные («User Name» →
 * «UN», «Oleg» → «O», «+7 Anna (Lee)» → «AL»). Слова без букв пропускаются: у покупателя, вошедшего по
 * телефону, имя — телефон, и «+7 (999) 123-45-67» даёт пустой аватар, а не «+(». Буква — целый символ,
 * не половина суррогатной пары. Пусто — пустая строка.
 */
export function accountInitials(name) {
  if (typeof name !== 'string') return ''
  return name
    .trim()
    .split(/\s+/)
    .map(initialOf)
    .filter(Boolean)
    .slice(0, 2)
    .map((letter) => letter.toUpperCase())
    .join('')
}

/** Первая буква слова целиком; в слове нет букв — пустая строка. */
function initialOf(word) {
  return Array.from(word).find((char) => LETTER.test(char)) ?? ''
}

const LETTER = /\p{L}/u

/**
 * Карточка профиля из `profile` хоста: имя, данные, инициалы и правка. Нет профиля или имени — `null`
 * (карточки нет).
 */
export function accountProfile(profile) {
  if (!profile || typeof profile !== 'object') return null
  const name = typeof profile.name === 'string' ? profile.name.trim() : ''
  if (!name) return null
  return {
    name,
    details: hasText(profile.details) ? profile.details : undefined,
    initials: accountInitials(name),
    onEdit: typeof profile.onEdit === 'function' ? profile.onEdit : undefined,
  }
}

/**
 * Свойства карты лояльности кита из `loyalty` хоста: баланс с подписью в шапке, поле уровня, штампы,
 * штрихкод и картинки. Нет `loyalty` — `null` (карты нет). Число баланса — как есть, без разрядов:
 * готовую строку («50 550») даёт хост.
 */
export function accountLoyaltyCard(loyalty) {
  if (!loyalty || typeof loyalty !== 'object') return null
  const balance = balanceText(loyalty.balance)
  const level = hasText(loyalty.level) ? loyalty.level : null
  return {
    logoSource: loyalty.logoSource || undefined,
    balanceLabel: balance !== null ? textOr(loyalty.balanceLabel, ACCOUNT_BALANCE_LABEL) : undefined,
    balanceValue: balance !== null ? balance : undefined,
    stripeSource: loyalty.stripeSource || undefined,
    emblemSource: loyalty.emblemSource || undefined,
    stamps: count(loyalty.stamps),
    stampsTotal: count(loyalty.stampsTotal),
    fields: level !== null ? [{ label: textOr(loyalty.levelLabel, ACCOUNT_LEVEL_LABEL), value: level }] : [],
    code: hasText(loyalty.code) ? loyalty.code : undefined,
  }
}

/**
 * Бейдж пункта: число больше нуля — строкой, иначе (null, 0, не число) — без бейджа.
 */
export function accountBadge(value) {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 1) return null
  return String(Math.floor(value))
}

/** Пункты меню по порядку макета: id, ключ текста, иконка (имя в PERSONALIZATION_ICONS), обработчик, бейдж. */
export const ACCOUNT_ITEMS = Object.freeze([
  { id: 'orders', text: 'ordersText', icon: 'bags', handler: 'onOrders', badge: 'ordersBadge' },
  { id: 'favorites', text: 'favoritesText', icon: 'heart', handler: 'onFavorites', badge: 'favoritesBadge' },
  { id: 'messages', text: 'messagesText', icon: 'messageCenter', handler: 'onMessages', badge: 'messagesBadge' },
  { id: 'reviews', text: 'reviewsText', icon: 'star', handler: 'onReviews', badge: 'reviewsBadge' },
  { id: 'subscriptions', text: 'subscriptionsText', icon: 'envelope', handler: 'onSubscriptions', badge: 'subscriptionsBadge' },
  // «Выход» — действие, не переход: без стрелки.
  { id: 'logout', text: 'logoutText', icon: 'logOut', handler: 'onLogout', badge: null, arrow: false },
])

/**
 * Видимые пункты меню: только с обработчиком хоста. Каждый — id, подпись, имя иконки, бейдж (строка или
 * `null`), стрелка и обработчик.
 */
export function accountMenu(props, texts = ACCOUNT_TEXTS) {
  const source = props && typeof props === 'object' ? props : {}
  return ACCOUNT_ITEMS.filter((item) => typeof source[item.handler] === 'function').map((item) => ({
    id: item.id,
    label: texts[item.text],
    icon: item.icon,
    badge: item.badge ? accountBadge(source[item.badge]) : null,
    arrow: item.arrow !== false,
    onPress: source[item.handler],
  }))
}

function balanceText(value) {
  if (typeof value === 'number' && Number.isFinite(value)) return String(value)
  return hasText(value) ? value : null
}

function textOr(value, fallback) {
  return hasText(value) ? value : fallback
}

function count(value) {
  return typeof value === 'number' && Number.isFinite(value) ? Math.max(0, Math.floor(value)) : 0
}

function hasText(value) {
  return typeof value === 'string' && value.length > 0
}
