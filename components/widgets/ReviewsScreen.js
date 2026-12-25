import React, { Fragment, forwardRef, useCallback, useEffect, useImperativeHandle, useRef, useState } from 'react'
import { View, ScrollView, StyleSheet } from 'react-native'
import { usePersonalizationTheme } from '../../theme/personalization-theme'
import { PERSONALIZATION_ICONS } from '../../constants/icons.constants'
import { PERSONALIZATION_SPACING } from '../../constants/spacing.constants'
import PageTitle from '../design-system/PageTitle'
import SectionTitle from '../design-system/SectionTitle'
import MenuItem from '../design-system/MenuItem'
import UserReview from '../design-system/UserReview'
import ReviewPhotoViewer from '../design-system/ReviewPhotoViewer'
import Count from '../design-system/Count'
import Button from '../design-system/Button'
import State from '../design-system/State'
import Loader from '../design-system/Loader'
import ToastPresenter from '../design-system/ToastPresenter'
import { NO_INSETS, useAuthScreen } from './AuthParts'
import { MessagesError } from './MessagesScreen'
import { REVIEWS_SCREEN_NAME, appendReviews, loadReviewsPage, reviewsTexts, sameReviews, userReviewOf } from './reviewsSupport'

const NO_REVIEWS = Object.freeze([])
const LOADING = Object.freeze({
  status: 'loading',
  reviews: NO_REVIEWS,
  first: NO_REVIEWS,
  page: 0,
  hasMore: false,
  total: null,
  waitingCount: 0,
  loadingMore: false,
})

/**
 * ReviewsScreen — отзывы покупателя: сколько товаров ждёт отзыва и то, что он уже оставил. Макет Figma
 * PersonalAccount / Reviews / My reviews (708:10818) и No reviews (651:8255); собран из готового: PageTitle,
 * MenuItem в рамке, SectionTitle, UserReview, Count, Button, State, Loader, ReviewPhotoViewer,
 * ToastPresenter. Заголовок прокручивается с содержимым, как у экрана заказов.
 *
 * Отзывы — только от хоста: `reviews/client` требует секрет магазина, кит его не хранит и не шлёт.
 * `loadReviews(page)` — загрузчик хоста, страницы с 1, новые первыми; даты, рекомендация и статус
 * модерации — строки хоста. «Waiting for your reviews» с числом — при `waitingCount` страницы 1 больше нуля
 * и заданном `onWaitingClick`: форму (NewReviewScreen) открывает хост. Нажатие на фото — просмотр без
 * удаления, на товар — `onProductClick(review)`.
 *
 * Внизу «Showed 10 from 55» (только с `total`) и «Load more» (только при `hasMore`). Пока страница грузится,
 * кнопка неактивна; ошибка — тост и `onError`, загруженное остаётся, кнопка снова активна. Повторы `id`
 * убираются, пустая страница — конец.
 *
 * Загрузка — как у экрана заказов: показ — монтирование и каждый переход `active` в `true`; первая —
 * Loader, её ошибка — текст и «Retry» и `onError`. Повторный показ грузит страницу 1, не пряча список: она
 * та же, что была, — список и загруженные страницы остаются, обновляются только `waitingCount` и `total`;
 * другая — список заменяется ею, а страница, что была в пути, отбрасывается. Её сбой — только `onError`.
 *
 * Отзывы изменились, пока экран на виду (отправка ответила позже), — `ref.reload()`: та же загрузка, что на
 * показ, но код экрана попапам не сообщается. Не на виду — ничего: загрузит следующий показ.
 *
 * Попапы v3: на каждый показ — `screenOpened(screenName)` (`reviews` по умолчанию, `null` — не сообщать);
 * инстанс SDK нужен только для этого. Безопасную зону экран не держит — его рамкой занимается хост.
 *
 * @param {object} props см. PersonalizationReviewsScreenProps в ui.d.ts
 */
function ReviewsScreen(
  {
    sdk,
    shopId,
    screenName = REVIEWS_SCREEN_NAME,
    active = true,
    loadReviews: loader,
    onBack,
    onWaitingClick,
    onProductClick,
    onStartShopping,
    onError,
    ratingLabel,
    photoLabel,
    renderIcon,
    style,
    ...rest
  },
  ref,
) {
  const theme = usePersonalizationTheme()
  const { colors } = theme
  const texts = reviewsTexts(rest)
  const { alive, toast } = useAuthScreen({ sdk, shopId, screenName, active, tag: 'Reviews' })

  const latest = useRef(null)
  latest.current = { loader, onError, active, texts }
  const fail = useCallback((error) => {
    console.log('[Reviews] loadReviews failed', (error && error.message) || error)
    try {
      if (latest.current.onError) latest.current.onError(error)
    } catch (e) {
      // Колбэк хоста не ломает экран.
    }
  }, [])

  // Состояние — и в ref: ответы решают, что делать, по последнему, а не по отрисованному.
  const [state, setState] = useState(LOADING)
  const current = useRef(LOADING)
  const commit = useCallback((next) => {
    current.current = next
    setState(next)
  }, [])

  // Страница 1: первая загрузка и повторный показ. Номер запуска отбрасывает ответы прежних.
  const run = useRef(0)
  const loadedWithLoader = useRef(false)
  // Следующая страница в пути — свой объект у каждой, ответ чужой отбрасывается; `null` — такой нет.
  const pending = useRef(null)
  const load = useCallback(() => {
    const number = ++run.current
    const hostLoader = latest.current.loader
    loadedWithLoader.current = typeof hostLoader === 'function'
    if (current.current.status !== 'content') commit(LOADING)
    // Без загрузчика отзывов экран не знает: Loader, а не «отзывов нет».
    if (typeof hostLoader !== 'function') return
    loadReviewsPage(hostLoader, 1).then(
      ({ reviews, hasMore, total, waitingCount }) => {
        if (!alive.current || number !== run.current) return
        const previous = current.current
        if (previous.status === 'content' && sameReviews(previous.first, reviews)) {
          commit({ ...previous, total, waitingCount })
          return
        }
        // Первая загрузка или список заменён: страницы — заново, следующая в пути — чужая.
        pending.current = null
        commit({ status: 'content', reviews, first: reviews, page: 1, hasMore, total, waitingCount, loadingMore: false })
      },
      (error) => {
        if (!alive.current || number !== run.current) return
        // Сбой перезагрузки загруженное не прячет.
        if (current.current.status !== 'content') commit({ ...LOADING, status: 'error' })
        fail(error)
      },
    )
  }, [alive, commit, fail])

  useImperativeHandle(ref, () => ({ reload: () => (latest.current.active ? load() : undefined) }), [load])

  // Следующая страница: одна в пути.
  const loadMore = () => {
    const hostLoader = latest.current.loader
    if (!current.current.hasMore || pending.current || typeof hostLoader !== 'function') return
    const request = {}
    pending.current = request
    const page = current.current.page + 1
    commit({ ...current.current, loadingMore: true })
    loadReviewsPage(hostLoader, page).then(
      (answer) => {
        if (!alive.current || pending.current !== request) return
        pending.current = null
        const previous = current.current
        commit({
          ...previous,
          reviews: appendReviews(previous.reviews, answer.reviews),
          page,
          hasMore: answer.hasMore,
          total: answer.total ?? previous.total,
          loadingMore: false,
        })
      },
      (error) => {
        if (!alive.current || pending.current !== request) return
        pending.current = null
        commit({ ...current.current, loadingMore: false })
        if (latest.current.active && toast.current) toast.current.show(latest.current.texts.loadMoreErrorText)
        fail(error)
      },
    )
  }

  // Показ: страница 1 на каждый.
  useEffect(() => {
    if (active) load()
  }, [active, load])

  // Загрузчик задан уже показанному экрану, который с загрузчиком ещё не грузил: загрузка сразу.
  const hasLoader = typeof loader === 'function'
  useEffect(() => {
    if (active && hasLoader && !loadedWithLoader.current) load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hasLoader])

  // Просмотр фото: чьи и с какого. Закрывается вместе с показом.
  const [viewer, setViewer] = useState(null)
  useEffect(() => {
    if (!active) setViewer(null)
  }, [active])

  const { status, reviews, waitingCount, total, hasMore, loadingMore } = state
  let body
  if (status === 'loading') {
    body = (
      <View style={styles.center}>
        <Loader />
      </View>
    )
  } else if (status === 'error') {
    body = <MessagesError text={texts.errorText} retryText={texts.retryText} onRetry={load} renderIcon={renderIcon} />
  } else {
    const waiting =
      waitingCount > 0 && onWaitingClick ? (
        <View style={styles.waiting}>
          {/* Карточка — сама строка меню: нажимается вся рамка. */}
          <MenuItem
            label={texts.waitingText}
            badge={waitingCount}
            onPress={() => onWaitingClick()}
            renderIcon={renderIcon}
            style={[styles.card, { borderColor: colors.lineGeneric, borderRadius: theme.radius.card }]}
          />
        </View>
      ) : null
    body =
      reviews.length === 0 ? (
        <>
          {waiting}
          <State
            icon={PERSONALIZATION_ICONS.star}
            message={texts.emptyText}
            actionText={onStartShopping && !waiting ? texts.startShoppingText : undefined}
            onAction={onStartShopping}
            renderIcon={renderIcon}
            style={styles.fill}
          />
        </>
      ) : (
        <>
          {waiting}
          <View style={styles.body}>
            <SectionTitle title={texts.yourReviewsText} />
            {reviews.map((review, index) => {
              const shown = userReviewOf(review)
              return (
                <Fragment key={review.id}>
                  {index > 0 ? <View style={[styles.divider, { backgroundColor: colors.lineGeneric }]} /> : null}
                  <UserReview
                    {...shown}
                    ratingLabel={ratingLabel ? ratingLabel(shown.rating) : undefined}
                    photoLabel={photoLabel}
                    onProductPress={onProductClick ? () => onProductClick(review) : undefined}
                    onPhotoPress={(position) => setViewer({ photos: shown.photos, index: position })}
                    renderIcon={renderIcon}
                  />
                </Fragment>
              )
            })}
          </View>
          {total !== null || hasMore ? (
            <View style={styles.footer}>
              {total !== null ? (
                <Count prefix={texts.countPrefix} shown={reviews.length} separator={texts.countSeparator} total={total} />
              ) : null}
              {hasMore ? (
                <Button
                  label={texts.loadMoreText}
                  size="md"
                  view="secondary"
                  iconStart={PERSONALIZATION_ICONS.arrowRotateCw}
                  disabled={loadingMore}
                  accessibilityState={{ disabled: loadingMore, busy: loadingMore }}
                  renderIcon={renderIcon}
                  onPress={loadMore}
                  style={styles.loadMore}
                />
              ) : null}
            </View>
          ) : null}
        </>
      )
  }

  return (
    <View style={[styles.screen, { backgroundColor: colors.backgroundGeneric }, style]}>
      <ScrollView contentContainerStyle={styles.content}>
        <PageTitle title={texts.title} onBack={onBack} backLabel={texts.backLabel} renderIcon={renderIcon} style={styles.title} />
        {body}
      </ScrollView>
      <ReviewPhotoViewer
        visible={viewer !== null}
        photos={viewer ? viewer.photos : NO_REVIEWS}
        selectedIndex={viewer ? viewer.index : 0}
        onClose={() => setViewer(null)}
        backLabel={texts.backLabel}
        photoLabel={photoLabel}
        renderIcon={renderIcon}
      />
      <ToastPresenter ref={toast} insets={NO_INSETS} />
    </View>
  )
}

export default forwardRef(ReviewsScreen)

const styles = StyleSheet.create({
  screen: { flex: 1 },
  // Загрузчик, ошибка и пустое состояние — на остаток высоты под заголовком.
  content: { flexGrow: 1 },
  title: { paddingHorizontal: PERSONALIZATION_SPACING.paddingX },
  // Карточка 370x58 на полях 16: рамка 1 внутри, поля 16 и 12, строка 336x32.
  waiting: { paddingTop: PERSONALIZATION_SPACING.paddingY, paddingHorizontal: PERSONALIZATION_SPACING.paddingX },
  card: { borderWidth: 1, paddingVertical: PERSONALIZATION_SPACING.lg, paddingHorizontal: PERSONALIZATION_SPACING.xl },
  // Подзаголовок, отзывы и линии между ними — через 12.
  body: { padding: PERSONALIZATION_SPACING.paddingX, gap: PERSONALIZATION_SPACING.lg },
  divider: { height: 1 },
  // Как низ каталога: от отзывов до счётчика 32 (поле списка и своё), дальше через 16.
  footer: { padding: PERSONALIZATION_SPACING.paddingX, gap: PERSONALIZATION_SPACING.gapY },
  loadMore: { alignSelf: 'stretch' },
  fill: { flexGrow: 1 },
  center: { flexGrow: 1, alignItems: 'center', justifyContent: 'center' },
})
