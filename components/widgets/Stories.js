import React, { forwardRef, useCallback, useEffect, useImperativeHandle, useMemo, useRef, useState } from 'react'
import { Linking, Platform } from 'react-native'
import { awaitInstance, isAmbiguousDefault } from '../../lib/facade/facade'
import { getViewedSlides, markSlideAsViewed } from '../../lib/stories/storage'
import { registerOverlayLayer } from '../Popup/overlayLayers'
import { loadStorySoundMuted } from '../design-system/storyNative'
import StoriesBar from '../design-system/StoriesBar'
import { storyCoverVideoUri } from '../design-system/StoryCover'
import StoryViewer from '../design-system/StoryViewer'
import {
  isLinkCampaign,
  isTrackableId,
  playableStories,
  storyCampaignLink,
  storyLinkSlideId,
  slideProduct,
  storyButtonTarget,
  storyGameCode,
  storyCoverRing,
  storyIndexForId,
  storyLink,
  storyLinkStartIndex,
  withSlideSeen,
  withoutProps,
} from '../design-system/storySupport'
import { orderViewedStories, viewedStoryIds } from '../design-system/storyPlayerBehavior'
import { attachStoriesShowHost, registerOpenStoriesViewer, requestStoriesShow } from './storiesShow'
import { loadStoryPollAnswers, storyPollStorageKeys } from '../design-system/storyPollSupport'
import { storyWidgetPreviousAnswer, storyWidgetStorageKeys } from '../design-system/storyWidgetSupport'
import {
  fetchSavedStoriesV3,
  fetchStoriesFeedV3,
  nextStoryReaction,
  resolveStoriesApiV3Domain,
  storiesSavedCount,
  storiesSavedFolderShown,
  storyPlayerActions,
  storiesV3Settings,
  storyFavoriteEvent,
  storyReactionEvent,
  storyReactionOf,
  setStoriesApiV3Domain,
  storiesApiV3Domain,
  storiesDeviceId,
  storiesV3ResponseDeviceId,
  trackStoriesV3,
} from './storiesApiV3'
import { handleStoriesLink } from './storiesLink'
import { createStoriesPollsApi, withStoryPollAnswerEvents } from './storiesPollsApi'
import { createStoriesWidgetsApi } from './storiesApiV3'
import { emitStoriesEvent } from '../../lib/sdkEvents'
import { gamesAvailable, openGame } from '../../lib/games'
import { PERSONALIZATION_ICONS } from '../../constants/icons.constants'
import { STORY_ACTION_ACTIVE_COLOR, storyActionColor } from '../design-system/StoryActions'

/**
 * Stories — сторис V2 с данными SDK: лента обложек и полноэкранный просмотр. Виджет сам ходит
 * в `getStories(code)`, трекает показы и нажатия и помнит, что пользователь уже посмотрел.
 * Номера правил (A1…D) — общие правила сторис V2 для всех четырёх SDK.
 *
 * Паттерн Stories из Figma (страница 1:32): «блок сторис по коду». Визуальный слой — StoriesBar и
 * StoryViewer кита. Прежние сторис (`@personaClick/react-native-sdk/stories`) не затронуты.
 *
 * Инстанс SDK: `sdk` явно, иначе `shopId` выбирает магазин при нескольких зарегистрированных;
 * без него берётся единственный (резолв — `awaitInstance` фасада). Несколько магазинов без
 * `shopId`, нет `code`, ошибка загрузки или 15 с без ответа — `onError`, и блок прячется (D).
 * Пока блок грузится — четыре скелетона; пустой блок — ничего. `reload()` грузит заново.
 *
 * Просмотренность (A1–A3): слайд виден, когда стал текущим; список виденных слайдов хранится по
 * магазину (`lib/stories/storage`, тот же, что у прежних сторис) и переживает перезапуск.
 * Сторис просмотрена, если так сказал сервер или видны все её слайды. Кольцо обложки — по A5.
 *
 * Трекинг (A6): `view` — на каждый показанный слайд, `click` — на кнопку, товар (карточку,
 * кнопку товара, товар карусели) и копирование промокода (плашка цены и текст-блок); не на
 * открытие шторки. Id не целые (динамические товарные слайды `39_0`) не трекаются. Источник
 * `stories` с кодом блока (`trackSource`, 48 ч) ставится на каждый показ и клик.
 *
 * API v3 (`apiV3Domain` виджета, не задан — глобальный `PersonalizationStories.apiV3Domain`;
 * у каждого виджета своё, соседние независимы): лента и события — на этот хост
 * (`storiesApiV3`), события и у виртуальных слайдов товарных кампаний; в ленте есть ссылки
 * «Поделиться» — кнопка в шапке просмотра и событие `share` на нажатие. Хост берётся на загрузке
 * блока: события уходят туда же, откуда пришла лента. Не задан — всё как раньше.
 * `shareUrlTransform` — ссылка для окна «Поделиться» из ссылки слайда (событие `share` то же).
 * Опросы на слайдах (элемент `poll`) — тоже только в v3: просмотру уходит транспорт опросов на тот
 * же хост (`storiesPollsApi`) или `pollTransport` хоста; без v3 опросы не рисуются. Виджеты слайдов
 * свободной раскладки (элемент `widget`, DEV-4962) — тоже: ответ `POST …/widget_answers` на хост ленты
 * (`createStoriesWidgetsApi`) или `widgetTransport` хоста; принятый новый ответ — слушателям SdkEvents
 * (`widget_answer`: `widget_type`, `widget_id`, `option_ids`, `value`, `text`, `score`), `widget_score`
 * ответа (и прежнего ответа `409`) — в кампанию.
 *
 * Сторис из ленты v3 ведут себя как в JS SDK: сторис открывается на `start_position` ленты, а после
 * показа в этом сеансе — на слайде, где из неё ушли (досмотренная — с начала); кольцо — по `viewed`
 * ленты, а в этом сеансе ещё и после ухода из сторис вперёд (R8); виденные слайды на устройство не
 * пишутся. `view` — и на перезапуске слайда (F4); `click` — только кнопка, шапка и товар, копирование
 * промокода — без события (E1); кнопка без ссылки — только `click` (R5); нажатие на шапку `header` —
 * `click` и её ссылка (R1).
 *
 * Нажатия (D): просмотр закрывается, потом `onElementPress(element)` (уведомление, как у прежних
 * сторис) и переход: кнопка → `onLinkClick(url)`, если задан, иначе системный обработчик; товар →
 * `onProductClick(product)`, если задан, иначе его ссылка. Кнопка товарного слайда без ссылки
 * ведёт на товар (C11).
 *
 * События плеера (DEV-4921, как JS SDK): `preview_click` — открытие кампании тапом по обложке или
 * через ref / show() (не по ссылке: там `shared_open`), со слайда, с которого она открылась; `complete` —
 * кончился последний слайд кампании (не свайп к следующей); `close` — просмотр закрыт крестиком,
 * свайпом, «назад» или концом ленты, со слайдом на экране; `view_time` (только лента v3) — ушли со
 * слайда, с `duration` (мс) и `progress` (%); `like` / `dislike` / `unlike`, `favorite` / `unfavorite` —
 * `setReaction()` / `setFavorite()` ref. Старое API получает только `view` и `click`; слушатели SdkEvents —
 * всё.
 *
 * Кнопки плеера и «Сохранённые» (DEV-4937, лента v3): тема блока включает «Нравится», «Не нравится»,
 * «Сохранить» (`like_button` / `dislike_button` / `save_button`, цвета `action_color` /
 * `action_active_color`); нажатие меняет `reaction` / `favorite` кампании сразу и шлёт событие, как
 * `setReaction()` / `setFavorite()`. При `save_button` и `saved_count > 0` в конце ленты — папка
 * «Сохранённые» (`savedLabel`): `GET …/saved`, кампании — в том же просмотре; `saved_count` после
 * «Сохранить» меняется локально. `pinned` (закреплена правилами блока) — другое: кольцо и звезда обложки.
 *
 * Кампании-ссылки (DEV-4942, лента v3 с `campaign_types=link`): слайдов нет; без ссылки для платформы
 * (`link_ios` / `link_android`, иначе `link`) кампания не показывается. Тап по обложке — `link_open`
 * слушателям, `preview_click` / `view` / `click` (`{story_id}_0`) на сервер и переход, как у кнопки
 * слайда (`onLinkClick`); просмотр не открывается и при листании, открытии через ref и show() их
 * пропускает.
 *
 * Поведение плеера из темы (DEV-4951, лента v3): `close_swipe` — направление свайпа закрытия,
 * `slow_network_video` — постер вместо видео на медленной сети (см. StoryViewer), `viewed_order: end` —
 * закреплённые первыми, затем непросмотренные, затем просмотренные; перестановка при загрузке и после
 * закрытия просмотра.
 *
 * Управление (B8, F11): ref — `open(index)`, `openStory(id)`, `pause()`, `resume()`, `reload()`,
 * `setReaction(storyId, reaction)`, `setFavorite(storyId, favorite)`.
 * Открытие до загрузки ждёт её, при открытом просмотре — листает к сторис в нём; `pause()` и
 * `resume()` без открытого просмотра ничего не делают. `bar={false}` — без ленты, только просмотр
 * по ref. Статический `PersonalizationStories.show()` показывает блок без виджета через
 * `<SdkPopupOverlay>` (см. ui.d.ts).
 *
 * Лента API v3 включается явно — `apiV3Domain` виджета или глобальный
 * `PersonalizationStories.apiV3Domain`; без него всё как раньше. Ссылки «Поделиться» —
 * `PersonalizationStories.handleLink(url)`.
 *
 * @param {object} props см. PersonalizationStoriesV3Props в ui.d.ts
 */
function Stories(
  {
    code,
    sdk: sdkProp,
    shopId,
    bar = true,
    onLinkClick,
    onProductClick,
    onElementPress,
    onError,
    onViewerClose,
    promoCaption,
    promoCopiedText,
    productButtonText,
    showProductsText,
    hideProductsText,
    retryText,
    closeLabel,
    shareLabel,
    soundOnLabel,
    soundOffLabel,
    insets,
    renderIcon,
    contentContainerStyle,
    style,
    apiV3Domain,
    shareUrlTransform,
    pollTransport,
    widgetTransport,
    pollReanswerText,
    pollSubmitText,
    pollErrorText,
    likeLabel,
    dislikeLabel,
    saveLabel,
    savedLabel = 'Saved',
    // Внутреннее, для handleLink: ответ v3 уже загружен (`{ response, host }`), блок не грузится.
    preloaded,
  },
  ref,
) {
  const callbacks = useRef({})
  callbacks.current = { onLinkClick, onProductClick, onElementPress, onError, onViewerClose }
  const report = useCallback((error) => callbacks.current.onError && callbacks.current.onError(error), [])

  const [resolvedSdk, setResolvedSdk] = useState(sdkProp ?? null)
  const [ambiguous, setAmbiguous] = useState(false)
  useEffect(() => {
    setAmbiguous(false)
    if (sdkProp) {
      setResolvedSdk(sdkProp)
      return undefined
    }
    if (isAmbiguousDefault(shopId ?? null)) {
      setAmbiguous(true)
      report(new Error('PersonalizationStories: several shops are registered — pass shopId or sdk.'))
      return undefined
    }
    return awaitInstance(shopId ?? null, (instance) => setResolvedSdk(instance))
  }, [sdkProp, shopId, report])
  const sdk = sdkProp ?? resolvedSdk
  const shop = sdk?.shop_id

  const [stories, setStories] = useState(null)
  const storiesRef = useRef(null)
  storiesRef.current = stories
  // Папка «Сохранённые» (DEV-4937): `saved_count` ленты, после «Сохранить» — ±1 локально; открытая
  // папка — её кампании в просмотре вместо ленты (`folder`), до закрытия просмотра.
  const [savedCount, setSavedCount] = useState(0)
  const [folder, setFolder] = useState(null)
  const folderRef = useRef(null)
  folderRef.current = folder
  const [seen, setSeen] = useState({})
  const [hostPaused, setHostPaused] = useState(false)
  // Открыта игра с кнопки слайда (DEV-4968): плеер на паузе, пока её не закроют.
  const [gamePaused, setGamePaused] = useState(false)
  const [generation, setGeneration] = useState(0)
  const [failed, setFailed] = useState(false)

  // Открытый просмотр: `{ index, request, slide? }` или `null`. `request` растёт на каждое открытие —
  // так открытие при открытом просмотре листает к сторис, даже если индекс тот же (F11). `slide` —
  // открыть сразу этот слайд (по ссылке). Ref — чтобы `pause()` сразу после `open()` видел
  // просмотр, не дожидаясь рендера.
  const [opened, setOpened] = useState(null)
  const openedRef = useRef(null)
  const requests = useRef(0)
  // Открытие кампании (не по ссылке) ждёт первого показанного слайда: с него уходит `preview_click`.
  const opening = useRef(false)
  // Слайд на экране: `{ story, slide }` — для `close` и реакций.
  const onScreen = useRef(null)
  const showViewer = useCallback((index, slide, shared = false) => {
    const next = index === null ? null : { index, request: ++requests.current, slide }
    openedRef.current = next
    opening.current = next !== null && !shared
    if (next === null) {
      onScreen.current = null
      // Закрытие возвращает ленту: реакции, сохранения и просмотры папки уже в её кампаниях.
      folderRef.current = null
      setFolder(null)
    }
    setOpened(next)
    // Пауза хоста — только у открытого просмотра: следующее открытие начинается без неё (F11).
    if (next === null) setHostPaused(false)
  }, [])

  // Новый код (или reload) — просмотр закрывается, блок грузится заново.
  useEffect(() => {
    showViewer(null)
    setStories(null)
    setSeen({})
    setFailed(false)
    if (!code) {
      setFailed(true)
      report(new Error('PersonalizationStories: code is required.'))
    }
  }, [code, generation, report, showViewer])

  // Инстанс и код есть — грузим блок (v3 или старое API), затем виденные слайды по магазину (A2).
  // Ответ на прежний код отбрасывается. Хост v3, откуда пришёл блок, — для событий. У ленты v3 —
  // ещё did устройства и сохранённые ответы опросов (P1): карточки рисуются сразу отвеченными.
  const v3Host = useRef(null)
  // Настройки темы блока из ленты v3 (`storiesV3Settings`): кнопки плеера, свайп закрытия, медленная
  // сеть, порядок просмотренных.
  const feedSettings = useRef(storiesV3Settings(null))
  const [pollDeviceId, setPollDeviceId] = useState('')
  // Сторис v3 (R8): слайд, на котором из сторис ушли в этом сеансе, и сторис, из которых ушли вперёд.
  const positions = useRef({})
  const [leftForward, setLeftForward] = useState(EMPTY_IDS)
  const leftForwardRef = useRef(leftForward)
  leftForwardRef.current = leftForward
  // Порядок просмотренных (`viewed_order: end`, DEV-4951): id просмотренных при прошлой перестановке.
  const viewedBefore = useRef(null)
  const ownHost = resolveStoriesApiV3Domain(apiV3Domain)
  useEffect(() => {
    if (!sdk || !code) return undefined
    let alive = true
    const host = preloaded ? preloaded.host : ownHost
    Promise.resolve()
      .then(() => {
        if (preloaded) return preloaded.response
        return host ? fetchStoriesFeedV3(sdk, code, host) : sdk.getStories(code)
      })
      .then(async (response) => {
        // Кампании-ссылки (DEV-4942) — без ссылки для платформы не показываются.
        const list = playableStories(response?.stories, Platform.OS)
        // Виденные слайды с устройства — только у старой ленты: у v3 продолжение считает сервер (R8).
        const entries = host
          ? []
          : await Promise.all(list.map(async (story) => [String(story.id), await getViewedSlides(String(story.id), shop)]))
        let did = ''
        if (host) {
          // `did`, с которым лента загружена, — второй раз в очередь SDK за ним не ходим; сохранённые
          // ответы опросов и виджетов и выбор звука читаются вместе.
          const loaded = storiesV3ResponseDeviceId(response)
          did = loaded !== null ? loaded : await storiesDeviceId(sdk).catch(() => '')
          await Promise.all([
            did && shop
              ? loadStoryPollAnswers([
                  ...storyPollStorageKeys({ shopId: String(shop), did }, list),
                  ...storyWidgetStorageKeys({ shopId: String(shop), did }, list),
                ])
              : null,
            shop ? loadStorySoundMuted(shop) : null,
          ]).catch(() => {})
        }
        if (!alive) return
        v3Host.current = host || null
        feedSettings.current = storiesV3Settings(host ? response?.settings : null)
        const viewed = (story) => story.viewed === true
        const ordered = orderViewedStories(list, feedSettings.current.viewedOrder, viewed)
        viewedBefore.current = viewedStoryIds(ordered, viewed)
        positions.current = {}
        setLeftForward(EMPTY_IDS)
        setPollDeviceId(did || '')
        setSavedCount(host ? storiesSavedCount(response) : 0)
        setSeen(Object.fromEntries(entries.filter(([, ids]) => ids.length > 0)))
        setStories(ordered)
      })
      .catch((error) => {
        if (!alive) return
        setFailed(true)
        report(error)
      })
    return () => {
      alive = false
    }
  }, [sdk, shop, code, generation, report, preloaded, ownHost])

  // Загрузка не дольше 15 с — иначе ошибка, и блок прячется, а не висит скелетоном (D).
  const loading = stories === null && !failed && !ambiguous
  useEffect(() => {
    if (!loading) return undefined
    const timer = setTimeout(() => {
      setFailed(true)
      report(new Error('PersonalizationStories: the stories block did not load in 15 s.'))
    }, LOAD_TIMEOUT)
    return () => clearTimeout(timer)
  }, [loading, code, generation, report])

  // Трекинг не должен ронять интерфейс (A6): источник `stories` — на каждое событие; v3 — любое
  // событие и любые id, старый `track/stories` — только `view` / `click` и только целые id. Слушатели
  // SdkEvents (DEV-4950) получают каждое событие с любым API, как в JS SDK; `params` — только им,
  // `null` — слушателям событие отдаёт вызывающий сам. Промис — событие ушло (или не ушло) на сервер.
  const track = useCallback(
    (kind, story, slide, params) => {
      if (params !== null) emitStoriesEvent(code, kind, story.id, slide.id, params)
      if (!sdk) return Promise.resolve()
      try {
        if (typeof sdk.trackSource === 'function') sdk.trackSource('stories', code)
      } catch (error) {
        // Источник — атрибуция, не причина ронять сторис.
      }
      if (v3Host.current) {
        const host = v3Host.current
        return Promise.resolve()
          .then(() => trackStoriesV3(sdk, code, kind, story.id, slide.id, host, params || undefined))
          .catch(() => {})
      }
      if (kind !== 'view' && kind !== 'click') return Promise.resolve()
      if (!isTrackableId(story.id) || !isTrackableId(slide.id)) return Promise.resolve()
      const call = kind === 'view' ? sdk.trackStoryView : sdk.trackStoryClick
      if (typeof call !== 'function') return Promise.resolve()
      return Promise.resolve()
        .then(() => call.call(sdk, story.id, slide.id, code))
        .catch(() => {})
    },
    [sdk, code],
  )

  // Запись виденного по магазину (A2) — по очереди на сторис: storage читает и пишет весь список.
  const writes = useRef({})
  const markSeen = useCallback(
    (story, slide) => {
      setSeen((current) => withSlideSeen(current, story.id, slide.id))
      if (!shop) return
      const key = String(story.id)
      const previous = writes.current[key] || Promise.resolve()
      writes.current[key] = previous.then(() => markSlideAsViewed(key, String(slide.id), shop)).catch(() => {})
    },
    [shop],
  )

  // Переход после нажатия: сначала просмотр закрывается (D), потом уведомление и ссылка.
  const navigate = useCallback(
    (element, target) => {
      const { onLinkClick: link, onProductClick: product, onElementPress: press, onViewerClose } = callbacks.current
      showViewer(null)
      onViewerClose && onViewerClose()
      press && press(element)
      if (!target) return
      if (target.kind === 'product' && product) {
        product(target.product)
        return
      }
      const url = target.kind === 'link' ? target.url : storyLink(target.product, Platform.OS)
      if (!url) return
      if (link) link(url)
      else Linking.openURL(url).catch((error) => report(error))
    },
    [report, showViewer],
  )

  // Тап по обложке кампании-ссылки (DEV-4942, `followLink` JS SDK): просмотр не открывается. Кампания
  // сразу просмотрена; слушателям — один `link_open` (`url`), на сервер — `preview_click`, `view`,
  // `click` с виртуальным слайдом `{story_id}_0`; переход — после них (не дольше LINK_EVENTS_WAIT), как у
  // кнопки слайда: `onLinkClick(url)`, иначе системный обработчик.
  const followLink = useCallback(
    (story) => {
      const url = storyCampaignLink(story, Platform.OS)
      if (!url) return
      const slide = { id: storyLinkSlideId(story) }
      setStories((current) =>
        current ? current.map((item) => (String(item.id) === String(story.id) ? { ...item, viewed: true } : item)) : current,
      )
      emitStoriesEvent(code, 'click', story.id, slide.id, { url }, 'link_open')
      const sent = Promise.all(['preview_click', 'view', 'click'].map((kind) => track(kind, story, slide, null)))
      let timer = null
      const waited = new Promise((resolve) => {
        timer = setTimeout(resolve, LINK_EVENTS_WAIT)
      })
      Promise.race([sent, waited]).then(() => {
        clearTimeout(timer)
        const { onLinkClick: link } = callbacks.current
        if (link) link(url)
        else Linking.openURL(url).catch((error) => report(error))
      })
    },
    [code, track, report],
  )

  const visible = useMemo(() => (failed || ambiguous ? [] : stories || []), [failed, ambiguous, stories])
  // Кампании просмотра: открытая папка «Сохранённые» или лента.
  const viewerStories = folder || visible
  // Лента пришла из v3 — поведение JS SDK (R1, R2, R4–R9, E1, F4).
  const v3 = stories !== null && !!v3Host.current

  // Транспорт опросов — только у ленты из v3: свой хоста или клиент опросов на хост ленты.
  const pollHost = stories === null ? null : v3Host.current
  // Ответы, принятые сервером, — слушателям SdkEvents (`widget_answer`) с id сторис и слайда ленты.
  const listed = useRef(visible)
  listed.current = viewerStories
  const polls = useMemo(() => {
    if (!pollHost || !sdk) return null
    return withStoryPollAnswerEvents(pollTransport || createStoriesPollsApi(sdk, pollHost), (answer, body) => {
      const story = (listed.current || []).find((item) => String(item.id) === body.source_id)
      const slide = story ? (story.slides || []).find((item) => String(item.id) === body.source_item_id) : null
      emitStoriesEvent(code, 'widget_answer', story ? story.id : body.source_id, slide ? slide.id : body.source_item_id, answer)
    })
  }, [pollHost, sdk, pollTransport, code])
  // Сумма баллов виджетов кампании из ответа сервера — в кампанию (ленту и открытую папку).
  const setWidgetScore = useCallback((storyId, score) => {
    if (typeof score !== 'number' || !Number.isFinite(score)) return
    const update = (current) =>
      current ? current.map((item) => (String(item.id) === String(storyId) ? { ...item, widget_score: score } : item)) : current
    setStories(update)
    if (folderRef.current) {
      folderRef.current = update(folderRef.current)
      setFolder(folderRef.current)
    }
  }, [])
  // Транспорт виджетов (DEV-4962) — тоже только у ленты v3. Прежний ответ (`409`) несёт сумму баллов
  // кампании, как новый, — она тоже в кампанию (как в JS SDK), события нет.
  const widgets = useMemo(() => {
    if (!pollHost || !sdk) return null
    const transport = widgetTransport || createStoriesWidgetsApi(sdk, code, pollHost)
    return {
      ...transport,
      answerWidget: (storyId, slideId, widgetId, params) =>
        new Promise((resolve) => resolve(transport.answerWidget(storyId, slideId, widgetId, params))).catch((error) => {
          const previous = storyWidgetPreviousAnswer(error)
          if (previous) setWidgetScore(storyId, previous.widget_score)
          throw error
        }),
    }
  }, [pollHost, sdk, widgetTransport, code, setWidgetScore])
  // Принятый новый ответ на виджет: слушателям SdkEvents — `widget_answer`, сумма баллов — в кампанию.
  const onWidgetAnswer = useCallback(
    (story, slide, answer, payload) => {
      emitStoriesEvent(code, 'widget_answer', story.id, slide.id, answer)
      setWidgetScore(story.id, payload ? payload.widget_score : undefined)
    },
    [code, setWidgetScore],
  )

  // Открытие по ref до загрузки ждёт её (B8, F11); при открытом просмотре листает к сторис в нём
  // (F11). Открывать нечего — показ кончился (внутренний `onViewerClose` для show()); у show()
  // пустой блок ещё и ошибка (F12).
  const pendingOpen = useRef(null)
  const openAt = useCallback(
    (resolveIndex, { reportEmpty = false, shared = false } = {}) => {
      if (failed || ambiguous) {
        callbacks.current.onViewerClose && callbacks.current.onViewerClose()
        return
      }
      if (stories === null) {
        pendingOpen.current = { resolveIndex, reportEmpty, shared }
        return
      }
      // Открыта папка «Сохранённые» — открытие листает внутри неё.
      const list = folderRef.current || visible
      const index = resolveIndex(list)
      if (index >= 0 && index < list.length && shared) {
        // По ссылке: слайд ссылки, если он есть в сторис, иначе `start_position` из ответа — в
        // обход A4; `shared_open` один раз, со слайда, с которого начали.
        const story = visible[index]
        const slide = storyLinkStartIndex(story, preloaded ? preloaded.slideId : null)
        showViewer(index, slide, true)
        track('shared_open', story, story.slides[slide])
        return
      }
      if (index >= 0 && index < list.length) {
        showViewer(index)
        return
      }
      if (reportEmpty && visible.length === 0) report(new Error('PersonalizationStories: the stories block is empty.'))
      callbacks.current.onViewerClose && callbacks.current.onViewerClose()
    },
    [failed, ambiguous, stories, visible, showViewer, report, track, preloaded],
  )
  useEffect(() => {
    if (stories === null || !pendingOpen.current) return
    const { resolveIndex, reportEmpty, shared } = pendingOpen.current
    pendingOpen.current = null
    openAt(resolveIndex, { reportEmpty, shared })
  }, [stories, openAt])
  // Блок не загрузился, пока ждали открытия, — показ кончился.
  useEffect(() => {
    if ((failed || ambiguous) && pendingOpen.current) {
      pendingOpen.current = null
      callbacks.current.onViewerClose && callbacks.current.onViewerClose()
    }
  }, [failed, ambiguous])

  // Папка «Сохранённые» в конце ленты: кнопка «Сохранить» в теме и есть сохранённые; не у кампании по ссылке.
  const savedShown = v3 && !preloaded && storiesSavedFolderShown(feedSettings.current, savedCount)
  const items = useMemo(
    () =>
      visible.map((story) => ({
        id: story.id,
        title: story.name || '',
        source: story.avatar ? { uri: story.avatar } : undefined,
        // Видео-превью (DEV-4943) — только у ленты v3; `avatar` — его постер.
        video: v3 ? storyCoverVideoUri(story.avatar_video) || undefined : undefined,
        // v3 (R8): просмотрена — по `viewed` ленты или после ухода из неё вперёд в этом сеансе.
        ...(v3
          ? storyCoverRing({ ...story, viewed: story.viewed === true || leftForward.has(String(story.id)) }, EMPTY_SEEN_IDS)
          : storyCoverRing(story, seen[String(story.id)])),
      })),
    [visible, seen, v3, leftForward],
  )
  const barItems = useMemo(
    () =>
      savedShown
        ? [
            ...items,
            {
              id: SAVED_FOLDER_ID,
              title: savedLabel,
              icon: PERSONALIZATION_ICONS.bookmarkFill,
              iconColor: storyActionColor(feedSettings.current.actionActiveColor, STORY_ACTION_ACTIVE_COLOR),
              state: 'viewed',
            },
          ]
        : items,
    [items, savedShown, savedLabel],
  )

  // Папка «Сохранённые»: `GET …/saved`, кампании — в тот же просмотр. Пустая — папка уходит из ленты.
  // Пока она грузилась, открыли сторис или папку ещё раз — пришедший ответ открытое не подменяет.
  const savedRequests = useRef(0)
  const openSaved = useCallback(() => {
    const host = v3Host.current
    if (!host || !sdk) return
    const request = ++savedRequests.current
    const opens = requests.current
    fetchSavedStoriesV3(sdk, code, host).then(
      (response) => {
        if (v3Host.current !== host || request !== savedRequests.current) return
        const list = playableStories(response && response.stories, Platform.OS)
        if (list.length === 0) {
          setSavedCount(0)
          return
        }
        if (requests.current !== opens || openedRef.current !== null) return
        folderRef.current = list
        setFolder(list)
        showViewer(0)
      },
      () => {
        // Как в JS SDK: папка не открылась — лента остаётся как есть.
      },
    )
  }, [sdk, code, showViewer])

  // Закрытие просмотра: `close` со слайдом на экране (его даёт просмотр; закрыли извне — последний
  // показанный), потом хост.
  const closeViewer = useCallback(
    (story, slide) => {
      const shown = story && slide ? { story, slide } : onScreen.current
      if (shown && openedRef.current) track('close', shown.story, shown.slide)
      showViewer(null)
      callbacks.current.onViewerClose && callbacks.current.onViewerClose()
    },
    [showViewer, track],
  )

  // Реакция и избранное кампании (DEV-4921): локальное состояние кампании и событие со слайда на экране
  // (не открыта — со слайда, с которого она откроется). Нет такой кампании — `false`. Кампания меняется
  // и в ленте, и в открытой папке «Сохранённые» (так изменения папки переходят в ленту); смена
  // `favorite` — ±1 к `saved_count`, папка появляется и исчезает без перезапроса ленты (DEV-4937).
  const findStory = useCallback((id) => {
    const same = (item) => String(item.id) === String(id)
    return (folderRef.current || []).find(same) || (storiesRef.current || []).find(same) || null
  }, [])
  const setStoryState = useCallback(
    (id, patch, event) => {
      const same = (item) => String(item.id) === String(id)
      const story = findStory(id)
      const slide = story ? storyActionSlide(story, onScreen.current, positions.current) : null
      if (!slide) return false
      const update = (current) => (current ? current.map((item) => (same(item) ? { ...item, ...patch } : item)) : current)
      setStories(update)
      if (folderRef.current) {
        folderRef.current = update(folderRef.current)
        setFolder(folderRef.current)
      }
      if (typeof patch.favorite === 'boolean' && patch.favorite !== !!story.favorite) {
        setSavedCount((count) => Math.max(0, count + (patch.favorite ? 1 : -1)))
      }
      track(event, story, slide)
      return true
    },
    [track, findStory],
  )

  // Ручка хоста — после `setStoryState`: массив зависимостей читается при отрисовке.
  useImperativeHandle(
    ref,
    () => ({
      open: (index = 0) => openAt(() => Math.floor(Number(index) || 0)),
      openStory: (id) => openAt((list) => storyIndexForId(list, id)),
      // Без открытого просмотра пауза и продолжение ничего не делают (F11).
      pause: () => {
        if (openedRef.current) setHostPaused(true)
      },
      resume: () => setHostPaused(false),
      reload: () => setGeneration((value) => value + 1),
      // Внутреннее, для show() (F12): неизвестная или не заданная сторис — первая, пустой блок — onError.
      showFrom: (id) => openAt((list) => storyIndexForId(list, id, true), { reportEmpty: true }),
      // Внутреннее, для handleLink: первая сторис ответа со слайда ссылки.
      showShared: () => openAt((list) => (list.length > 0 ? 0 : -1), { reportEmpty: true, shared: true }),
      // Реакция: `like`, `dislike` или `null` — снять (`unlike`).
      setReaction: (id, reaction) => {
        const value = storyReactionOf(reaction)
        return setStoryState(id, { reaction: value }, storyReactionEvent(value))
      },
      setFavorite: (id, favorite) => setStoryState(id, { favorite: !!favorite }, storyFavoriteEvent(!!favorite)),
    }),
    [openAt, setStoryState],
  )

  // Кнопка плеера (DEV-4937): «Сохранить» переключает `favorite`, реакция — `nextStoryReaction`.
  const onAction = useCallback(
    (story, slide, action) => {
      const current = findStory(story.id) || story
      if (action === 'save') {
        const favorite = !current.favorite
        setStoryState(story.id, { favorite }, storyFavoriteEvent(favorite))
        return
      }
      const reaction = nextStoryReaction(current.reaction, action)
      setStoryState(story.id, { reaction }, storyReactionEvent(reaction))
    },
    [findStory, setStoryState],
  )

  // Просмотр закрыт (`viewed_order: end`): просмотренные — в конец ленты, только что просмотренные — в
  // самый конец; пока просмотр открыт, порядок не меняется.
  const closed = opened === null
  useEffect(() => {
    if (!closed || feedSettings.current.viewedOrder !== 'end') return
    setStories((current) => {
      if (!current) return current
      const viewed = (story) => story.viewed === true || leftForwardRef.current.has(String(story.id))
      const ordered = orderViewedStories(current, 'end', viewed, viewedBefore.current)
      viewedBefore.current = viewedStoryIds(ordered, viewed)
      return ordered
    })
  }, [closed])

  // Открытый просмотр на учёте: открытие по ссылке закрывает его перед показом своей кампании.
  const viewerOpen = opened !== null
  useEffect(() => {
    if (!viewerOpen) return undefined
    return registerOpenStoriesViewer(closeViewer)
  }, [viewerOpen, closeViewer])

  if (failed || ambiguous || (stories !== null && visible.length === 0)) return null

  return (
    <>
      {bar ? (
        <StoriesBar
          stories={barItems}
          loading={stories === null}
          onStoryPress={(_, index) => {
            if (index >= visible.length) openSaved()
            else if (isLinkCampaign(visible[index])) followLink(visible[index])
            else showViewer(index)
          }}
          renderIcon={renderIcon}
          videoPaused={opened !== null}
          contentContainerStyle={contentContainerStyle}
          style={style}
        />
      ) : null}
      <StoryViewer
        visible={opened !== null}
        stories={viewerStories}
        seen={v3 ? EMPTY_SEEN_MAP : seen}
        initialStoryIndex={opened ? opened.index : 0}
        initialSlideIndex={opened ? opened.slide : undefined}
        openRequest={opened ? opened.request : 0}
        paused={hostPaused || gamePaused}
        onClose={closeViewer}
        onSlideView={(story, slide) => {
          onScreen.current = { story, slide }
          // Кампанию открыли (не по ссылке) — `preview_click` с её первого показанного слайда, до `view`.
          if (opening.current) {
            opening.current = false
            track('preview_click', story, slide)
          }
          if (v3) {
            const index = (story.slides || []).indexOf(slide)
            if (index >= 0) positions.current[String(story.id)] = index
          } else {
            markSeen(story, slide)
          }
          track('view', story, slide)
        }}
        onSlideRestart={v3 ? (story, slide) => track('view', story, slide) : undefined}
        onStoryLeave={(story, completed) => {
          // Досмотр — кончился последний слайд (таймер или «вперёд»); свайп к следующей — нет.
          const slides = story.slides || []
          if (completed && slides.length > 0) track('complete', story, slides[slides.length - 1])
          if (!v3) return
          const id = String(story.id)
          if (completed) positions.current[id] = 0
          setLeftForward((current) => (current.has(id) ? current : new Set([...current, id])))
        }}
        onSlideTime={v3 ? (story, slide, duration, progress) => track('view_time', story, slide, { duration, progress }) : undefined}
        onHeaderPress={
          v3
            ? (story, slide, header) => {
                const target = storyButtonTarget(header, null, Platform.OS)
                track('click', story, slide, storyClickParams(target))
                if (!target) {
                  callbacks.current.onElementPress && callbacks.current.onElementPress(header)
                  return
                }
                navigate(header, target)
              }
            : undefined
        }
        v3={v3}
        positions={positions.current}
        onButtonPress={(story, slide, button) => {
          // Кнопка без ссылки у сторис v3 никуда не ведёт, как в JS SDK (R5): товар слайда не открывает.
          const target = storyButtonTarget(button, v3 ? null : slideProduct(slide), Platform.OS)
          // Кнопка «Игра» ленты v3 (DEV-4968, `gameButtonClick` JS SDK): пауза, клик (с запасной
          // ссылкой, если есть), игра поверх плеера; закрыли — плеер продолжает. Без
          // react-native-webview кнопка работает как запасная ссылка.
          const game = v3 && sdk ? storyGameCode(button) : null
          if (game && gamesAvailable()) {
            track('click', story, slide, storyClickParams(target))
            setGamePaused(true)
            openGame(sdk, game, {
              source: 'story',
              sourceId: story.id,
              apiHost: v3Host.current,
              onClose: () => setGamePaused(false),
            }).then((opened) => {
              if (!opened) setGamePaused(false)
            })
            return
          }
          track('click', story, slide, storyClickParams(target))
          // Кнопке некуда вести — просмотр остаётся открытым, хосту только уведомление.
          if (!target) {
            callbacks.current.onElementPress && callbacks.current.onElementPress(button)
            return
          }
          navigate(button, target)
        }}
        onProductPress={(story, slide, product, element) => {
          track('click', story, slide, storyClickParams({ kind: 'product', product }))
          navigate(element || { type: 'product', item: product }, { kind: 'product', product })
        }}
        onPromoCopied={(story, slide, promo, element) => {
          // Копирование промокода у сторис v3 событий не шлёт, как в JS SDK (E1).
          if (!v3) track('click', story, slide)
          callbacks.current.onElementPress && callbacks.current.onElementPress(element)
        }}
        onShare={(story, slide) => track('share', story, slide)}
        actions={v3 ? storyPlayerActions(feedSettings.current) : undefined}
        actionColor={feedSettings.current.actionColor}
        actionActiveColor={feedSettings.current.actionActiveColor}
        onAction={onAction}
        closeSwipe={v3 ? feedSettings.current.closeSwipe : undefined}
        slowNetworkVideo={v3 ? feedSettings.current.slowNetworkVideo : undefined}
        likeLabel={likeLabel}
        dislikeLabel={dislikeLabel}
        saveLabel={saveLabel}
        shareUrlTransform={shareUrlTransform}
        pollTransport={polls}
        widgetTransport={widgets}
        onWidgetAnswer={onWidgetAnswer}
        pollShopId={shop || ''}
        pollDeviceId={pollDeviceId}
        pollReanswerText={pollReanswerText}
        pollSubmitText={pollSubmitText}
        pollErrorText={pollErrorText}
        productButtonText={productButtonText}
        promoCaption={promoCaption}
        promoCopiedText={promoCopiedText}
        showProductsText={showProductsText}
        hideProductsText={hideProductsText}
        retryText={retryText}
        closeLabel={closeLabel}
        shareLabel={shareLabel}
        soundOnLabel={soundOnLabel}
        soundOffLabel={soundOffLabel}
        insets={insets}
        renderIcon={renderIcon}
      />
    </>
  )
}

/**
 * Слайд события реакции / избранного (DEV-4921): на экране, если кампания открыта (`onScreen`), иначе
 * тот, с которого она откроется: где из неё ушли в этом сеансе (`positions`, v3), `start_position`,
 * первый.
 */
export function storyActionSlide(story, onScreen, positions) {
  const slides = (story && story.slides) || []
  if (onScreen && onScreen.story && String(onScreen.story.id) === String(story.id) && onScreen.slide) return onScreen.slide
  const position = positions ? positions[String(story.id)] : undefined
  if (Number.isInteger(position) && slides[position]) return slides[position]
  const start = Number(story.start_position)
  if (Number.isInteger(start) && slides[start]) return slides[start]
  return slides[0] || null
}

/**
 * `params` события `click` для слушателей SdkEvents: `url`, по которому идёт переход, и `product_id`
 * товара (переход по товару — его ссылка, `storyLink`).
 */
export function storyClickParams(target) {
  if (!target) return {}
  if (target.kind === 'link') return { url: target.url }
  if (target.kind === 'product' && target.product) {
    return { url: storyLink(target.product, Platform.OS), product_id: target.product.id }
  }
  return {}
}

/** Кампания-ссылка: переход ждёт отправки событий не дольше, мс (DEV-4942). */
const LINK_EVENTS_WAIT = 2000

/** Блок грузится не дольше, мс (D). */
const LOAD_TIMEOUT = 15000

const EMPTY_IDS = new Set()
/** Id папки «Сохранённые» в ленте обложек. */
const SAVED_FOLDER_ID = 'saved-folder'
const EMPTY_SEEN_IDS = []
const EMPTY_SEEN_MAP = Object.freeze({})

/** Внутренние параметры показа: ответ открытия по ссылке (`preloaded`) и её ключ (`shared`, handleLink). */
const INTERNAL_SHOW_OPTIONS = ['preloaded', 'shared']

/** Виджет сторис (`PersonalizationStories` из `ui`), с пропсами v3 и статикой ниже. */
const PersonalizationStories = forwardRef(Stories)
PersonalizationStories.displayName = 'PersonalizationStories'

/**
 * Показ сторис блока без ленты (B8, D): `show({ code, sdk | shopId, startStoryId?, ...колбэки,
 * ...тексты, ...параметры v3 })`. Рисуется слоем `<SdkPopupOverlay>` — тем же хостом, что показывает
 * in-app попапы; без него `onError` и сразу завершение. Промис завершается, когда просмотр закрыт;
 * пустой блок или ошибка загрузки — `onError` и завершение; неизвестный `startStoryId` — с первой
 * сторис (F12). Без `<SdkPopupOverlay>` — `<PersonalizationStories bar={false} ref={...} />` и
 * `ref.open()` / `ref.openStory(id)`.
 *
 * @param {object} options
 * @returns {Promise<void>}
 */
PersonalizationStories.show = (options) => requestStoriesShow(withoutProps(options, INTERNAL_SHOW_OPTIONS))

/**
 * Глобальный хост API v3 сторис V2 без схемы, например `app.personaClick.ru`; `null` (по умолчанию) —
 * старое API. Значение по умолчанию для `apiV3Domain` виджета, show() и handleLink: с ним лента,
 * кампания по ссылке и события идут на `https://{apiV3Domain}/api/v3/storefront/stories/…`, и у
 * слайдов со ссылкой появляется «Поделиться». Читается при загрузке блока.
 */
Object.defineProperty(PersonalizationStories, 'apiV3Domain', {
  get: storiesApiV3Domain,
  set: setStoriesApiV3Domain,
  enumerable: true,
})

/**
 * Открытие кампании по ссылке «Поделиться» (`?r46_stories=…&r46_story=…[&r46_slide=…]`) —
 * `handleLink(url, { sdk | shopId, ...колбэки, ...тексты })`, параметры как у show(), кроме `code`
 * и `startStoryId`. `true` — ссылка сторис и хост v3 задан (`apiV3Domain` параметра или глобальный),
 * открытие идёт асинхронно (через `<SdkPopupOverlay>`, как show); иначе `false`, и ничего не
 * происходит. См. storiesLink.
 *
 * @param {string} url
 * @param {object} [options]
 * @returns {boolean}
 */
PersonalizationStories.handleLink = (url, options) => handleStoriesLink(url, options || {})

/** @deprecated прежнее имя виджета шлюза internal/v3 — тот же `PersonalizationStories`. */
export const PersonalizationStoriesV3 = PersonalizationStories

/** Слой показа в `<SdkPopupOverlay>`: текущий запрос — скрытый виджет, открывающий просмотр. */
function StoriesShowLayer() {
  const [request, setRequest] = useState(null)
  useEffect(() => attachStoriesShowHost(setRequest), [])
  if (!request) return null
  return <StoriesShowRequest key={request.id} request={request} />
}

function StoriesShowRequest({ request }) {
  const widget = useRef(null)
  const { startStoryId, onError, shared, ...props } = request.options
  useEffect(() => {
    if (!widget.current) return
    if (shared) widget.current.showShared()
    else widget.current.showFrom(startStoryId)
    // Один раз на запрос: запрос монтируется заново по ключу.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  return (
    <PersonalizationStories
      {...props}
      ref={widget}
      bar={false}
      onError={(error) => {
        onError && onError(error)
        request.finish()
      }}
      onViewerClose={request.finish}
    />
  )
}

registerOverlayLayer('personalization-stories', StoriesShowLayer)

export default PersonalizationStories
