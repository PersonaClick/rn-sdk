import React, { useEffect, useRef, useState } from 'react'
import { View, Text, ScrollView, Keyboard, StyleSheet } from 'react-native'
import { usePersonalizationTheme } from '../../theme/personalization-theme'
import { PERSONALIZATION_ICONS } from '../../constants/icons.constants'
import { PERSONALIZATION_SPACING } from '../../constants/spacing.constants'
import PageTitle from '../design-system/PageTitle'
import ReviewedProduct from '../design-system/ReviewedProduct'
import ReviewStars from '../design-system/ReviewStars'
import ReviewPhotos from '../design-system/ReviewPhotos'
import ReviewPhotoViewer from '../design-system/ReviewPhotoViewer'
import Dropdown from '../design-system/Dropdown'
import InputField from '../design-system/InputField'
import FieldLabel from '../design-system/FieldLabel'
import Button from '../design-system/Button'
import State from '../design-system/State'
import ToastPresenter from '../design-system/ToastPresenter'
import { BusyButton, NO_INSETS, useAuthScreen, useKeepInView, useKeyboardRoom } from './AuthParts'
import { formatOrderText } from './ordersSupport'
import { askProfileSave, profileErrorOf, profileFailureKind } from './profileSupport'
import {
  NEW_REVIEW_SCREEN_NAME,
  editReviewDraft,
  moveReviewForm,
  newReviewTexts,
  openReviewForm,
  reviewDraftOf,
  reviewFormOf,
  reviewItemsOf,
  reviewPhotosLimit,
  reviewProduct,
} from './reviewsSupport'

/** «Your review has been sent» и ошибка — сверху, как у персональных данных: кнопка отправки внизу. */
const TOAST_POSITION = 'top'

/**
 * NewReviewScreen — отзыв о купленном товаре: товар, звёзды, рекомендация, «Advantages», «Disadvantages»,
 * «Comment», фото и «Send review». Макет Figma PersonalAccount / Reviews / New review (727:9727 и
 * 730:12754); собран из готового: PageTitle, ReviewedProduct, ReviewStars MD, InputField (select и
 * multiline), Dropdown, ReviewPhotos, ReviewPhotoViewer, Button, State, ToastPresenter. Кнопки — в прокрутке.
 *
 * Товары даёт хост (`items`, первый — `startItemId`), отзыв шлёт его обработчик `submit(item, form)`:
 * `reviews/create` требует секрет магазина, кит его не хранит. Обязательна только оценка. Фото — только с
 * `onAddPhotos(remaining)` хоста: выбор снимков и доступ к ним — его дело; без него блока фото нет и
 * `form.photos` пуст. Пока выбор идёт, второго вызова нет, а «Send review» неактивна; лишнее сверх
 * `remaining` отбрасывается. Снимки достаются товару, для которого их выбирали; нет его — отброшены.
 *
 * Меню рекомендации и просмотр фото — нативные окна поверх всего: уход с экрана (`active` — `false`), смена
 * товара и отправка их закрывают, сами они потом не открываются.
 *
 * «Previous» и «Next» ходят по товарам, введённое по каждому помнится, пока экран жив. Новые `items`:
 * показанный товар остаётся, если он в них есть, иначе — ближайший; черновики исчезнувших забываются. Пока
 * отзыв уходит, новые `items` ждут ответа. Показан другой товар — прокрутка к началу.
 *
 * Отправка: кнопка с загрузчиком, форма и «Previous» / «Next» выключены, второго вызова нет. `ok` — тост,
 * `onSubmitted(item, form)`, товар уходит из формы (и не вернётся, даже если он ещё есть в `items`),
 * показан следующий, а нет следующего — предыдущий; не осталось никого — State и `onFinished`.
 * `error(message)` — тост с сообщением (без него — «Could not send the review. Try again.») и `onError`,
 * введённое остаётся. Ответ, пришедший, пока экран не на виду (`active` — `false`), тоста не показывает, а
 * `onFinished` тогда — при следующем показе.
 *
 * Сменился инстанс SDK (без него — `shopId`) — форма заново: черновики и отправленные забыты, товары — те,
 * что даёт хост, поздний ответ прежнего ничего не меняет и не показывает.
 *
 * Клавиатура — как у персональных данных: поле в фокусе и, если помещается, «Send review» над ней; прокрутка
 * пальцем и касание мимо её закрывают.
 *
 * Попапы v3: на каждый показ — `screenOpened(screenName)` (`new_review` по умолчанию, `null` — не
 * сообщать). Безопасную зону экран не держит — его рамкой занимается хост.
 *
 * @param {object} props см. PersonalizationNewReviewScreenProps в ui.d.ts
 */
export default function NewReviewScreen({
  sdk: sdkProp,
  shopId,
  screenName = NEW_REVIEW_SCREEN_NAME,
  active = true,
  items,
  startItemId,
  submit,
  onSubmitted,
  onFinished,
  onAddPhotos,
  maxPhotos,
  onBack,
  onError,
  photoLabel,
  renderIcon,
  style,
  ...rest
}) {
  const theme = usePersonalizationTheme()
  const { colors } = theme
  const texts = newReviewTexts(rest)
  const { alive, toast } = useAuthScreen({ sdk: sdkProp, shopId, screenName, active, tag: 'NewReview' })
  const keeper = useKeepInView()
  const room = useKeyboardRoom()
  const usable = typeof submit === 'function'
  useMissingSubmit(usable)

  // Колбэки, тексты и товары хоста — те, что есть к моменту ответа, а не нажатия.
  const latest = useRef(null)
  latest.current = { items, active, texts, onSubmitted, onFinished, onError }
  const call = (name, ...args) => {
    try {
      if (latest.current[name]) latest.current[name](...args)
    } catch (e) {
      // Колбэк хоста не ломает экран.
    }
  }

  // Отправленные за жизнь экрана: в форму не возвращаются. Отправка в пути — свой объект, чужой ответ виден.
  const sent = useRef(null)
  if (!sent.current) sent.current = new Set()
  const submission = useRef(null)
  const [sending, setSending] = useState(false)
  // Выбор фото в пути — так же свой объект; пока он идёт, отзыв ушёл бы без них.
  const picking = useRef(null)
  const [pickingPhotos, setPickingPhotos] = useState(false)

  const [given, setGiven] = useState(items)
  const [form, setForm] = useState(() => openReviewForm(reviewItemsOf(items), startItemId))
  const [finished, setFinished] = useState(false)
  // Чья форма: `run` — номер магазина. Инстанс, заданный позже своего `shopId`, — тот же магазин.
  const [owner, setOwner] = useState({ sdk: sdkProp, shopId, run: 0 })
  const moved = owner.sdk && sdkProp ? owner.sdk !== sdkProp : owner.shopId !== shopId
  if (moved || owner.sdk !== sdkProp || owner.shopId !== shopId) {
    setOwner({ sdk: sdkProp, shopId, run: moved ? owner.run + 1 : owner.run })
  }
  if (moved) {
    submission.current = null
    picking.current = null
    sent.current = new Set()
    setSending(false)
    setPickingPhotos(false)
    setFinished(false)
    setGiven(items)
    setForm(openReviewForm(reviewItemsOf(items), startItemId))
  } else if (given !== items && !sending) {
    setGiven(items)
    setForm(moveReviewForm(form, reviewItemsOf(items, sent.current), startItemId))
  }

  const { currentId } = form
  const index = form.items.findIndex((item) => item.id === currentId)
  const item = form.items[index]
  const draft = reviewDraftOf(form, currentId)
  const withPhotos = typeof onAddPhotos === 'function'
  const limit = reviewPhotosLimit(maxPhotos)

  // Показан другой товар — форма с начала.
  const shownId = useRef(currentId)
  useEffect(() => {
    if (shownId.current === currentId) return
    shownId.current = currentId
    const scroll = keeper.scrollProps.ref.current
    if (scroll && typeof scroll.scrollTo === 'function') scroll.scrollTo({ y: 0, animated: false })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentId])

  // Отзывы закончились: хосту — на виду и после отрисовки State.
  useEffect(() => {
    if (!finished || !active) return
    setFinished(false)
    if (form.items.length === 0) call('onFinished')
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [finished, active])

  // Правки товара; пока отзыв уходит, форма их не берёт (и текста, что клавиатура отдала после нажатия).
  const edit = (change) => {
    if (submission.current) return
    setForm((current) => editReviewDraft(current, currentId, change))
  }

  /** Клавиатура уходит, и прокрутка больше не держит над ней поле. */
  const release = () => {
    keeper.keep(undefined, undefined)
    Keyboard.dismiss()
  }

  // Просмотр фото и меню рекомендации — товара, у которого их открыли, и только на виду.
  const [viewer, setViewer] = useState(null)
  const [menu, setMenu] = useState(null)
  const keyboardGone = useRef(null)
  const stopWaiting = () => {
    if (keyboardGone.current) keyboardGone.current.remove()
    keyboardGone.current = null
  }
  /** Закрывает меню и просмотр и отменяет меню, которое ждёт ухода клавиатуры. */
  const closeOverlays = () => {
    stopWaiting()
    setMenu(null)
    setViewer(null)
  }
  // Ушёл экран, сменился товар или магазин.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => closeOverlays, [active, currentId, owner.run])

  const go = (step) => {
    const next = form.items[index + step]
    if (submission.current || !next) return
    closeOverlays()
    release()
    setForm((current) => ({ ...current, currentId: next.id }))
  }

  const send = () => {
    if (!usable || submission.current || picking.current || !item || draft.rating < 1) return
    const answer = reviewFormOf(draft, withPhotos)
    const request = {}
    submission.current = request
    setSending(true)
    closeOverlays()
    release()
    askProfileSave(() => submit(item, answer)).then((result) => {
      // Экрана нет или форма уже другого магазина.
      if (!alive.current || submission.current !== request) return
      const ok = result.type === 'ok'
      if (ok) sent.current.add(item.id)
      submission.current = null
      setSending(false)
      // Товары, что хост дал, пока отзыв уходил, — теперь.
      const { items: hostItems, active: visible, texts: shown } = latest.current
      const left = reviewItemsOf(hostItems, sent.current)
      setGiven(hostItems)
      setForm((current) => moveReviewForm(current, left))
      if (ok) {
        if (visible && toast.current) toast.current.show(shown.sentText, TOAST_POSITION)
        if (left.length === 0) setFinished(true)
        call('onSubmitted', item, answer)
        return
      }
      // Текст хоста — на экран, в лог — только вид.
      console.log('[NewReview] submit failed', profileFailureKind(result))
      // Товара уже нет — ошибка стояла бы над чужим.
      if (visible && toast.current && left.some((each) => each.id === item.id)) {
        toast.current.show(result.message || shown.sendErrorText, TOAST_POSITION)
      }
      call('onError', profileErrorOf(result))
    })
  }

  const addPhotos = () => {
    const remaining = limit - draft.photos.length
    if (picking.current || submission.current || remaining < 1) return
    const pick = {}
    picking.current = pick
    setPickingPhotos(true)
    let request
    try {
      request = Promise.resolve(onAddPhotos(remaining))
    } catch (error) {
      request = Promise.reject(error)
    }
    request.then(
      (photos) => {
        if (!alive.current || picking.current !== pick) return
        picking.current = null
        setPickingPhotos(false)
        const added = (Array.isArray(photos) ? photos : []).filter(isPhoto)
        // Товар мог смениться, пока шёл выбор: фото — тому, кому выбирали.
        if (added.length > 0) {
          setForm((current) => editReviewDraft(current, currentId, ({ photos: before }) => ({ photos: [...before, ...added].slice(0, limit) })))
        }
      },
      (error) => {
        if (!alive.current || picking.current !== pick) return
        picking.current = null
        setPickingPhotos(false)
        console.log('[NewReview] onAddPhotos failed', (error && error.message) || error)
        call('onError', error)
      },
    )
  }
  const removePhoto = (at) => edit(({ photos }) => ({ photos: photos.filter((_, position) => position !== at) }))

  const openMenu = () => {
    stopWaiting()
    if (!(Keyboard.isVisible && Keyboard.isVisible())) {
      setMenu(currentId)
      return
    }
    // Меню встаёт под поле один раз, а с уходом клавиатуры поле может сдвинуться.
    keyboardGone.current = Keyboard.addListener('keyboardDidHide', () => {
      stopWaiting()
      setMenu(currentId)
    })
    release()
  }

  const boxes = { advantages: useRef(null), disadvantages: useRef(null), comment: useRef(null), send: useRef(null) }
  const field = (key, label) => (
    <View ref={boxes[key]} collapsable={false}>
      <InputField
        type="input"
        size="md"
        multiline
        label={label}
        value={draft[key]}
        disabled={sending}
        onChangeText={(text) => edit({ [key]: text })}
        onFocus={() => keeper.keep(boxes[key], boxes.send)}
        renderIcon={renderIcon}
      />
    </View>
  )

  const step = (label, direction, icon) => (
    <Button
      label={label}
      size="md"
      view="secondary"
      disabled={sending}
      accessibilityState={{ disabled: sending }}
      renderIcon={renderIcon}
      onPress={() => go(direction)}
      style={styles.step}
      {...icon}
    />
  )

  let body
  if (!item) {
    body = <State icon={PERSONALIZATION_ICONS.star} message={texts.finishedText} renderIcon={renderIcon} style={styles.fill} />
  } else {
    const recommendation = draft.recommended === null ? '' : draft.recommended ? texts.recommendText : texts.notRecommendText
    const choices = [
      { id: 'yes', label: texts.recommendText },
      { id: 'no', label: texts.notRecommendText },
    ]
    body = (
      // key: у другого товара — новые поля, без фокуса и прокрутки прежних.
      <View key={currentId} style={styles.body}>
        <ReviewedProduct {...reviewProduct(item)} />
        <ReviewStars
          rating={draft.rating}
          size="md"
          onChange={sending ? undefined : (rating) => edit({ rating })}
          accessibilityLabel={sending ? `${texts.ratingLabel}, ${draft.rating}/5` : texts.ratingLabel}
          renderIcon={renderIcon}
        />
        <Dropdown
          visible={menu === currentId && active && !sending}
          onClose={() => setMenu(null)}
          items={choices}
          selectedId={draft.recommended === null ? undefined : draft.recommended ? 'yes' : 'no'}
          onSelect={(choice) => edit({ recommended: choice.id === 'yes' })}
          closeLabel={texts.closeLabel}
          renderIcon={renderIcon}
        >
          <InputField
            type="select"
            size="md"
            value={recommendation}
            placeholder={texts.recommendPlaceholder}
            accessibilityLabel={texts.recommendPlaceholder}
            disabled={sending}
            onSelectPress={openMenu}
            renderIcon={renderIcon}
          />
        </Dropdown>
        {field('advantages', texts.advantagesLabel)}
        {field('disadvantages', texts.disadvantagesLabel)}
        {field('comment', texts.commentLabel)}
        {withPhotos ? (
          <View>
            <FieldLabel label={texts.photosTitle} size="md" state={sending ? 'disabled' : 'default'} style={styles.photosTitle} />
            <Text style={[theme.typography.smDefault, styles.photosHint, { color: colors.textHint }]}>
              {formatOrderText(texts.photosHintFormat, limit)}
            </Text>
            <View pointerEvents={sending ? 'none' : 'auto'}>
              <ReviewPhotos
                photos={draft.photos}
                maxPhotos={limit}
                onPhotoPress={(position) => setViewer({ id: currentId, index: position })}
                onRemove={removePhoto}
                onAdd={addPhotos}
                photoLabel={photoLabel}
                removeLabel={texts.removePhotoLabel}
                addLabel={texts.addPhotoLabel}
                renderIcon={renderIcon}
              />
            </View>
          </View>
        ) : null}
        <View style={styles.buttons}>
          <BusyButton ref={boxes.send} size="md" label={texts.sendText} disabled={!usable || draft.rating < 1 || pickingPhotos} busy={sending} onPress={send} />
          {form.items.length > 1 ? (
            <View style={styles.steps}>
              {index > 0 ? step(texts.previousText, -1, { iconStart: PERSONALIZATION_ICONS.arrowLeft }) : null}
              {index < form.items.length - 1 ? step(texts.nextText, 1, { iconEnd: PERSONALIZATION_ICONS.arrowRight }) : null}
            </View>
          ) : null}
        </View>
      </View>
    )
  }

  const viewing = viewer !== null && viewer.id === currentId && active && withPhotos && !sending
  return (
    <View ref={room.ref} onLayout={room.onLayout} collapsable={false} style={[styles.screen, { backgroundColor: colors.backgroundGeneric }, style, room.style]}>
      {/* nestedScrollEnabled: на Android форма прокручивается и внутри прокрутки хоста. */}
      <ScrollView {...keeper.scrollProps} nestedScrollEnabled keyboardDismissMode="on-drag" contentContainerStyle={styles.content}>
        {/* Содержимое выросло (строки в поле) — поле в фокусе снова над клавиатурой. */}
        <View ref={keeper.contentRef} collapsable={false} onLayout={keeper.relayout} style={styles.fill}>
          <PageTitle title={texts.title} onBack={onBack} backLabel={texts.backLabel} renderIcon={renderIcon} style={styles.title} />
          {body}
        </View>
      </ScrollView>
      <ReviewPhotoViewer
        visible={viewing}
        photos={draft.photos}
        selectedIndex={viewer ? viewer.index : 0}
        onRemove={removePhoto}
        onClose={() => setViewer(null)}
        backLabel={texts.backLabel}
        removeLabel={texts.removePhotoLabel}
        photoLabel={photoLabel}
        renderIcon={renderIcon}
      />
      {/* Последним в корне экрана: тост поверх всего, касаний не берёт. */}
      <ToastPresenter ref={toast} insets={NO_INSETS} />
    </View>
  )
}

/** Фото — `source` для Image: объект или ресурс приложения (`require`). */
const isPhoto = (photo) => (typeof photo === 'object' && photo !== null) || typeof photo === 'number'

/** Без обработчика отправки «Send review» неактивна, в лог — одно предупреждение. */
function useMissingSubmit(usable) {
  const warned = useRef(false)
  useEffect(() => {
    if (usable || warned.current) return
    warned.current = true
    console.warn('[NewReview] no submit: sending is the host\'s — pass `submit` that returns PersonalizationReviewSubmitResult')
  }, [usable])
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { flexGrow: 1 },
  fill: { flexGrow: 1 },
  title: { paddingHorizontal: PERSONALIZATION_SPACING.paddingX },
  // Товар в 16 под заголовком, части формы — через 16, снизу до конца прокрутки — 16.
  body: { padding: PERSONALIZATION_SPACING.paddingX, gap: PERSONALIZATION_SPACING.gapY },
  // Подпись блока фото — как у полей, но до подсказки 4; от подсказки до плиток 8.
  photosTitle: { paddingBottom: PERSONALIZATION_SPACING.sm },
  photosHint: { marginBottom: PERSONALIZATION_SPACING.md },
  // «Send review» — в 32 под формой (16 колонки и 16 своих), ряд переходов под ней — в 16.
  buttons: { paddingTop: PERSONALIZATION_SPACING.xl, gap: PERSONALIZATION_SPACING.gapY },
  // Пополам с зазором 12; кнопка одна — на всю ширину.
  steps: { flexDirection: 'row', gap: PERSONALIZATION_SPACING.lg },
  step: { flex: 1 },
})
