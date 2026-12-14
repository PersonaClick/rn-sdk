/**
 * Время на слайде сторис для события `view_time` (DEV-4921, `ViewTimer` JS SDK): сколько слайд был на
 * экране (`duration`, мс) и какая его доля показана (`progress`, 0–100). Считается один слайд за раз:
 * старт следующего отправляет предыдущий. Приложение ушло в фон — слайд отправляется сразу и после
 * возврата считается заново. Без React: часы (`now`) подменяются в тестах.
 */

/** Дольше сервер не принимает (вкладку оставили открытой). */
export const VIEW_TIME_MAX_MS = 3600000

/**
 * @param {(timing: { story: object, slide: object }, duration: number, progress: number) => void} send
 * @param {() => number} [now]
 */
export function createStoryViewTimer(send, now = () => Date.now()) {
  let current = null
  let suspended = null

  const finish = () => {
    const timing = current
    if (!timing) return
    current = null
    const duration = Math.min(Math.max(Math.round(now() - timing.startedAt), 0), VIEW_TIME_MAX_MS)
    let shown = 0
    try {
      shown = Number(timing.progress()) || 0
    } catch (error) {
      shown = 0
    }
    const progress = Math.min(Math.max(Math.round(shown), 0), 100)
    try {
      send({ story: timing.story, slide: timing.slide }, duration, progress)
    } catch (error) {
      // Отправка — не причина ронять просмотр.
    }
  }

  return {
    /** Начать отсчёт слайда (`progress()` — его доля, %); предыдущий отправляется. */
    start(timing) {
      finish()
      suspended = null
      current = { ...timing, startedAt: now() }
    },
    /** Отправить слайд и остановить отсчёт. */
    finish,
    /** Просмотр закрыт: до следующего слайда ничего не считается. */
    stop() {
      finish()
      suspended = null
    },
    /** Приложение ушло в фон: слайд отправляется сразу, после `resume` считается заново. */
    suspend() {
      const timing = current
      if (!timing) return
      finish()
      suspended = { story: timing.story, slide: timing.slide, progress: timing.progress }
    },
    /** Приложение вернулось. */
    resume() {
      const timing = suspended
      if (!timing) return
      suspended = null
      current = { ...timing, startedAt: now() }
    },
    /** Считается ли сейчас слайд (для тестов). */
    get active() {
      return current !== null
    },
  }
}
