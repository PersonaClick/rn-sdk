import { loadRecommender, recommenderSource } from './recommenderSupport'

/**
 * Экран избранного без UI: код блока, запрос блока «Избранное» и слияние, что показать.
 * Виджет — FavoritesScreen.
 */

/** Тексты экрана по умолчанию; хост заменяет их своими. */
export const FAVORITES_TITLE = 'Favorites'
export const FAVORITES_EMPTY_TEXT = 'You have not added any products to favorites yet.'
export const FAVORITES_CONTINUE_TEXT = 'Continue shopping'
/** Кнопка карточки; рисуется только с `onProductAction`. */
export const FAVORITES_ACTION_TEXT = 'Add to cart'

/** Код экрана для попапов v3 по умолчанию. */
export const FAVORITES_SCREEN_NAME = 'favorites'

/** Код блока: непустая строка без пробелов по краям, иначе `null` — только локальный список. */
export function favoritesBlockCode(blockCode) {
  return typeof blockCode === 'string' && blockCode.trim() ? blockCode.trim() : null
}

/**
 * Что рисует экран: список, пока есть записи; без них — загрузчик, пока не прочитано записанное
 * на устройстве или идёт запрос блока; иначе пустое состояние.
 *
 * @returns {'list'|'loader'|'empty'}
 */
export function favoritesView({ count, loaded, requesting }) {
  if (count > 0) return 'list'
  return !loaded || requesting ? 'loader' : 'empty'
}

/**
 * Запрос блока «Избранное» — тем же методом SDK, что у блока рекомендаций кита
 * (`recommend(code, { extended: 1 })`), мимо общего кэша: на каждый показ экрана — свежий ответ.
 *
 * @returns {Promise<object[]>} товары ответа API по порядку
 */
export function loadFavoritesBlock(sdk, blockCode) {
  return loadRecommender(sdk, recommenderSource({ code: blockCode })).then((data) => data.products)
}

/**
 * Один запрос блока и слияние его ответа с хранилищем. Пустой ответ и ошибка список не трогают:
 * строка в лог, ошибка — ещё и `onError`. Промис не отклоняется.
 *
 * @param {{ sdk: object, store: { merge: Function, cleared?: number }, blockCode: string,
 *           log?: (message: string, error?: unknown) => void, onError?: (error: unknown) => void }} options
 */
export function refreshFavorites({ sdk, store, blockCode, log = defaultLog, onError }) {
  // Стёрто, пока шёл запрос (`deleteUserCredentials`), — ответ про прежнего покупателя, не сливать.
  const cleared = store.cleared
  let request
  try {
    request = loadFavoritesBlock(sdk, blockCode)
  } catch (error) {
    request = Promise.reject(error)
  }
  return request.then(
    (products) => {
      if (products.length === 0) {
        log(`favorites block ${blockCode}: empty answer, the list stays as it is`)
        return
      }
      if (store.cleared !== cleared) {
        log(`favorites block ${blockCode}: the favorites were cleared meanwhile, the answer is dropped`)
        return
      }
      store.merge(products)
    },
    (error) => {
      log(`favorites block ${blockCode} failed, the list stays as it is`, error)
      if (onError) {
        try {
          onError(error)
        } catch (e) {
          // Колбэк хоста не ломает экран.
        }
      }
    },
  )
}

function defaultLog(message, error) {
  if (error === undefined) console.log(`[Favorites] ${message}`)
  else console.log(`[Favorites] ${message}`, (error && error.message) || error)
}
