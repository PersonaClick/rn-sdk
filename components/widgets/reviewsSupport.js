/**
 * Отзывы кабинета без UI: тексты по умолчанию, отзывы и страницы хоста, товары формы, черновики и анкета
 * отзыва. Виджеты — ReviewsScreen (оставленные отзывы) и NewReviewScreen (форма).
 *
 * Данные — только от хоста: отзывы покупателя (`reviews/client`) и их отправка (`reviews/create`) требуют
 * секрет магазина, а кит его не хранит и не шлёт. Даты и подписи хост форматирует сам.
 */
import { PersonalizationProfileSaveResult } from './profileSupport'

/** Коды экранов для попапов v3 по умолчанию: оставленные отзывы и форма. */
export const REVIEWS_SCREEN_NAME = 'reviews'
export const NEW_REVIEW_SCREEN_NAME = 'new_review'

/** Сколько фото берёт форма по умолчанию. */
export const MAX_REVIEW_PHOTOS = 5

/** Тексты списка по умолчанию; хост заменяет любые своими (пустая строка — умолчание). */
export const REVIEWS_TEXTS = Object.freeze({
  title: 'Reviews',
  waitingText: 'Waiting for your reviews',
  yourReviewsText: 'Your reviews',
  countPrefix: 'Showed',
  countSeparator: 'from',
  loadMoreText: 'Load more',
  loadMoreErrorText: 'Could not load more reviews. Try again.',
  emptyText: 'You have not left any reviews yet.',
  startShoppingText: 'Start shopping',
  errorText: 'Could not load the reviews.',
  retryText: 'Retry',
  /** Стрелка «назад» в заголовке и в просмотре фото — для скринридера. */
  backLabel: 'Back',
})

/** Тексты формы по умолчанию; `photosHintFormat` — `%s` — наибольшее число фото. */
export const NEW_REVIEW_TEXTS = Object.freeze({
  title: 'New review',
  /** Звёзды для скринридера: на экране подписи у них нет. */
  ratingLabel: 'Your rating',
  recommendPlaceholder: 'Would you recommend this product?',
  recommendText: 'I recommend this product',
  notRecommendText: 'I do not recommend this product',
  advantagesLabel: 'Advantages',
  disadvantagesLabel: 'Disadvantages',
  commentLabel: 'Comment',
  photosTitle: 'Product photos',
  photosHintFormat: 'Up to %s photos',
  sendText: 'Send review',
  previousText: 'Previous',
  nextText: 'Next',
  /** Тост после `ok`. */
  sentText: 'Thank you! Your review has been sent.',
  /** Тост после `error` без своего сообщения. */
  sendErrorText: 'Could not send the review. Try again.',
  finishedText: 'You have reviewed everything.',
  backLabel: 'Back',
  addPhotoLabel: 'Add photo',
  removePhotoLabel: 'Remove photo',
  /** Подложка меню рекомендации для скринридера. */
  closeLabel: 'Close',
})

/** Тексты списка: умолчания кита, поверх — непустые строки хоста. */
export function reviewsTexts(overrides) {
  return texts(REVIEWS_TEXTS, overrides)
}

/** Тексты формы: умолчания кита, поверх — непустые строки хоста. */
export function newReviewTexts(overrides) {
  return texts(NEW_REVIEW_TEXTS, overrides)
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

// --- Оставленные отзывы -------------------------------------------------------------------------

/**
 * Страница отзывов хоста: `{ reviews, hasMore, total, waitingCount }`. Пустая страница — конец, даже если
 * хост сказал `hasMore`. Исключение, отклонённый промис и ответ без массива `reviews` — ошибка.
 */
export function loadReviewsPage(loader, page) {
  let request
  try {
    request = Promise.resolve(loader(page))
  } catch (error) {
    return Promise.reject(error)
  }
  return request.then((answer) => {
    if (!answer || !Array.isArray(answer.reviews)) {
      throw new TypeError('loadReviews must resolve with { reviews, hasMore, total, waitingCount }')
    }
    return {
      reviews: uniqueById(answer.reviews),
      hasMore: answer.hasMore === true && answer.reviews.length > 0,
      total: countOf(answer.total),
      waitingCount: countOf(answer.waitingCount) ?? 0,
    }
  })
}

/** Отзывы следующей страницы — за известными, без повторов: новые отзывы сдвигают страницы. */
export function appendReviews(reviews, next) {
  const known = new Set(reviews.map((review) => review.id))
  return [...reviews, ...next.filter((review) => !known.has(review.id))]
}

/**
 * Та же ли страница 1, что загружена раньше: столько же отзывов, в том же порядке, с тем же содержимым.
 * Отзывов стало меньше — страница другая: список держал бы удалённый.
 */
export function sameReviews(before, after) {
  return before.length === after.length && before.every((review, index) => contentOf(review) === contentOf(after[index]))
}

/** Всё, что рисует карточка отзыва. */
function contentOf(review) {
  const text = (value) => (hasText(value) ? value : null)
  return JSON.stringify([
    review.id,
    text(review.name),
    text(review.brand),
    text(review.imageUrl),
    review.source ?? null,
    review.rating ?? null,
    text(review.date),
    text(review.time),
    text(review.recommendation),
    (Array.isArray(review.sections) ? review.sections : []).map((section) => [text(section && section.title), text(section && section.text)]),
    Array.isArray(review.photos) ? review.photos : [],
    text(review.statusText),
    review.status ?? 'info',
  ])
}

/** Отзыв для UserReview: товар, строки хоста, оценка 0…5; фото — массив или ничего. */
export function userReviewOf(review) {
  const text = (value) => (hasText(value) ? value : undefined)
  return {
    product: reviewProduct(review),
    rating: typeof review.rating === 'number' ? review.rating : 0,
    date: text(review.date),
    time: text(review.time),
    recommendation: text(review.recommendation),
    sections: Array.isArray(review.sections) ? review.sections : [],
    photos: Array.isArray(review.photos) ? review.photos : [],
    statusText: text(review.statusText),
    status: hasText(review.status) ? review.status : 'info',
  }
}

/** Товар отзыва или формы для ReviewedProduct; картинка — `source` хоста, иначе `imageUrl`. */
export function reviewProduct(item) {
  const own = item.source && (typeof item.source === 'object' || typeof item.source === 'number') ? item.source : undefined
  return {
    source: own ?? (hasText(item.imageUrl) ? { uri: item.imageUrl } : undefined),
    brand: hasText(item.brand) ? item.brand : undefined,
    name: hasText(item.name) ? item.name : '',
  }
}

// --- Форма отзыва -------------------------------------------------------------------------------

/** Черновик отзыва, пока покупатель ничего не ввёл. */
export const EMPTY_REVIEW_DRAFT = Object.freeze({
  rating: 0,
  recommended: null,
  advantages: '',
  disadvantages: '',
  comment: '',
  photos: Object.freeze([]),
})

/** Товары формы: объекты с непустым `id`, повтор id — остаётся первый; отправленных (`sent`) нет. */
export function reviewItemsOf(list, sent) {
  return uniqueById(list).filter((item) => !sent || !sent.has(item.id))
}

/** Форма при открытии: товары, показанный (`startItemId`, нет такого — первый) и пустые черновики. */
export function openReviewForm(items, startItemId) {
  const start = items.find((item) => item.id === startItemId) ?? items[0]
  return { items, currentId: start ? start.id : null, drafts: {} }
}

/**
 * Форма с новыми товарами: показанный остаётся, если он ещё есть, иначе — ближайший: следующий за ним по
 * прежнему порядку, нет следующих — предыдущий, не осталось никого из прежних — на том же месте списка.
 * Черновики остаются у тех, кто есть.
 */
export function moveReviewForm(form, items, startItemId) {
  if (form.items.length === 0) return { ...openReviewForm(items, startItemId), drafts: {} }
  const ids = new Set(items.map((item) => item.id))
  const drafts = {}
  for (const id of Object.keys(form.drafts)) if (ids.has(id)) drafts[id] = form.drafts[id]
  let currentId = form.currentId
  if (!ids.has(currentId)) {
    const at = form.items.findIndex((item) => item.id === currentId)
    const nearest =
      form.items.slice(at + 1).find((item) => ids.has(item.id)) ??
      form.items.slice(0, at).reverse().find((item) => ids.has(item.id)) ??
      items[Math.min(at, items.length - 1)]
    currentId = nearest ? nearest.id : null
  }
  return { items, currentId, drafts }
}

/** Черновик товара. */
export function reviewDraftOf(form, id) {
  return (id !== null && form.drafts[id]) || EMPTY_REVIEW_DRAFT
}

/** Форма с правкой черновика; товара уже нет — та же форма. */
export function editReviewDraft(form, id, change) {
  if (!form.items.some((item) => item.id === id)) return form
  const draft = reviewDraftOf(form, id)
  return { ...form, drafts: { ...form.drafts, [id]: { ...draft, ...(typeof change === 'function' ? change(draft) : change) } } }
}

/** Анкета для хоста: тексты без пробелов по краям; без блока фото (`withPhotos`) фото нет. */
export function reviewFormOf(draft, withPhotos) {
  return {
    rating: draft.rating,
    recommended: draft.recommended,
    advantages: draft.advantages.trim(),
    disadvantages: draft.disadvantages.trim(),
    comment: draft.comment.trim(),
    photos: withPhotos ? [...draft.photos] : [],
  }
}

/** Наибольшее число фото: целое от 1, иначе умолчание. */
export function reviewPhotosLimit(maxPhotos) {
  return Number.isFinite(maxPhotos) && maxPhotos >= 1 ? Math.floor(maxPhotos) : MAX_REVIEW_PHOTOS
}

/**
 * Ответы обработчика отправки хоста: `ok` — отправлен, `error(message?)` — нет; экран показывает `message`
 * (без него — свой `sendErrorText`). Те же, что у сохранения персональных данных; те же объекты хост может
 * собрать сам: `{ type: 'ok' }`, `{ type: 'error', message }`.
 */
export const PersonalizationReviewSubmitResult = Object.freeze({
  ok: PersonalizationProfileSaveResult.ok,
  error: PersonalizationProfileSaveResult.error,
})

/** Целое от 0; не число и меньше 0 — `null`. */
function countOf(value) {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0 ? Math.floor(value) : null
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

function hasText(value) {
  return typeof value === 'string' && value.length > 0
}
