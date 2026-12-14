import { Image, InteractionManager } from 'react-native'

/**
 * Предзагрузка картинок попапов v3 (DEV-4957, ТЗ 2.2.2; порт `preload.ts` JS SDK): попап
 * показывается уже с картинками, а не пустым.
 *
 * - Сразу после ленты картинки попапов, которые могут показаться (прошли частоту и лимиты), грузятся
 *   заранее в фоне: после текущих взаимодействий (`InteractionManager`) и по одной, чтобы не мешать
 *   основному контенту приложения.
 * - Показ ждёт свои картинки не дольше `POPUP_PRELOAD_TIMEOUT`, потом показывает как есть. Ошибка
 *   загрузки показ не держит. Загруженное остаётся в кеше картинок платформы (`Image.prefetch`), рендер
 *   берёт его оттуда.
 *
 * До DEV-4957 своего кеша картинок у попапов не было: попап показывался сразу, `Image` догружал
 * картинку уже на экране (пустое место, затем картинка); повторный показ брал её из кеша платформы.
 */

/** Показ ждёт картинки не дольше, мс. */
export const POPUP_PRELOAD_TIMEOUT = 3000
/** Картинок на попап, остальные — как обычно, рендером. */
export const POPUP_PRELOAD_LIMIT = 20

const usable = (value) => typeof value === 'string' && /^https?:\/\//i.test(value.trim()) && value.indexOf('{{') === -1

/**
 * Картинки документа design: `imageUrl` элементов (картинка, крестик-картинка), слайды карусели,
 * фоны строк и рамки. Без повторов, не больше `POPUP_PRELOAD_LIMIT`.
 */
export function popupImageUrls(design) {
  const urls = []
  const add = (value) => {
    if (!usable(value) || urls.length >= POPUP_PRELOAD_LIMIT) return
    const url = value.trim()
    if (urls.indexOf(url) === -1) urls.push(url)
  }
  const doc = design && typeof design === 'object' ? design : {}
  const frame = doc.frameStyle && typeof doc.frameStyle === 'object' ? doc.frameStyle : {}
  add(frame.bgImageUrl)
  ;(Array.isArray(doc.rows) ? doc.rows : []).forEach((row) => row && add(row.bgImageUrl))
  ;(Array.isArray(doc.elements) ? doc.elements : []).forEach((element) => {
    const style = element && element.style && typeof element.style === 'object' ? element.style : null
    if (!style) return
    if (style.showImage !== false) add(style.imageUrl)
    ;(Array.isArray(style.slides) ? style.slides : []).forEach((slide) => slide && add(slide.imageUrl))
  })
  return urls
}

const defaultLoader = {
  prefetch: (url) => Image.prefetch(url),
  idle: (callback) => InteractionManager.runAfterInteractions(callback),
}

/**
 * Загрузчик с памятью загрузок процесса (по адресу). `loader` — подмена для тестов.
 * @param {{ prefetch?: (url: string) => Promise<any>, idle?: (callback: () => void) => void }} [loader]
 */
export function createPopupPreloader(loader = defaultLoader) {
  const loads = new Map()
  let background = Promise.resolve()

  const load = (url) => {
    if (!loads.has(url)) {
      loads.set(
        url,
        Promise.resolve()
          .then(() => loader.prefetch(url))
          .then(
            () => undefined,
            // Битая картинка показ не держит; при следующем показе — попытка снова.
            () => {
              loads.delete(url)
            },
          ),
      )
    }
    return loads.get(url)
  }

  return {
    /** Заранее, в фоне: после взаимодействий и по одной. */
    warm(urls) {
      const list = (urls || []).filter((url) => !loads.has(url))
      if (!list.length) return
      const run = () => {
        background = list.reduce((chain, url) => chain.then(() => load(url)), background)
      }
      if (loader.idle) loader.idle(run)
      else run()
    },
    /** Перед показом: все картинки или `timeout`, что раньше. Не падает. */
    wait(urls, timeout = POPUP_PRELOAD_TIMEOUT) {
      if (!urls || !urls.length) return Promise.resolve()
      return new Promise((resolve) => {
        const timer = setTimeout(resolve, timeout)
        Promise.all(urls.map(load)).then(() => {
          clearTimeout(timer)
          resolve()
        })
      })
    },
  }
}
