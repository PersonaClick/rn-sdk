import { getStorageKey } from '../../utils'
import { loadStoryPollAnswers, storyPollSavedAnswer, storyPollTexts, writeStoryPollAnswer } from './storyPollSupport'

/**
 * Интерактивные виджеты слайда сторис v3 (DEV-4962, `stories-widget` JS SDK; контракт —
 * docs/architecture/stories/widgets.md в dashboard-v8). Чистая логика без React: разбор элемента
 * `widget`, контроллер карточки (ответ, 409, пауза), переход `goto_slide_id` и пропущенные слайды.
 * Рисует карточку StoryWidget реестром рендеров по `widget_type`.
 *
 * Виджеты бывают только у слайдов свободной раскладки (`layout: 2`) и стоят на холсте по рамке
 * `{ x, y, w }`, высота — по содержимому.
 */

/** Пауза перед переходом по `goto_slide_id`: виден выбранный вариант, мс (`GOTO_DELAY_MS` JS SDK). */
export const STORY_WIDGET_GOTO_DELAY_MS = 400
/** …и доли вариантов, если они показаны (`GOTO_RESULTS_DELAY_MS`). */
export const STORY_WIDGET_GOTO_RESULTS_DELAY_MS = 1500

const str = (value) => (typeof value === 'string' ? value : typeof value === 'number' && Number.isFinite(value) ? String(value) : null)
const flag = (value) => value === true || value === 1 || value === 'true'
const positiveId = (value) => {
  const n = typeof value === 'number' ? value : typeof value === 'string' && /^\d+$/.test(value.trim()) ? Number(value) : NaN
  return Number.isInteger(n) && n > 0 ? n : null
}
const objectOr = (value) => (value && typeof value === 'object' && !Array.isArray(value) ? value : null)

/** Ответ виджета `{ option_ids, value, text, score }` (строки id) или `null`. */
export function parseStoryWidgetAnswer(value) {
  const raw = objectOr(value)
  if (!raw) return null
  return {
    option_ids: Array.isArray(raw.option_ids) ? raw.option_ids.map(String) : null,
    value: typeof raw.value === 'number' && Number.isFinite(raw.value) ? raw.value : null,
    text: typeof raw.text === 'string' ? raw.text : null,
    score: typeof raw.score === 'number' && Number.isFinite(raw.score) ? raw.score : null,
  }
}

/** Доли вариантов `{ total, options: [{ id, count, percent }] }` или `null`. */
export function parseStoryWidgetResults(value) {
  const raw = objectOr(value)
  if (!raw || !Array.isArray(raw.options)) return null
  const options = raw.options
    .filter((item) => item && typeof item === 'object' && str(item.id) !== null)
    .map((item) => ({ id: str(item.id), count: Number(item.count) || 0, percent: Number(item.percent) || 0 }))
  return { total: Number(raw.total) || 0, options }
}

/** Ответ есть (`hasAnswer` JS SDK): непустые `option_ids`, непустой `text` или число `value`. */
export function hasStoryWidgetAnswer(answer) {
  if (!answer) return false
  return (
    (Array.isArray(answer.option_ids) && answer.option_ids.length > 0) ||
    (typeof answer.text === 'string' && answer.text !== '') ||
    (typeof answer.value === 'number' && Number.isFinite(answer.value))
  )
}

/**
 * Элемент `widget` → модель карточки или `null` (не виджет, нет `widget_type` или `uniqid`). Вид —
 * `type` (`widget_type`), id — `id` (`uniqid`); варианты — строковые id, `gotoSlideId` — слайд перехода.
 * Сам элемент ленты — в неперечисляемом `element`: принятый ответ пишется в него, и слайд, показанный
 * снова до перезагрузки ленты, рисует виджет отвеченным.
 */
export function parseStoryWidget(element) {
  if (!element || typeof element !== 'object' || element.type !== 'widget') return null
  const type = element.widget_type
  const id = element.uniqid
  if (typeof type !== 'string' || !type || typeof id !== 'string' || !id) return null
  const labels = {}
  const rawLabels = objectOr(element.labels)
  if (rawLabels) Object.keys(rawLabels).forEach((key) => typeof rawLabels[key] === 'string' && (labels[key] = rawLabels[key]))
  const widget = {
    type,
    id,
    question: str(element.question),
    allowReanswer: flag(element.allow_reanswer),
    showResults: flag(element.show_results),
    options: (Array.isArray(element.options) ? element.options : [])
      .filter((option) => option && typeof option === 'object' && str(option.id) !== null)
      .map((option) => ({ id: str(option.id), label: str(option.label) ?? '', gotoSlideId: positiveId(option.goto_slide_id) })),
    range: objectOr(element.range),
    labels,
    settings: objectOr(element.settings),
    answer: parseStoryWidgetAnswer(element.answer),
    results: parseStoryWidgetResults(element.results),
  }
  Object.defineProperty(widget, 'element', { value: element, enumerable: false })
  return widget
}

/**
 * Прежний ответ из ошибки `409` (ответ уже есть, менять его нельзя): `payload` с `answer` или `null` —
 * другая ошибка (в том числе `409` остановленного блока без ответа).
 */
export function storyWidgetPreviousAnswer(error) {
  if (!error || Number(error.code) !== 409) return null
  const payload = objectOr(error.payload)
  return payload && objectOr(payload.answer) ? payload : null
}

/**
 * Слайд, который открыть после ответа (`gotoSlideOf` JS SDK): `goto_slide_id` ответа сервера, без него —
 * переход первого выбранного варианта; нет — `null`.
 */
export function storyWidgetGotoSlide(widget, payload) {
  const fromServer = positiveId(payload && payload.goto_slide_id)
  if (fromServer) return fromServer
  const answer = parseStoryWidgetAnswer(payload && payload.answer)
  const ids = (answer && answer.option_ids) || []
  const option = ((widget && widget.options) || []).find((item) => ids.includes(item.id) && item.gotoSlideId)
  return option ? option.gotoSlideId : null
}

/** Пауза перед переходом: 1,5 с, если показаны доли (`show_results` и `results` в ответе), иначе 0,4 с. */
export function storyWidgetGotoDelay(widget, payload) {
  return widget && widget.showResults && payload && objectOr(payload.results)
    ? STORY_WIDGET_GOTO_RESULTS_DELAY_MS
    : STORY_WIDGET_GOTO_DELAY_MS
}

/**
 * Слайды, через которые перескочили (`skippedSlides` JS SDK): номера между `from` и `to` каждого перехода
 * вперёд — их полоски прогресса остаются пустыми.
 * @param {{ from: number, to: number }[]} jumps
 * @returns {Set<number>}
 */
export function storySkippedSlides(jumps) {
  const skipped = new Set()
  ;(Array.isArray(jumps) ? jumps : []).forEach(({ from, to }) => {
    for (let index = from + 1; index < to; index++) skipped.add(index)
  })
  return skipped
}

/**
 * `params` события `widget_answer` для слушателей SdkEvents (как в JS SDK): `widget_type`, `widget_id`,
 * `option_ids`, `value`, `text`, `score` — из ответа сервера, без него — из отправленного.
 */
export function storyWidgetEventParams(widget, payload, params) {
  const answer = objectOr(payload && payload.answer) || params || {}
  return {
    widget_type: widget.type,
    widget_id: widget.id,
    option_ids: Array.isArray(answer.option_ids) ? answer.option_ids.map(String) : undefined,
    value: answer.value,
    text: answer.text,
    score: payload ? payload.score : undefined,
  }
}

// --- Сохранённые ответы ----------------------------------------------------------------------------
//
// Как `stories-widget/storage.ts` JS SDK: принятый ответ (и прежний из `409`) пишется на устройство на
// 90 дней, как ответы опросов (лента не знает ответов анонимов). Ключ — магазин (как у остальных хранилищ
// SDK), `did`, сторис и `uniqid` виджета: `@PersonaClick_<shop>_stories_widget_<did>_<story>_<uniqid>`. Без
// `did` ничего не читается и не пишется. Запись, кэш в памяти, срок и чтение вместе с лентой — те же, что у
// опросов (storyPollSupport). Ответ ленты важнее сохранённого; сохранённый, ни один вариант которого уже
// не в виджете (варианты поменяли), не показывается.

/**
 * Ключ сохранённого ответа виджета или `null` — нет магазина, `did` или `uniqid`.
 * @param {{ shopId?: string, did?: string } | null | undefined} storage
 */
export function storyWidgetStorageKey(storage, storyId, widgetId) {
  if (!storage || !str(storage.shopId) || !str(storage.did) || typeof widgetId !== 'string' || !widgetId) return null
  return getStorageKey(['stories_widget', storage.did, String(storyId), widgetId].join('_'), storage.shopId)
}

/**
 * Сохранённый ответ подходит виджету (`knownAnswer` JS SDK): ответ вариантами, ни одного из которых в
 * виджете уже нет, — `null`, снова форма.
 */
export function storyWidgetKnownAnswer(saved, widget) {
  const ids = saved && saved.answer && Array.isArray(saved.answer.option_ids) ? saved.answer.option_ids.map(String) : null
  if (!saved || !ids || ids.length === 0) return saved
  return ids.some((id) => widget.options.some((option) => option.id === id)) ? saved : null
}

/**
 * Ключи ответов, которые слайдам нужно прочитать: виджеты без ответа ленты.
 * @param {{ shopId: string, did: string }} storage
 * @param {object[]} stories
 */
export function storyWidgetStorageKeys(storage, stories) {
  const keys = []
  ;(Array.isArray(stories) ? stories : []).forEach((story) => {
    ;(Array.isArray(story && story.slides) ? story.slides : []).forEach((slide) => {
      ;(Array.isArray(slide && slide.elements) ? slide.elements : []).forEach((element) => {
        const widget = parseStoryWidget(element)
        if (!widget || widget.answer) return
        const key = storyWidgetStorageKey(storage, story.id, widget.id)
        if (key) keys.push(key)
      })
    })
  })
  return keys
}

/**
 * Контроллер карточки виджета — поведение `createWidget` JS SDK без отрисовки. Состояния `form` /
 * `answered`: ответ ленты, без него — сохранённый на устройстве (`storage`), без него — форма. Ответ
 * (`answer(params)`) уходит через `send(params)`: пока он уходит, повторные ответы не берутся; успех — ответ
 * и доли сервера (без ответа — отправленное) в состояние, в элемент ленты и на устройство,
 * `onAnswer(payload, params)`; `409` с прежним ответом — он показывается и сохраняется, `onAnswer(payload,
 * null)` (события нет); другая ошибка — текст ошибки, выбор назад, можно повторить.
 *
 * Пауза слайда: `onHold(hold)` при смене `hold = pressed || sending`. После `detach()` (карточка ушла со
 * слайда) `onChange` и `onHold` не зовутся, а принятый ответ всё равно пишется в элемент, на устройство и
 * в `onAnswer`.
 *
 * @param {{ widget: object, send: (params: object) => Promise<object>, storyId?: string|number,
 *           storage?: { shopId: string, did: string } | null,
 *           texts?: { reanswer?: string, error?: string, submit?: string },
 *           onChange?: (state: object) => void, onHold?: (hold: boolean) => void,
 *           onAnswer?: (payload: object, params: object|null) => void }} options
 */
export function createStoryWidgetController({ widget, send, storyId = null, storage = null, texts, onChange, onHold, onAnswer }) {
  const key = storyId === null || storyId === undefined ? null : storyWidgetStorageKey(storage, storyId, widget.id)
  // Ответ ленты важнее сохранённого (JS: `element.answer ? null : knownAnswer(readWidgetAnswer(key))`);
  // `undefined` — запись ещё не прочитана.
  const savedRaw = widget.answer ? null : storyPollSavedAnswer(key)
  const saved = savedRaw ? storyWidgetKnownAnswer(savedRaw, widget) : savedRaw
  const current = saved
    ? { answer: parseStoryWidgetAnswer(saved.answer), results: parseStoryWidgetResults(saved.results) }
    : { answer: widget.answer, results: widget.results }
  const widgetTexts = storyPollTexts(texts, widget.labels)
  let mode = hasStoryWidgetAnswer(current.answer) ? 'answered' : 'form'
  let selected = []
  let sending = false
  let error = false
  let pressed = false
  let paused = false
  let attached = true
  let touched = false

  const answeredIds = () => (current.answer && Array.isArray(current.answer.option_ids) ? current.answer.option_ids : [])
  const resetForm = () => {
    selected = answeredIds().filter((id) => widget.options.some((option) => option.id === id))
    error = false
  }
  resetForm()

  const snapshot = () => ({
    mode,
    sending,
    error,
    selected: mode === 'answered' ? answeredIds() : [...selected],
    answer: current.answer,
    results: widget.showResults ? current.results : null,
    canReanswer: mode === 'answered' && widget.allowReanswer,
    texts: widgetTexts,
  })
  const emit = () => {
    if (attached && onChange) onChange(snapshot())
  }
  const sync = () => {
    const hold = pressed || sending
    if (hold === paused) return
    paused = hold
    if (attached && onHold) onHold(hold)
  }

  // Сохранённый ответ ещё не прочитан — дочитать и показать, если на карточку ещё не отвечали.
  if (!widget.answer && key && saved === undefined) {
    loadStoryPollAnswers([key]).then(() => {
      const late = storyWidgetKnownAnswer(storyPollSavedAnswer(key), widget)
      if (!late || touched || sending || mode !== 'form') return
      const answer = parseStoryWidgetAnswer(late.answer)
      if (!hasStoryWidgetAnswer(answer)) return
      current.answer = answer
      current.results = parseStoryWidgetResults(late.results)
      mode = 'answered'
      resetForm()
      emit()
    })
  }

  const accept = (payload, params) => {
    current.answer = parseStoryWidgetAnswer(payload.answer) || parseStoryWidgetAnswer(params)
    current.results = parseStoryWidgetResults(payload.results)
    // Как в ленте: ответ сервера (без него — отправленный) и доли.
    const raw = {
      answer: payload.answer && typeof payload.answer === 'object' ? payload.answer : params ? { ...params } : null,
      results: payload.results && typeof payload.results === 'object' ? payload.results : null,
    }
    const element = widget.element
    if (element && typeof element === 'object') {
      element.answer = raw.answer
      element.results = raw.results
    }
    if (raw.answer) writeStoryPollAnswer(key, raw)
    mode = 'answered'
    resetForm()
    try {
      if (onAnswer) onAnswer(payload, params)
    } catch (failure) {
      // Уведомление — не причина терять ответ.
    }
  }

  return {
    /** Текущее состояние для отрисовки. */
    state: snapshot,
    /** Тексты карточки (английские умолчания JS SDK < хост < `labels`). */
    texts: widgetTexts,
    /**
     * Отправить ответ (`option_ids` / `value` / `text`, что нужно виду). `true` — принят (или сервер вернул
     * прежний), `false` — не ушёл (уже отправляется, ошибка).
     */
    answer(params, pending = null) {
      if (sending || mode !== 'form') return Promise.resolve(false)
      touched = true
      const before = [...selected]
      if (pending) selected = [...pending]
      sending = true
      error = false
      emit()
      sync()
      let request
      try {
        request = Promise.resolve(send(params))
      } catch (failure) {
        request = Promise.reject(failure)
      }
      return request.then(
        (payload) => {
          sending = false
          accept(payload && typeof payload === 'object' ? payload : {}, params)
          emit()
          sync()
          return true
        },
        (failure) => {
          sending = false
          const previous = storyWidgetPreviousAnswer(failure)
          if (previous) {
            accept(previous, null)
          } else {
            error = true
            selected = before
          }
          emit()
          sync()
          return !!previous
        },
      )
    },
    /** Выбор одного варианта (голосование): выделение сразу и отправка. */
    choose(id) {
      if (sending || mode !== 'form' || !widget.options.some((option) => option.id === id)) return Promise.resolve(false)
      return this.answer({ option_ids: [id] }, [id])
    },
    /** «Ответить заново» (`allow_reanswer`): снова форма, прежний ответ подсвечен. */
    reanswer() {
      if (mode !== 'answered' || !widget.allowReanswer || sending) return
      mode = 'form'
      resetForm()
      emit()
    },
    /** Палец на карточке. */
    press(on) {
      pressed = !!on
      sync()
    },
    /** Карточка ушла: дальше только ответ в элемент ленты и `onAnswer`, без UI и паузы. */
    detach() {
      attached = false
    },
    /** Карточка снова на экране. */
    attach() {
      attached = true
    },
  }
}
