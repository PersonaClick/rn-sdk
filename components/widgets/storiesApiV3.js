import axios from 'axios'
import { Platform } from 'react-native'
import { version } from '../../package.json'
import { DEFAULT_STREAM } from '../../lib/native/bridge'

/**
 * Сторис V2 на API v3 (`/api/v3/storefront/stories`, хост панели, например `app.personaClick.ru`).
 * Включается `apiV3Domain` виджета (или show / handleLink), по умолчанию — глобальным
 * `PersonalizationStories.apiV3Domain`; `null` — лента `stories/{code}` и трекинг `track/stories`
 * старого API, как раньше. Только в v3 лента отдаёт ссылки «Поделиться»,
 * есть кампания по ссылке (`/story/{id}`) и события `share` / `shared_open`.
 *
 * Личность запросов — как у JS SDK (`storiesIdentity`): `shop_id`, `did`, `sid`, `segment`, `stream` и
 * `testmode`. Без `did` сервер отвечает 400, поэтому запрос ждёт init SDK — в той же очереди команд,
 * что и остальные запросы SDK.
 */

let domain = null

/** Хост API v3 сторис V2 или `null` — старое API. */
export function storiesApiV3Domain() {
  return domain
}

/** Хост без схемы (`app.personaClick.ru`): схема и `/` в конце отбрасываются, пусто — `null`. */
export function normalizeStoriesApiV3Domain(value) {
  const host = typeof value === 'string' ? value.trim().replace(/^https?:\/\//i, '').replace(/\/+$/, '') : ''
  return host.length > 0 ? host : null
}

/** Глобальный хост — значение по умолчанию для виджетов, show() и handleLink. */
export function setStoriesApiV3Domain(value) {
  domain = normalizeStoriesApiV3Domain(value)
}

/**
 * Хост v3 экземпляра: своё значение виджета / show / handleLink, а не задано (`undefined`) —
 * глобальное. `null` или пусто — старое API, даже если глобальное задано.
 */
export function resolveStoriesApiV3Domain(own) {
  return own === undefined ? domain : normalizeStoriesApiV3Domain(own)
}

/** Запрос v3 не дольше, мс. */
const REQUEST_TIMEOUT = 15000

const base = (host, code) => `https://${host}/api/v3/storefront/stories/${encodeURIComponent(code)}`

/** Лента блока: `GET /api/v3/storefront/stories/{code}`. */
export const storiesV3FeedUrl = (host, code) => base(host, code)

/** Одна кампания по ссылке: `GET …/{code}/story/{storyId}`. */
export const storiesV3StoryUrl = (host, code, storyId) => `${base(host, code)}/story/${encodeURIComponent(String(storyId))}`

/** Папка «Сохранённые»: `GET …/{code}/saved` (DEV-4937). */
export const storiesV3SavedUrl = (host, code) => `${base(host, code)}/saved`

/** События: `POST …/{code}/events`. */
export const storiesV3EventsUrl = (host, code) => `${base(host, code)}/events`

/**
 * Ответ GET v3 → `payload` в формате ленты, его разбирает тот же код, что и старую ленту.
 * `status` не `success` или нет `payload` — ошибка. У товарных слайдов v3 шлёт `background` и
 * `preview` как `null` (в старой ленте `""`) — здесь они пустые строки. У кампании — состояние
 * посетителя (DEV-4921): `reaction` (`like` | `dislike` | `null`) и `favorite` (bool).
 *
 * @returns {{ id?: number, settings?: object, stories: object[] }}
 */
export function unwrapStoriesV3(response) {
  const payload = response && response.status === 'success' ? response.payload : null
  if (!payload || typeof payload !== 'object') {
    throw new Error(`Stories v3: unexpected response ${preview(response)}`)
  }
  const stories = Array.isArray(payload.stories) ? payload.stories.map(normalizeStory) : []
  return { ...payload, stories }
}

function normalizeStory(story) {
  if (!story || !Array.isArray(story.slides)) return story
  return {
    ...story,
    reaction: storyReactionOf(story.reaction),
    favorite: story.favorite === true,
    slides: story.slides.map((slide) =>
      slide && typeof slide === 'object' ? { ...slide, background: slide.background ?? '', preview: slide.preview ?? '' } : slide,
    ),
  }
}

/** Реакция кампании из ленты: `like`, `dislike` или `null`. */
export const storyReactionOf = (value) => (value === 'like' || value === 'dislike' ? value : null)

/**
 * Реакция после нажатия (`nextReaction` JS SDK): второе нажатие на нажатую кнопку снимает её, на
 * другую — переключает.
 * @param {'like'|'dislike'|null} current
 * @param {'like'|'dislike'} action
 */
export const nextStoryReaction = (current, action) => (storyReactionOf(current) === action ? null : storyReactionOf(action))

/** Событие API реакции: `like`, `dislike`, без реакции — `unlike`. */
export const storyReactionEvent = (reaction) => storyReactionOf(reaction) || 'unlike'

/** Событие API избранного: `favorite` / `unfavorite`. */
export const storyFavoriteEvent = (favorite) => (favorite ? 'favorite' : 'unfavorite')

const pick = (value, allowed, fallback) => (allowed.includes(value) ? value : fallback)
const colorOf = (value) => (typeof value === 'string' && value.trim().length > 0 ? value.trim() : null)

/**
 * Настройки темы блока из `settings` ленты v3, которые читают мобильные SDK (контракт
 * `stories/reactions.md`, `stories/player_behavior.md`); нет ключа или чужое значение — по умолчанию:
 *
 * - `likeButton` / `dislikeButton` / `saveButton` — кнопки плеера (`visible`; по умолчанию скрыты);
 * - `actionColor` / `actionActiveColor` — цвет кнопок и нажатой кнопки, как пришли, или `null`;
 * - `closeSwipe` — `any` | `down` | `up` (по умолчанию `any`);
 * - `slowNetworkVideo` — `poster` | `video` (по умолчанию `poster`);
 * - `viewedOrder` — `keep` | `end` (по умолчанию `keep`).
 *
 * @param {object|null|undefined} settings
 */
export function storiesV3Settings(settings) {
  const source = settings && typeof settings === 'object' ? settings : {}
  return {
    likeButton: source.like_button === 'visible',
    dislikeButton: source.dislike_button === 'visible',
    saveButton: source.save_button === 'visible',
    actionColor: colorOf(source.action_color),
    actionActiveColor: colorOf(source.action_active_color),
    closeSwipe: pick(source.close_swipe, ['any', 'down', 'up'], 'any'),
    slowNetworkVideo: pick(source.slow_network_video, ['poster', 'video'], 'poster'),
    viewedOrder: pick(source.viewed_order, ['keep', 'end'], 'keep'),
  }
}

/**
 * Кнопки плеера по порядку показа (`enabledActions` JS SDK) из разобранных настроек
 * (`storiesV3Settings`): `like`, `dislike`, `save`.
 */
export function storyPlayerActions(parsed) {
  const source = parsed || {}
  const actions = []
  if (source.likeButton) actions.push('like')
  if (source.dislikeButton) actions.push('dislike')
  if (source.saveButton) actions.push('save')
  return actions
}

/** `saved_count` ленты (сколько сохранённых кампаний блока показываются): целое ≥ 0. */
export function storiesSavedCount(response) {
  const count = Math.floor(Number(response && response.saved_count))
  return Number.isFinite(count) && count > 0 ? count : 0
}

/** Папка «Сохранённые» в конце ленты: кнопка «Сохранить» в теме и есть сохранённые (`savedFolderShown`). */
export const storiesSavedFolderShown = (parsed, savedCount) => !!(parsed && parsed.saveButton) && savedCount > 0

const preview = (value) => {
  try {
    return String(JSON.stringify(value)).slice(0, 200)
  } catch (error) {
    return String(value)
  }
}

/**
 * Личность запроса v3, как у JS SDK: `shop_id`, `did`, `sid` — сеанс SDK (с нативным модулем — сеанс
 * нативного SDK; нет — `""`), `segment` — A/B-группа устройства (`A` / `B`, как у
 * `segments.getAbGroup()`; неизвестна — `""`), `stream` — поток магазина (не задан — `react-native`) и
 * `testmode: true` только в тестовом режиме — флаг попапов v3, тот же, что уходит с `/init`
 * (`PersonalizationPopups.of(sdk).testMode`). Ответы опросов идут без `segment` (как в JS SDK):
 * `{ segment: false }`.
 *
 * @param {object} sdk
 * @param {string} did
 * @param {{ segment?: boolean }} [options]
 * @returns {{ shop_id: string, did: string, sid: string, segment?: string, stream: string, testmode?: true }}
 */
export function storiesIdentity(sdk, did, { segment = true } = {}) {
  const text = (value) => (typeof value === 'string' ? value : '')
  const identity = { shop_id: sdk.shop_id, did: text(did), sid: text(sdk.userSeance) }
  if (segment) identity.segment = storiesAbGroup(sdk)
  identity.stream = text(sdk.stream) || DEFAULT_STREAM
  if (storiesTestMode(sdk)) identity.testmode = true
  return identity
}

/** A/B-группа устройства: `A` / `B` (с нативным модулем — группа нативного SDK), иначе `""`. */
export function storiesAbGroup(sdk) {
  let group = ''
  try {
    group = sdk.segments && typeof sdk.segments.getAbGroup === 'function' ? sdk.segments.getAbGroup() : sdk.segment
  } catch (error) {
    group = sdk.segment
  }
  return group === 'A' || group === 'B' ? group : ''
}

/** Тестовый режим попапов v3 (`testmode=true` с `/init`) — он же у сторис v3. */
export function storiesTestMode(sdk) {
  try {
    return !!(sdk._popupsV3 && sdk._popupsV3.testMode === true)
  } catch (error) {
    return false
  }
}

/**
 * Тело события v3: личность (`storiesIdentity`), `event`, `story_id` — числом, если он числовой (иначе
 * как есть), `slide_id` — всегда строкой (у товарных кампаний слайды виртуальные, `39_0`). `fields` —
 * доп. поля события: у `view_time` — `duration` (мс, целое 0–3 600 000) и `progress` (%, целое 0–100).
 */
export function storiesV3EventBody(identity, event, storyId, slideId, fields) {
  const story = typeof storyId === 'string' && /^\d+$/.test(storyId) ? Number(storyId) : storyId
  const body = { ...identity, event, story_id: story, slide_id: String(slideId) }
  if (event === 'view_time') {
    const source = fields || {}
    body.duration = Math.min(Math.max(Math.round(Number(source.duration) || 0), 0), 3600000)
    body.progress = Math.min(Math.max(Math.round(Number(source.progress) || 0), 0), 100)
  }
  return body
}

/**
 * `did` после init SDK: команда встаёт в очередь SDK и выполняется, когда init прошёл (или не
 * удался — тогда сохранённый did или пусто, и сервер ответит ошибкой).
 */
export function storiesDeviceId(sdk) {
  return new Promise((resolve, reject) => {
    const read = () =>
      Promise.resolve()
        .then(() => (typeof sdk.getDeviceId === 'function' ? sdk.getDeviceId() : sdk.deviceId))
        .then((did) => resolve(did || ''), reject)
    if (typeof sdk.push === 'function') sdk.push(read)
    else read()
  })
}

const userAgent = () => `ReactNative ${Platform.OS === 'android' ? 'Android' : 'iOS'} SDK v${version}`

// Без cookie, как и остальные запросы SDK: личность — в параметрах `shop_id` / `did`.
const request = (config) =>
  axios({
    ...config,
    withCredentials: false,
    timeout: REQUEST_TIMEOUT,
    headers: { 'User-Agent': userAgent(), ...(config.headers || {}) },
  })
const send = (config) => request(config).then((response) => response.data)

/**
 * POST JSON на хост v3 (события сторис, ответы опросов): `{ code, data }` с любым HTTP-кодом —
 * разбирает вызывающий. Нет сети или таймаут — ошибка.
 */
export function postStoriesV3(url, body) {
  return request({
    method: 'POST',
    url,
    headers: { 'Content-Type': 'application/json' },
    data: body,
    validateStatus: () => true,
  }).then((response) => ({ code: Number(response && response.status) || 0, data: response ? response.data : undefined }))
}

/**
 * GET на хост v3 (попапы v3): `{ code, data }` с любым HTTP-кодом — разбирает вызывающий. Нет
 * сети или таймаут — ошибка.
 */
export function getApiV3(url, params) {
  return request({ method: 'GET', url, params, validateStatus: () => true }).then((response) => ({
    code: Number(response && response.status) || 0,
    data: response ? response.data : undefined,
  }))
}

/**
 * Ключ `did`, с которым ответ v3 загружен: ленте после загрузки он нужен ещё раз (сохранённые ответы
 * опросов), и второй раз в очередь SDK за ним не ходят. Символ — копируется вместе с ответом
 * (`{ ...response }`), но не мешает его полям.
 */
export const STORIES_V3_DEVICE_ID = Symbol('storiesV3DeviceId')

/** `did` ответа v3 (`STORIES_V3_DEVICE_ID`) или `null`, если ответ пришёл не из fetch-функций v3. */
export function storiesV3ResponseDeviceId(response) {
  const did = response ? response[STORIES_V3_DEVICE_ID] : undefined
  return typeof did === 'string' ? did : null
}

const withDeviceId = (response, did) => ({ ...response, [STORIES_V3_DEVICE_ID]: typeof did === 'string' ? did : '' })

/**
 * События блока, ещё не дошедшие до сервера: `{host}|{code}` → промисы. Лента ждёт их, прежде чем
 * грузиться: правила блока («Просмотрен слайд сторис») считает сервер по событиям, и повторный показ
 * сразу после просмотра (онбординг) иначе получил бы ленту, которая ещё не знает о последнем `view`.
 */
const pendingEvents = new Map()
const eventsKey = (host, code) => `${host}|${code}`

function rememberEvent(host, code, sent) {
  const key = eventsKey(host, code)
  const set = pendingEvents.get(key) || new Set()
  pendingEvents.set(key, set)
  set.add(sent)
  const forget = () => {
    set.delete(sent)
    if (set.size === 0 && pendingEvents.get(key) === set) pendingEvents.delete(key)
  }
  sent.then(forget, forget)
  return sent
}

/** Все события блока, отправленные к этому моменту, ушли (успешно или нет; у запроса свой таймаут). */
export function storiesV3EventsSettled(code, host = domain) {
  const set = pendingEvents.get(eventsKey(host, code))
  if (!set || set.size === 0) return Promise.resolve()
  return Promise.all(Array.from(set, (sent) => sent.catch(() => {}))).then(() => {})
}

/**
 * Параметр ленты: SDK знает кампании-ссылки (DEV-4942). Без него сервер их не отдаёт — SDK, выпущенные
 * раньше, ждут слайды у каждой кампании.
 */
export const STORIES_V3_FEED_PARAMS = Object.freeze({ campaign_types: 'link' })

/**
 * Лента блока из v3 (с кампаниями-ссылками, `STORIES_V3_FEED_PARAMS`); в ответе — `did`, с которым её загрузили (`storiesV3ResponseDeviceId`). Сначала
 * ждёт неотправленные события блока (`storiesV3EventsSettled`).
 */
export async function fetchStoriesFeedV3(sdk, code, host = domain) {
  await storiesV3EventsSettled(code, host)
  const did = await storiesDeviceId(sdk)
  const params = { ...storiesIdentity(sdk, did), ...STORIES_V3_FEED_PARAMS }
  const data = await send({ method: 'GET', url: storiesV3FeedUrl(host, code), params })
  return withDeviceId(unwrapStoriesV3(data), did)
}

/**
 * Кампания по ссылке «Поделиться» (`link` из `parseStoriesShareLink`): `start_position` в ответе
 * указывает на слайд ссылки. Нет кампании, она выключена или ею нельзя делиться — 404, ошибка.
 */
export async function fetchSharedStoryV3(sdk, link, host = domain) {
  const did = await storiesDeviceId(sdk)
  const params = storiesIdentity(sdk, did)
  if (link.slideId) params.slide_id = link.slideId
  const data = await send({ method: 'GET', url: storiesV3StoryUrl(host, link.code, link.storyId), params })
  return withDeviceId(unwrapStoriesV3(data), did)
}

/**
 * Папка «Сохранённые» (DEV-4937): `GET …/{code}/saved` с теми же параметрами, что у ленты; ответ — в
 * формате ленты, последние сохранённые первыми. Сначала ждёт неотправленные события блока: только что
 * нажатое «Сохранить» должно попасть в папку.
 */
export async function fetchSavedStoriesV3(sdk, code, host = domain) {
  await storiesV3EventsSettled(code, host)
  const did = await storiesDeviceId(sdk)
  const data = await send({ method: 'GET', url: storiesV3SavedUrl(host, code), params: storiesIdentity(sdk, did) })
  return withDeviceId(unwrapStoriesV3(data), did)
}

/**
 * Событие сторис в v3: `view`, `click`, `share`, `shared_open`, `preview_click`, `complete`, `close`,
 * `view_time` (`fields`: `duration`, `progress`), `like`, `dislike`, `unlike`, `favorite`, `unfavorite`.
 */
export function trackStoriesV3(sdk, code, event, storyId, slideId, host = domain, fields) {
  return rememberEvent(
    host,
    code,
    storiesDeviceId(sdk).then((did) =>
      postStoriesV3(storiesV3EventsUrl(host, code), storiesV3EventBody(storiesIdentity(sdk, did), event, storyId, slideId, fields)),
    ),
  ).then(() => {})
}

/** Ответ на виджет слайда: `POST …/{code}/widget_answers` (DEV-4962). */
export const storiesV3WidgetAnswersUrl = (host, code) => `${base(host, code)}/widget_answers`

const widgetError = (message, code, payload) => Object.assign(new Error(message), { code, payload: payload || null })

/**
 * Тело ответа на виджет: личность (`storiesIdentity`, с `segment`), `story_id`, `slide_id` строками,
 * `widget_id` (`uniqid`) и ответ — `option_ids` / `value` / `text`, что прислал вид; пустые не уходят.
 */
export function storiesV3WidgetAnswerBody(identity, storyId, slideId, widgetId, params) {
  const body = { ...identity, story_id: String(storyId), slide_id: String(slideId), widget_id: String(widgetId) }
  ;['option_ids', 'value', 'text'].forEach((key) => {
    const value = params ? params[key] : undefined
    if (value !== undefined && value !== null) body[key] = value
  })
  return body
}

/**
 * Ответ POST (`{ code, data }`) → `payload` или ошибка с `code` (HTTP; `-1` — нет сети) и `payload` ответа
 * сервера: у `409` с ответом, который менять нельзя, там прежний ответ.
 */
export function storiesV3WidgetPayload(reply) {
  const code = reply ? Number(reply.code) || 0 : 0
  let data = reply ? reply.data : undefined
  if (typeof data === 'string') {
    try {
      data = JSON.parse(data)
    } catch (error) {
      data = undefined
    }
  }
  const json = data && typeof data === 'object' && !Array.isArray(data) ? data : null
  const payload = json && json.payload && typeof json.payload === 'object' ? json.payload : null
  if (code < 200 || code >= 300) throw widgetError((json && json.message) || `HTTP ${code}`, code, payload)
  if (!json || json.status !== 'success' || !payload) throw widgetError((json && json.message) || 'unexpected widget answer response', code, payload)
  return payload
}

/**
 * Транспорт виджетов блока `code` на хосте v3: `answerWidget(storyId, slideId, widgetId, params)` →
 * `payload` (`{ answer, score?, widget_score?, results?, goto_slide_id? }`). Ответ — среди событий блока
 * (`storiesV3EventsSettled`): лента, загруженная сразу после него, уже знает ответ.
 */
export function createStoriesWidgetsApi(sdk, code, host = domain) {
  return {
    answerWidget: (storyId, slideId, widgetId, params) =>
      rememberEvent(
        host,
        code,
        storiesDeviceId(sdk)
          .then((did) => {
            if (!did) throw widgetError('no did', -1)
            const body = storiesV3WidgetAnswerBody(storiesIdentity(sdk, did), storyId, slideId, widgetId, params)
            return postStoriesV3(storiesV3WidgetAnswersUrl(host, code), body).catch((error) => {
              throw widgetError((error && error.message) || 'network error', -1)
            })
          })
          .then(storiesV3WidgetPayload),
      ),
  }
}
