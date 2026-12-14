import { Platform } from 'react-native'
import { isSdkPopupVisible, resumeSdkPopups, setSdkPopupGate } from '../../components/Popup/SdkPopupOverlay'
import { hasOverlayHost } from '../../components/Popup/overlayLayers'
import { GAME_MODAL_SETTLE, gameOnScreen, subscribeGames, topGameHost } from '../games/container'
import { popupSlot } from './design'

/**
 * Что сейчас на экране из попапов v3 — общий на процесс (все магазины) список показанных попапов и
 * слотов. Без React: слой в `<SdkPopupOverlay>` подписывается сюда и рисует записи.
 *
 * Слоты: модалка (modal, fullscreen, bottom_sheet) — одна на процесс и общая со старыми in-app
 * попапами (v3 не открывается поверх старого, старый ждёт закрытия v3); баннер — по одному сверху и
 * снизу, модалку не ждёт; тост (DEV-4952) — один, модалку и баннеры не ждёт.
 *
 * Игра SDK поверх модалки попапа рисуется внутри неё (на iOS иначе не появится). Такой попап, закрытый
 * под игрой, ушёл (слот свободен, событие `close` отправлено), но его пустая модалка остаётся под игрой
 * (`parked`), пока игра на экране, и уходит, когда модалка игры уже ушла.
 *
 * Пока игра держит экран (`popupsHeldByGame`), попапы — v3 и старые — не показываются, а ждут: на iOS
 * модалка поверх модалки игры (и пока уходит другая модалка) не появляется, а слот остаётся занятым.
 */

const entries = new Map()
const listeners = new Set()

const notify = () => listeners.forEach((listener) => listener())

/** Попапы на экране; закрытые под игрой (`parked`) — уже нет. */
const live = () => Array.from(entries.values()).filter((entry) => !entry.parked)

const hasModal = () => live().some((entry) => entry.slot === 'modal')

/** Игра на экране (открывается, открыта или уходит) — внутри модалки этого попапа. */
const hostsGame = (id) => {
  const host = topGameHost()
  return gameOnScreen() && !!host && host.popupEntry === id
}

const hasParked = () => Array.from(entries.values()).some((entry) => entry.parked)
// Таймер: пустая модалка из-под игры ещё уходит с экрана (на iOS — `GAME_MODAL_SETTLE` мс).
let parkedLeaving = null
const releaseListeners = new Set()

/**
 * Игра держит попапы: она на экране (открывается, открыта или её модалка уходит) или под ней ещё стоит
 * либо уходит пустая модалка попапа. Пока так, попапы v3 и старые in-app попапы ждут.
 */
export const popupsHeldByGame = () => gameOnScreen() || hasParked() || parkedLeaving !== null

/** Игра отпустила попапы (`popupsHeldByGame` стал `false`): `listener()`. @returns отписка */
export function subscribeGameRelease(listener) {
  releaseListeners.add(listener)
  return () => releaseListeners.delete(listener)
}

// Старые попапы ждут в своей очереди, пока открыта модалка v3 или игра держит экран.
setSdkPopupGate(() => hasModal() || popupsHeldByGame())

let held = popupsHeldByGame()
function updateHeld() {
  const now = popupsHeldByGame()
  if (held && !now) {
    resumeSdkPopups()
    releaseListeners.forEach((listener) => {
      try {
        listener()
      } catch (error) {
        // Слушатель — движок попапов; его сбой не держит остальных.
      }
    })
  }
  held = now
}

// Модалка игры ушла с экрана: пустые модалки из-под неё уходят следом, и попапы ждут, пока уйдут и они.
subscribeGames(() => {
  if (!gameOnScreen() && hasParked()) {
    Array.from(entries.values())
      .filter((entry) => entry.parked)
      .forEach((entry) => entries.delete(entry.id))
    notify()
    if (parkedLeaving !== null) clearTimeout(parkedLeaving)
    parkedLeaving = setTimeout(
      () => {
        parkedLeaving = null
        updateHeld()
      },
      Platform.OS === 'ios' ? GAME_MODAL_SETTLE : 0,
    )
  }
  updateHeld()
})

// Тост вне попапа — у баннеров групп на экране приложения («Копировать»): слой показа держит его в корне.
let rootToast = null

/** Слой показа: свой тост в корне (`show(text)`). @returns отмена регистрации */
export function setPopupsV3RootToast(show) {
  rootToast = typeof show === 'function' ? show : null
  return () => {
    if (rootToast === show) rootToast = null
  }
}

/** Тост в корне слоя показа; `false` — слой не смонтирован (`<SdkPopupOverlay>`). */
export function showPopupsV3Toast(text) {
  if (!rootToast) return false
  rootToast(text)
  return true
}

/** Подписка слоя: `listener()` на каждое изменение. @returns отписка */
export function subscribePopupsV3(listener) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

/** Показанные попапы в порядке показа. */
export const popupsV3Entries = () => Array.from(entries.values())

/** Смонтирован ли хост показа (`<SdkPopupOverlay>`), без него попап не на чем рисовать. */
export const popupsV3HostMounted = () => hasOverlayHost()

/** Можно ли открыть попап сейчас. @returns {{ ok: boolean, reason?: string }} */
export function canPresentPopupV3(popup, owner) {
  const id = `${owner}:${popup.key}`
  if (entries.has(id) && !entries.get(id).parked) return { ok: false, reason: 'already open' }
  const slot = popupSlot(popup)
  if (slot === 'modal') {
    if (hasModal()) return { ok: false, reason: 'another modal is open' }
    if (isSdkPopupVisible()) return { ok: false, reason: 'an in-app popup is open' }
  } else if (live().some((entry) => entry.slot === slot)) {
    return { ok: false, reason: `${slot} is taken` }
  }
  return { ok: true }
}

/**
 * Показ: запись `{ owner, popup, model, ... }` попадает в слой. `false` — хоста нет или слот
 * занят.
 */
export function presentPopupV3(entry) {
  if (!hasOverlayHost()) return false
  if (!canPresentPopupV3(entry.popup, entry.owner).ok) return false
  const id = `${entry.owner}:${entry.popup.key}`
  // Сама запись движка, не копия: витринные переменные после показа (`setRuntime`: приз колеса, его
  // промокод) меняют её `runtime`, и попап, нарисованный заново, берёт их, а не прежние.
  entry.id = id
  entry.slot = popupSlot(entry.popup)
  entries.set(id, entry)
  notify()
  return true
}

/**
 * Убирает попап с экрана; освободилась модалка — старые попапы продолжают очередь. Попап, в модалке
 * которого игра, уходит, а пустая модалка остаётся под игрой до её закрытия: иначе игра ушла бы с ней.
 */
export function dismissPopupV3(id) {
  const entry = entries.get(id)
  if (!entry || entry.parked) return
  if (hostsGame(id)) {
    entry.parked = true
    notify()
    return
  }
  entries.delete(id)
  notify()
  if (entry.slot === 'modal') resumeSdkPopups()
}

/** Тесты: убрать всё без событий. */
export function resetPopupsV3Presenter() {
  entries.clear()
  if (parkedLeaving !== null) clearTimeout(parkedLeaving)
  parkedLeaving = null
  held = popupsHeldByGame()
  notify()
}
