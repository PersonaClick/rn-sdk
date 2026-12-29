import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Animated, View, Text, Image, Pressable, Platform, StyleSheet } from 'react-native'
import { PersonalizationColorSchemeProvider, fontFor, usePersonalizationTheme } from '../../theme/personalization-theme'
import { PERSONALIZATION_ICONS } from '../../constants/icons.constants'
import Button from './Button'
import Loader from './Loader'
import StoryActions from './StoryActions'
import StoryCanvas from './StoryCanvas'
import StoryNavigation from './StoryNavigation'
import StoryPollLayer from './StoryPoll'
import StoryPrice from './StoryPrice'
import StoryTextBlock from './StoryTextBlock'
import StoryUsedProducts from './StoryUsedProducts'
import { storyIconRenderer } from './storyIcons'
import { copyToClipboard, storyVideoComponent } from './storyNative'
import { useStoryFontFamily } from './storyFonts'
import { storyAnimationStyle, storyBackgroundFit, storyButtonBorder, storyElementAnimation, storyOverlayColor } from './storyAppearance'
import { useReduceMotion } from '../../lib/reduceMotion'
import { fetchGifLoopMs } from './storyGif'
import { slidePolls, storyPollTop } from './storyPollSupport'
import { storySlideLayout } from './storyLayout'
import {
  hasText,
  isMediaSlide,
  isVideoSlide,
  slideButtons,
  slideHeaderElement,
  slideProduct,
  slideProductElement,
  slideProductsElement,
  slideTextBlocks,
  storyCardProduct,
  storyPriceView,
  slidePromocode,
  storyPromoCaption,
  storySlideLetterbox,
  storySlideScheme,
  storySlideScrim,
  storySoundButtonShown,
  storyTextRegion,
  storyVideoHasAudio,
} from './storySupport'

/**
 * StorySlide — один слайд в просмотре сторис V2. Внутренняя часть StoryViewer, наружу не
 * экспортируется: просмотрщик ведёт время, жесты и переходы (storyViewerState), слайд — раскладку
 * и медиа, о готовности которого сообщает колбэками.
 *
 * Источник: Figma Mobile SDK UI Kit, страница Stories (1:32), фреймы Card/Story (402x874).
 * Поля 16, шаг 16. Номера правил (A1…C16) — общие правила сторис V2 для всех четырёх SDK.
 *
 * Фон (C1, C2): фото и видео по умолчанию вписаны целиком (contain). В v3 `background_fit: cover`
 * заполняет кадр с обрезкой по центру, включая постер. Цвет полей — `background_color`
 * слайда или чёрный; такие слайды рисуются тёмными токенами. Слайд без фото и видео — всегда
 * Background/Card темы приложения, `background_color` там не берётся. Скрим сверху и снизу — на
 * каждом слайде (C3): 50 % у медиа без товара и текстов, иначе 30 %; он сходит на нет к 21 % и от
 * 86 % высоты. Скрим — растр альфа-рампы, как блик скелетона: градиент RN сам не рисует.
 *
 * Раскладки:
 * - товарная (есть элемент `product`, Card/Story View=Product/Promo/Discount, C8): шапка, затем
 *   колонка «заголовок (бренд SemiBold 20, название SemiBold 16, межстрочный 140 %, шаг 8) /
 *   белая квадратная карточка картинки (скругление 12, поля 16, картинка целиком; не нажимается —
 *   тап по ней листает, I1) / низ с шагом 16: StoryPrice и все кнопки слайда стопкой (Button LG
 *   Primary)»; кнопок нет — одна с `productButtonText`, она открывает товар. Подпись над промокодом — `title` элемента `product`,
 *   иначе `promoCaption` (C9). Текст-блоки на товарном слайде не рисуются;
 * - медиа: непустые текст-блоки на `y_offset` % всей высоты слайда, сдвинутые целиком в область
 *   тела слайда (по замеру: под шапкой и строкой `header`) над кнопками / «товарами»; блок с промокодом копирует
 *   его по тапу (C12); кнопки `button` — Button LG Primary внизу стопкой.
 * Внизу — «Used products» (элемент `products`) и кнопка звука у видео (C7), на любом слайде.
 * В шапке слева от крестика — «Поделиться», если у слайда есть ссылка (`onShare` просмотрщика).
 * Кнопки плеера v3 (`actions`: «Нравится», «Не нравится», «Сохранить», DEV-4937) — столбиком справа над
 * кнопками слайда (у товарного — над ценой); нажатое состояние — `actionState` (кампания), нажатие —
 * `onAction(action)`.
 * Опросы (элемент `poll`, API v3) — карточками StoryPoll поверх слайда, если просмотрщику дали
 * транспорт опросов: на `y_offset` % всей высоты слайда, низом не ниже 16 над нижним рядом (звук,
 * «товары»); шапка (прогресс, крестик, «Поделиться») — слоем над карточками, её пустые места касание
 * пропускают, а кнопки нажимаются, даже если карточка зашла под неё.
 *
 * Сторис v3 (`v3`), как JS SDK: у товарного слайда без кнопок нет кнопки `productButtonText`; медиа по `type` (R6); `background_color` красит и слайд без медиа
 * (R2), схема токенов тогда — та, чей текст контрастнее с цветом по WCAG; текст-блоки по R4; элемент `header` — строка над телом
 * слайда: иконка, заголовок и подзаголовок токенами кита, нажатие — `onHeaderPress` (R1); кнопка звука
 * — когда видео загрузилось и звук у него есть или плеер не знает, есть ли (R9, `storySoundButtonShown`).
 *
 * Оформление v3 (DEV-4948, `stories-appearance` JS SDK): слой затемнения `overlay` на весь кадр — над
 * фоном, под элементами и кнопками, касания пропускает; анимация появления `text_block`, `button` и
 * `poll` по часам слайда `elapsed` (мс; стоят на паузе слайда и до загрузки фона, новый показ — с нуля),
 * при «уменьшить движение» элементы сразу на месте; скругление и рамка кнопки (`border_*`).
 *
 * Свободная раскладка v3 (`layout: 2`, DEV-4949): элементы с рамкой `frame` — на холсте 9:16 (StoryCanvas)
 * над затемнением, в порядке слоёв, под шапкой, кнопками плеера и элементами без рамки; фон, затемнение
 * и подложка — на весь кадр. Элементы без рамки и незнакомых типов рисуются, как в вертикальной раскладке.
 * Кнопка товаров с рамкой — пилюля на холсте, шторка с каруселью — внизу, как раньше. Виджеты (`widget`,
 * DEV-4962) — только на холсте и только с `widgetSend` просмотра.
 *
 * Медиа (C4, C5): картинка готова, когда декодирована; видео — когда пошли кадры. Видео идёт без
 * повтора, о позиции, подгрузке и конце сообщает просмотрщику. Пока медиа грузится — лоадер кита;
 * не загрузилось — по центру кнопка кита `retryText`. Видео кэшируется средствами
 * react-native-video: на Android — LRU-кэш 50 МБ (`bufferConfig.cacheSizeMB`), на iOS —
 * `shouldCache`, если хост собрал плеер с кэшем (`$RNVideoUseVideoCaching` в Podfile).
 */
export default function StorySlide(props) {
  const { slide, v3 } = props
  const media = isMediaSlide(slide, v3)
  // Навязанная схема — тёмная у фото и видео, у слайда v3 со своим цветом — по его яркости; `null`
  // оставляет схему приложения.
  return (
    <PersonalizationColorSchemeProvider scheme={storySlideScheme(slide, v3)}>
      <SlideFrame {...props} media={media} />
    </PersonalizationColorSchemeProvider>
  )
}

function SlideFrame({
  slide,
  epoch,
  count,
  current,
  progress,
  skipped,
  elapsed,
  playing,
  muted,
  onToggleMute,
  media: mediaState,
  onMediaReady,
  onAnimationLoop,
  onMediaFailed,
  onBuffering,
  onVideoProgress,
  onVideoEnd,
  onVideoData,
  onRetry,
  sheetOpen,
  onSheetToggle,
  onClose,
  onShare,
  onButtonPress,
  onProductPress,
  onPromoCopied,
  toastRef,
  insets,
  texts,
  renderIcon,
  media,
  storyId,
  v3 = false,
  onHeaderPress,
  pollTransport,
  pollStorage,
  onPollHold,
  onPollFocus,
  actions,
  actionState,
  actionColor,
  actionActiveColor,
  onAction,
  widgetSend,
  onWidgetAnswer,
}) {
  const theme = usePersonalizationTheme()
  const { colors } = theme
  const icon = storyIconRenderer(renderIcon)
  const [height, setHeight] = useState(0)
  const [width, setWidth] = useState(0)
  // Свободная раскладка (DEV-4949, только v3): элементы с рамкой — на холсте, остальные (`flow`) — как раньше.
  const layout = useMemo(() => (v3 ? storySlideLayout(slide) : { canvas: false, layers: [], flow: slide }), [slide, v3])
  const flow = layout.flow
  const canvasProducts = layout.layers.find((layer) => layer.element.type === 'products' && Array.isArray(layer.element.products) && layer.element.products.length)
  // Карточки опросов держат слайд из двух мест (слой опросов без рамки и холст) — пауза, пока держит хоть одно.
  const pollHolds = useRef(new Set())
  const pollFocuses = useRef(new Set())
  const pollCallbacks = useRef({ onPollHold, onPollFocus })
  pollCallbacks.current = { onPollHold, onPollFocus }
  const pollReport = useCallback((set, key, on, name) => {
    const before = set.size > 0
    if (on) set.add(key)
    else set.delete(key)
    const after = set.size > 0
    if (before !== after && pollCallbacks.current[name]) pollCallbacks.current[name](after)
  }, [])
  // Высота шапки (прогресс, крестик) — по замеру её слоя; верх нижнего ряда (звук, «товары») — от
  // верха слайда: по нему низ карточки опроса.
  const [navigationHeight, setNavigationHeight] = useState(NAVIGATION_HEIGHT)
  const [bottomTop, setBottomTop] = useState(null)
  const productElement = slideProductElement(slide)
  const product = slideProduct(slide)
  const buttons = slideButtons(flow)
  const productsElement = slideProductsElement(flow)
  // Шторка товаров: элемент без рамки — как раньше; с рамкой (пилюля на холсте) — только открытая.
  const sheetProducts = productsElement || (sheetOpen && canvasProducts ? canvasProducts.element : null)
  const Video = storyVideoComponent()
  const video = isVideoSlide(slide, v3) && !!Video
  // Есть ли у видео звук (R9, сторис v3): `undefined` — видео ещё не загрузилось, `null` — плеер не
  // знает (кнопка есть), `false` — звука точно нет (кнопки нет).
  const [audio, setAudio] = useState(undefined)
  const header = v3 ? slideHeaderElement(slide) : null
  // Оформление v3 (DEV-4948): затемнение и анимации появления; «уменьшить движение» — без анимаций.
  const reduceMotion = useReduceMotion()
  const clock = v3 && !reduceMotion ? elapsed : null
  const overlay = v3 ? storyOverlayColor(slide.overlay) : null

  const sound = video && storySoundButtonShown(audio, v3) ? (
    <Pressable
      onPress={onToggleMute}
      hitSlop={8}
      style={styles.sound}
      accessibilityRole="button"
      accessibilityLabel={muted ? texts.soundOffLabel : texts.soundOnLabel}
      accessibilityState={{ checked: !muted }}
    >
      {icon(muted ? PERSONALIZATION_ICONS.speakerOff : PERSONALIZATION_ICONS.speaker, colors.textSecondary, 32)}
    </Pressable>
  ) : null

  let bottomRow = null
  if (sheetProducts) {
    const items = sheetProducts.products
    bottomRow = (
      <StoryUsedProducts
        products={items.map(storyCardProduct)}
        expanded={sheetOpen}
        onToggle={onSheetToggle}
        showText={sheetProducts.labels?.show_carousel || sheetProducts.labels?.showCarousel || texts.showProductsText}
        hideText={sheetProducts.labels?.hide_carousel || sheetProducts.labels?.hideCarousel || texts.hideProductsText}
        leading={sound}
        onProductPress={(card) => {
          const index = items.findIndex((item, i) => storyCardProduct(item, i).id === card.id)
          const item = items[index >= 0 ? index : 0]
          onProductPress(item, { type: 'product', item })
        }}
        renderIcon={renderIcon}
      />
    )
  } else if (sound) {
    bottomRow = <View style={styles.soundRow}>{sound}</View>
  }

  const copyPromo = (code, element) => {
    if (!copyToClipboard(code)) return
    if (texts.promoCopiedText && toastRef?.current) toastRef.current.show(texts.promoCopiedText, 'top')
    onPromoCopied(code, element)
  }

  // Верх тела слайда от верха слайда — по замеру, а не по расчёту: под шапкой и под строкой элемента
  // `header`, если она есть (R1), — текст-блоки под неё не заходят.
  const [contentTop, setContentTop] = useState(null)
  const [bodyTop, setBodyTop] = useState(null)

  // Область текст-блоков: от верха тела слайда до кнопок; у медиа — распорка над кнопками,
  // у товарного — до блока цены и кнопок. Опросы (только с транспортом) кладутся по своему правилу.
  const polls = useMemo(() => (pollTransport ? slidePolls(flow) : []), [flow, pollTransport])
  const blocks = useMemo(() => slideTextBlocks(flow, v3), [flow, v3])
  const [free, setFree] = useState(null)
  const measureFree = blocks.length
    ? (event) => {
        const { y, height: h } = event.nativeEvent.layout
        setFree((value) => (value && value.y === y && value.height === h ? value : { y, height: h }))
      }
    : undefined
  const region = storyTextRegion(contentTop, bodyTop, free)
  const textBlocks =
    height && region
      ? blocks.map((block, index) => (
          <TextBlockSlot key={index} block={block} slideHeight={height} region={region} onCopy={copyPromo} elapsed={clock} />
        ))
      : null

  const buttonsColumn = (list) =>
    list.map((button, index) => (
      <Appear key={index} element={button} elapsed={clock} style={styles.wide}>
        <Button
          label={button.title}
          size="lg"
          onPress={() => onButtonPress(button)}
          style={[styles.wide, v3 ? storyButtonBorder(button) : null]}
        />
      </Appear>
    ))

  // Кнопки плеера v3 (DEV-4937): над кнопками слайда, справа; область текст-блоков кончается над ними.
  const actionBar =
    actions && actions.length ? (
      <StoryActions
        actions={actions}
        story={actionState}
        color={actionColor}
        activeColor={actionActiveColor}
        labels={{ like: texts.likeLabel, dislike: texts.dislikeLabel, save: texts.saveLabel }}
        onPress={onAction}
        renderIcon={renderIcon}
      />
    ) : null

  let body
  if (product) {
    const view = storyPriceView(product, slidePromocode(slide))
    body = (
      <View style={styles.productColumn} pointerEvents="box-none">
        <ProductHeader product={product} theme={theme} />
        <ProductPicture
          product={product}
          label={hasText(product.name) ? product.name : texts.productButtonText}
        />
        <View
          style={styles.bottomGroup}
          pointerEvents="box-none"
          onLayout={measureFree ? (event) => measureFree({ nativeEvent: { layout: { y: 0, height: event.nativeEvent.layout.y } } }) : undefined}
        >
          {actionBar}
          <StoryPrice
            type={view.type}
            price={view.price}
            oldPrice={view.oldPrice}
            discount={view.discount}
            promoCode={view.promoCode}
            promoCaption={storyPromoCaption(productElement, texts.promoCaption)}
            copiedText={texts.promoCopiedText}
            toastRef={toastRef}
            toastPosition="top"
            onPromoCopied={(code) => onPromoCopied(code, productElement)}
            renderIcon={renderIcon}
          />
          {/* Своей кнопки товара у сторис v3 нет, как в JS SDK: только кнопки слайда. */}
          {buttons.length ? (
            buttonsColumn(buttons)
          ) : v3 ? null : (
            <Button
              label={texts.productButtonText}
              size="lg"
              onPress={() => onProductPress(product, productElement)}
              style={styles.wide}
            />
          )}
        </View>
      </View>
    )
  } else {
    body = (
      <>
        <View style={styles.spacer} pointerEvents="none" onLayout={measureFree} />
        {actionBar}
        {buttonsColumn(buttons)}
      </>
    )
  }

  const letterbox = storySlideLetterbox(slide, v3)
  // Открыта шторка (B5, F2): тап мимо неё только закрывает её — кнопки, карточка товара, промокоды
  // и «Повторить» касания не берут, их ловит просмотрщик. Крестик закрывает просмотр и со шторкой.
  const touches = sheetOpen ? 'none' : 'box-none'

  return (
    <View
      style={[styles.frame, { backgroundColor: letterbox || colors.backgroundCard }]}
      onLayout={(event) => {
        setHeight(event.nativeEvent.layout.height)
        setWidth(event.nativeEvent.layout.width)
      }}
      pointerEvents="box-none"
    >
      <Backdrop
        slide={slide}
        v3={v3}
        onAudio={setAudio}
        epoch={epoch}
        video={video ? Video : null}
        playing={playing}
        muted={muted}
        onReady={onMediaReady}
        onAnimationLoop={onAnimationLoop}
        onFailed={onMediaFailed}
        onBuffering={onBuffering}
        onProgress={onVideoProgress}
        onEnd={onVideoEnd}
        onData={onVideoData}
      />
      {overlay ? <View style={[StyleSheet.absoluteFill, { backgroundColor: overlay }]} pointerEvents="none" /> : null}
      <Scrim strength={storySlideScrim(slide, v3)} />
      {textBlocks ? (
        <View style={StyleSheet.absoluteFill} pointerEvents={touches}>
          {textBlocks}
        </View>
      ) : null}
      {layout.canvas && layout.layers.length ? (
        <StoryCanvas
          layers={layout.layers}
          width={width}
          height={height}
          touches={touches}
          elapsed={clock}
          storyId={storyId}
          slideId={slide.id}
          texts={texts}
          renderIcon={renderIcon}
          sheetOpen={sheetOpen}
          onSheetToggle={onSheetToggle}
          onButtonPress={onButtonPress}
          onCopy={copyPromo}
          pollTransport={pollTransport}
          pollStorage={pollStorage}
          widgetSend={widgetSend}
          onWidgetAnswer={onWidgetAnswer}
          onHold={(on) => pollReport(pollHolds.current, 'canvas', on, 'onPollHold')}
          onFocus={(on) => pollReport(pollFocuses.current, 'canvas', on, 'onPollFocus')}
        />
      ) : null}
      <View
        style={[styles.safe, { paddingTop: insets.top || 0, paddingBottom: insets.bottom || 0 }]}
        pointerEvents="box-none"
      >
        <View style={styles.content} pointerEvents="box-none" onLayout={(event) => setContentTop(event.nativeEvent.layout.y)}>
          {/* Место шапки: сама она — в верхнем слое, над карточками опросов. */}
          <View style={{ height: navigationHeight }} pointerEvents="none" />
          {header ? (
            <View pointerEvents={touches}>
              <SlideHeader element={header} theme={theme} onPress={onHeaderPress} />
            </View>
          ) : null}
          <View style={styles.body} pointerEvents={touches} onLayout={(event) => setBodyTop(event.nativeEvent.layout.y)}>
            {body}
          </View>
        </View>
        {bottomRow ? (
          <View pointerEvents="box-none" onLayout={(event) => setBottomTop(event.nativeEvent.layout.y)}>
            {bottomRow}
          </View>
        ) : null}
      </View>
      <StoryPollLayer
        polls={polls}
        storyId={storyId}
        slideId={slide.id}
        transport={pollTransport}
        storage={pollStorage}
        texts={texts}
        slideHeight={height}
        insets={insets}
        bottom={bottomRow && bottomTop !== null ? bottomTop : null}
        onHold={(on) => pollReport(pollHolds.current, 'layer', on, 'onPollHold')}
        onFocus={(on) => pollReport(pollFocuses.current, 'layer', on, 'onPollFocus')}
        elapsed={clock}
        pointerEvents={touches}
      />
      {/* Шапка поверх карточек опросов (P8): карточка может зайти под неё, а прогресс, крестик и
          «Поделиться» видны и нажимаются; пустые места шапки касание пропускают. */}
      <View
        style={[styles.navigation, { top: (insets.top || 0) + CONTENT_PADDING }]}
        pointerEvents="box-none"
        onLayout={(event) => {
          const measured = event.nativeEvent.layout.height
          if (measured > 0) setNavigationHeight(measured)
        }}
      >
        <StoryNavigation
          count={count}
          current={current}
          progress={progress}
          skipped={skipped}
          onClose={onClose}
          closeLabel={texts.closeLabel}
          onShare={onShare}
          shareLabel={texts.shareLabel}
          renderIcon={renderIcon}
        />
      </View>
      {mediaState === 'loading' ? (
        <View style={styles.center} pointerEvents="none">
          <Loader />
        </View>
      ) : null}
      {mediaState === 'error' ? (
        <View style={styles.center} pointerEvents={touches}>
          <Button label={texts.retryText} size="lg" onPress={onRetry} />
        </View>
      ) : null}
    </View>
  )
}

/**
 * Текст-блок на своей высоте — по правилу карточек опросов (storyPollTop): `y_offset` % всей высоты
 * слайда, потом целиком в `region` между шапкой и кнопками (выше области — к её верху). С промокодом
 * (C12) он нажимается: код уходит в буфер обмена, сверху тост, просмотрщику — клик; без промокода
 * касания проходят сквозь него к слайду.
 */
function TextBlockSlot({ block, slideHeight, region, onCopy, elapsed }) {
  const [size, setSize] = useState(0)
  const top = storyPollTop(block.yOffset, slideHeight, region, size)
  const measure = (event) => setSize(event.nativeEvent.layout.height)
  // Шрифт проекта (DEV-4947): по имени, а нет его в приложении — системный шрифт `font_type`.
  const font = useStoryFontFamily(block.fontFamily, block.fontType)
  // Анимация появления (DEV-4948): сдвиг и прозрачность у всего блока; высота меряется без неё.
  const appear = useMemo(() => storyAnimationStyle(storyElementAnimation(block.element), elapsed), [block.element, elapsed])
  const content = (
    <StoryTextBlock
      text={block.text}
      fontSize={block.fontSize}
      lineHeight={block.lineHeight}
      color={block.color}
      backgroundColor={block.backgroundColor}
      backgroundOpacity={block.backgroundOpacity}
      align={block.align}
      bold={block.bold}
      italic={block.italic}
      fontFamily={font.fontFamily}
      // Жирное начертание шрифта проекта — 700: на Android `_bold` из assets берётся только с 700.
      boldWeight={block.fontFamily && font.fontFamily === block.fontFamily ? '700' : undefined}
    />
  )
  return (
    <>
      {font.probe}
      <Animated.View
        pointerEvents={block.promocode ? 'box-none' : 'none'}
        style={[styles.textBlock, { top }, appear]}
        onLayout={measure}
      >
        {block.promocode ? (
          <Pressable
            onPress={() => onCopy(block.promocode, block.element)}
            accessibilityRole="button"
            accessibilityLabel={block.text}
          >
            {content}
          </Pressable>
        ) : (
          content
        )}
      </Animated.View>
    </>
  )
}

/**
 * Элемент с анимацией появления (DEV-4948) — в Animated.View со стилем `style`; без анимации (или без
 * часов: старая лента, «уменьшить движение») — как есть, без обёртки.
 */
function Appear({ element, elapsed, style, children }) {
  const appear = useMemo(() => storyAnimationStyle(storyElementAnimation(element), elapsed), [element, elapsed])
  if (!appear) return children
  return <Animated.View style={[style, appear]}>{children}</Animated.View>
}

/**
 * Шапка слайда (элемент `header`, сторис v3, R1) — что у JS SDK: иконка, заголовок, подзаголовок;
 * вид — токены кита, одинаковый на всех платформах: круглая иконка 40, зазор 12, заголовок SM
 * Emphasized (body small), подзаголовок XS (caption) цвета Text/Secondary; строка — под шапкой
 * просмотра. Нажатие — хосту (`click` и ссылка, без ссылки — только `click`), без обработчика шапка не
 * нажимается.
 */
function SlideHeader({ element, theme, onPress }) {
  const { colors } = theme
  const title = hasText(element.title) ? element.title : null
  const subtitle = hasText(element.subtitle) ? element.subtitle : null
  const content = (
    <>
      {hasText(element.icon) ? <Image source={{ uri: element.icon.trim() }} style={styles.headerIcon} /> : null}
      <View style={styles.headerTexts}>
        {title ? (
          <Text style={[theme.typography[STORY_HEADER_STYLE.title], styles.headerText, { fontFamily: fontFor(theme, '600'), color: colors.textPrimary }]} numberOfLines={1}>
            {title}
          </Text>
        ) : null}
        {subtitle ? (
          <Text style={[theme.typography[STORY_HEADER_STYLE.subtitle], styles.headerText, { fontFamily: fontFor(theme, '400'), color: colors.textSecondary }]} numberOfLines={1}>
            {subtitle}
          </Text>
        ) : null}
      </View>
    </>
  )
  if (!onPress) return <View style={styles.headerRow}>{content}</View>
  return (
    <Pressable onPress={() => onPress(element)} style={styles.headerRow} accessibilityRole="link" accessibilityLabel={title || subtitle || undefined}>
      {content}
    </Pressable>
  )
}

/** Бренд и название товарного слайда. */
function ProductHeader({ product, theme }) {
  const { colors } = theme
  const font = fontFor(theme, '600')
  return (
    <View style={styles.header} pointerEvents="none">
      {hasText(product.brand) ? (
        <Text style={[styles.brand, { fontFamily: font, color: colors.textPrimary }]} numberOfLines={1}>
          {product.brand}
        </Text>
      ) : null}
      {hasText(product.name) ? (
        <Text style={[styles.name, { fontFamily: font, color: colors.textPrimary }]} numberOfLines={4}>
          {product.name}
        </Text>
      ) : null}
    </View>
  )
}

/**
 * Фон слайда, вписанный целиком (C1): видео (react-native-video) поверх превью, иначе картинка —
 * фон или, у видео без плеера, его превью. Монтируется заново на каждый новый слайд и на
 * «Повторить» (ключ — загрузка медиа у просмотрщика, C5). Перезапуск слайда (B3, F3) медиа не
 * перемонтирует: меняется только `epoch`, и видео перематывается к нулю.
 *
 * Готовность (C5) сообщается один раз: картинка — когда декодирована, видео — когда пошли кадры
 * (`onReady(durationMs?)` с длиной ролика, если она известна — C4). Не загрузилось — `onFailed`.
 * Нечего грузить — просмотрщик уже считает слайд готовым.
 *
 * Данные видео (`onData`, DEV-4951): метаданные (`onLoad`) и рост загруженного (`playableDuration`).
 *
 * Звук (C7): без звука видео не берёт аудиофокус (Android) и смешивается с чужим звуком, не
 * включаясь в беззвучном режиме (iOS); со звуком — фокус и обычное воспроизведение. Сессию после
 * закрытия возвращает сам react-native-video.
 */
function Backdrop({ slide, v3, onAudio, epoch, video: Video, playing, muted, onReady, onAnimationLoop, onFailed, onBuffering, onProgress, onEnd, onData }) {
  const [shown, setShown] = useState(false)
  // Данные видео (DEV-4951): метаданные и рост загруженного — для наблюдения за стартом у просмотрщика.
  const playable = useRef(0)
  const reported = useRef(false)
  const duration = useRef(null)
  const player = useRef(null)

  // Перезапуск (F3): та же загрузка, новая эпоха — видео к нулю. Эпоха монтирования — не перезапуск.
  const mountEpoch = useRef(epoch)
  useEffect(() => {
    if (epoch === mountEpoch.current) return
    try {
      player.current?.seek?.(0)
    } catch (error) {
      // Перемотка — удобство: не вышло — видео продолжит с места, часы всё равно с нуля.
    }
  }, [epoch])
  // Картинка: у видео — превью под роликом, у фото — сам `background`; без медиа (F9, R6) — ничего.
  const imageUri = isVideoSlide(slide, v3) ? slide.preview : isMediaSlide(slide, v3) ? slide.background : null
  const hasImage = hasText(imageUri)
  const resizeMode = storyBackgroundFit(slide, v3)

  // GIF фона: слайд идёт по большему из прохода и времени админки (G2). Байты качаются, только
  // если это GIF; ответ после ухода со слайда не нужен.
  const animatedUri = isVideoSlide(slide, v3) ? null : imageUri
  const loopReport = useRef(onAnimationLoop)
  loopReport.current = onAnimationLoop
  useEffect(() => {
    if (!hasText(animatedUri)) return undefined
    let active = true
    fetchGifLoopMs(animatedUri).then((loopMs) => {
      if (active && loopMs) loopReport.current && loopReport.current(loopMs)
    })
    return () => {
      active = false
    }
  }, [animatedUri])

  const ready = () => {
    if (reported.current) {
      // Длина пришла после первых кадров — пусть часы перейдут на позицию видео.
      if (duration.current) onReady && onReady(duration.current)
      return
    }
    reported.current = true
    onReady && onReady(duration.current || undefined)
  }
  const failed = () => onFailed && onFailed()

  // Видео со своим источником: кэш react-native-video (C6) — LRU 50 МБ на Android, shouldCache на iOS.
  const source = useRef({
    uri: slide.background,
    shouldCache: true,
    bufferConfig: { cacheSizeMB: VIDEO_CACHE_MB },
  }).current

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {hasImage ? (
        <Image
          source={{ uri: imageUri }}
          style={styles.fill}
          resizeMode={resizeMode}
          onLoad={Video ? undefined : ready}
          onError={Video ? undefined : failed}
        />
      ) : null}
      {Video ? (
        <Video
          ref={player}
          source={source}
          style={[styles.fill, { opacity: shown ? 1 : 0 }]}
          resizeMode={resizeMode}
          paused={!playing}
          muted={muted}
          repeat={false}
          playInBackground={false}
          playWhenInactive={false}
          disableFocus={muted}
          mixWithOthers={muted ? 'mix' : 'inherit'}
          ignoreSilentSwitch={muted ? 'obey' : 'ignore'}
          progressUpdateInterval={100}
          onLoad={(data) => {
            onData && onData()
            // Звук (R9): по дорожкам плеера; пустой список на iOS — неизвестно, кнопка остаётся.
            if (onAudio) onAudio(storyVideoHasAudio(data?.audioTracks, Platform.OS))
            const seconds = Number(data?.duration)
            if (Number.isFinite(seconds) && seconds > 0) duration.current = Math.round(seconds * 1000)
            if (reported.current && duration.current) onReady && onReady(duration.current)
          }}
          onReadyForDisplay={() => {
            setShown(true)
            ready()
          }}
          onProgress={(data) => {
            const loaded = Number(data?.playableDuration)
            if (Number.isFinite(loaded) && loaded > playable.current) {
              playable.current = loaded
              onData && onData()
            }
            const seconds = Number(data?.currentTime)
            if (!Number.isFinite(seconds)) return
            if (seconds > 0 && !reported.current) {
              setShown(true)
              ready()
            }
            onProgress && onProgress(Math.round(seconds * 1000))
          }}
          onBuffer={(data) => onBuffering && onBuffering(!!data?.isBuffering)}
          onEnd={() => onEnd && onEnd()}
          onError={() => onFailed && onFailed()}
        />
      ) : null}
    </View>
  )
}

/**
 * Белая квадратная карточка с картинкой товара: сторона — меньшее из ширины и высоты места.
 * Карточка не нажимается (I1): касания уходят под неё, в зоны листания слайдов, — иначе тап,
 * которым листают, открывал бы товар. Товар открывают только кнопки слайда (I2).
 */
function ProductPicture({ product, label }) {
  const [side, setSide] = useState(0)
  const uri = product.image_url_resized?.['520'] || product.image_url || product.picture
  return (
    <View
      style={styles.pictureSlot}
      pointerEvents="box-none"
      onLayout={(event) => {
        const { width, height } = event.nativeEvent.layout
        setSide(Math.max(0, Math.floor(Math.min(width, height - 32))))
      }}
    >
      {side > 0 ? (
        <View
          style={[styles.pictureCard, { width: side, height: side }]}
          pointerEvents="none"
          accessible
          accessibilityRole="image"
          accessibilityLabel={label}
        >
          {hasText(uri) ? <Image source={{ uri }} style={styles.picture} resizeMode="contain" /> : null}
        </View>
      ) : null}
    </View>
  )
}

/** Скрим сверху и снизу: растянутая альфа-рампа, снизу — перевёрнутая. */
function Scrim({ strength }) {
  const source = require('../../assets/personalization-scrim.png')
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <Image source={source} resizeMode="stretch" style={[styles.scrimTop, { opacity: strength }]} />
      <Image source={source} resizeMode="stretch" style={[styles.scrimBottom, { opacity: strength }]} />
    </View>
  )
}

/** Высота шапки до замера: полоски 2 + шаг 12 + строка крестика 32. */
const NAVIGATION_HEIGHT = 46
/** Поля содержимого слайда (Figma: content padding 16). */
const CONTENT_PADDING = 16
/** Шапка `header` сторис v3 (R1): иконка 40, зазор до текстов 12; кегли — SM Emphasized и XS кита. */
export const STORY_HEADER_STYLE = Object.freeze({ icon: 40, gap: 12, title: 'smEmphasized', subtitle: 'xsDefault' })
/** Размер дискового кэша видео react-native-video на Android, МБ (C6). */
const VIDEO_CACHE_MB = 50

const styles = StyleSheet.create({
  frame: { flex: 1, overflow: 'hidden' },
  fill: { ...StyleSheet.absoluteFillObject, width: '100%', height: '100%' },
  // Высоты явно: у локального ресурса Image подставляет свой размер в начало стиля.
  scrimTop: { position: 'absolute', top: 0, left: 0, width: '100%', height: '21%' },
  scrimBottom: { position: 'absolute', bottom: 0, left: 0, width: '100%', height: '14%', transform: [{ scaleY: -1 }] },
  textBlock: { position: 'absolute', left: 16, right: 16 },
  navigation: { position: 'absolute', left: CONTENT_PADDING, right: CONTENT_PADDING },
  safe: { flex: 1 },
  content: { flex: 1, padding: CONTENT_PADDING, gap: 16 },
  body: { flex: 1, gap: 16 },
  spacer: { flex: 1 },
  productColumn: { flex: 1, justifyContent: 'space-between' },
  header: { gap: 8 },
  brand: { fontSize: 20, lineHeight: 28, fontWeight: '600' },
  name: { fontSize: 16, lineHeight: 22, fontWeight: '600' },
  pictureSlot: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 16 },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: STORY_HEADER_STYLE.gap },
  headerIcon: { width: STORY_HEADER_STYLE.icon, height: STORY_HEADER_STYLE.icon, borderRadius: STORY_HEADER_STYLE.icon / 2 },
  headerTexts: { flex: 1, minWidth: 0 },
  headerText: { textAlign: 'left' },
  // Карточка картинки в макете всегда белая (#FFFFFF), в обеих схемах: фото товаров — на белом.
  pictureCard: { backgroundColor: '#FFFFFF', borderRadius: 12, padding: 16 },
  picture: { flex: 1, width: '100%' },
  bottomGroup: { gap: 16 },
  wide: { alignSelf: 'stretch' },
  sound: { width: 32, height: 32 },
  soundRow: { height: 64, paddingHorizontal: 16, justifyContent: 'center' },
  center: { ...StyleSheet.absoluteFillObject, alignItems: 'center', justifyContent: 'center' },
})
