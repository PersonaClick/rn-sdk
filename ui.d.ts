// Типы для '@personaClick/react-native-sdk/ui' — UI-кита дизайн-системы (см. ./ui.js).
import type { ComponentType, ForwardRefExoticComponent, ReactNode, RefAttributes } from 'react'

/** One step of the type scale, ready to spread into a RN style. */
export interface PersonalizationTextStyle {
  fontSize: number
  lineHeight: number
  fontWeight: '400' | '600'
  letterSpacing?: number
}

export type PersonalizationTypographyKey =
  'xsDefault' | 'xsEmphasized' | 'smDefault' | 'smEmphasized' | 'baseDefault' | 'baseEmphasized' | 'lgDefault' | 'lgEmphasized' | 'xlDefault' | 'xlEmphasized' | 'xl2Default' | 'xl2Emphasized' | 'xl3Default' | 'xl3Emphasized' | 'xl4Default' | 'xl4Emphasized' | 'xl5Default' | 'xl5Emphasized' | 'xl6Default' | 'xl6Emphasized'

/** @see ./constants/typography.constants */
export const PERSONALIZATION_TYPOGRAPHY: Record<PersonalizationTypographyKey, PersonalizationTextStyle>
export const PERSONALIZATION_FONT_WEIGHT: { regular: '400'; semibold: '600' }

export type PersonalizationSpacingKey =
  | 'xs' | 'sm' | 'md' | 'lg' | 'xl' | 'xl2' | 'xl3' | 'xl4' | 'xl5' | 'xl6' | 'xl7'
  | 'paddingX' | 'paddingY' | 'gapX' | 'gapY'
  | 'paddingModal' | 'gapModal' | 'paddingFullScreen' | 'gapFullScreen'

/** @see ./constants/spacing.constants */
export const PERSONALIZATION_SPACING: Record<PersonalizationSpacingKey, number>

export type PersonalizationRadiusKey =
  | 'xs' | 'sm' | 'md' | 'lg' | 'xl' | 'xl2' | 'xl3' | 'xl4' | 'xl5' | 'xl6' | 'xl7' | 'rounded'
  | 'buttonLg' | 'buttonMd' | 'buttonSm' | 'segmentedLg' | 'segmentedMd' | 'segmentedSm'
  | 'card' | 'toast' | 'modal'

/** @see ./constants/radius.constants */
export const PERSONALIZATION_RADIUS: Record<PersonalizationRadiusKey, number>

export type PersonalizationElevationKey =
  'none' | 'e1' | 'e2' | 'e3'

/** One shadow layer as authored in the design file (CSS blur, not platform blur). */
export interface PersonalizationShadowLayer {
  offsetY: number
  blur: number
  opacity: number
}

export interface PersonalizationElevationStep {
  android: { elevation: number }
  ios: {
    shadowColor?: string
    shadowOffset?: { width: number; height: number }
    shadowRadius?: number
    shadowOpacity: number
  }
  layers: PersonalizationShadowLayer[]
}

/** @see ./constants/elevation.constants */
export const PERSONALIZATION_ELEVATION: Record<PersonalizationElevationKey, PersonalizationElevationStep>

/** Icon name from the design system set. */
export type PersonalizationIconName = string

/**
 * Raw SVG sources, 32x32. React Native cannot render SVG on its own — pass the
 * string to a renderer such as `SvgXml` from react-native-svg.
 * @see ./constants/icons.constants
 */
export const PERSONALIZATION_ICONS: Record<PersonalizationIconName, string>
export const PERSONALIZATION_ICON_NAMES: PersonalizationIconName[]

/** Colour set for one scheme; values are hex or rgba() strings. */
export type PersonalizationColorSet = Record<string, string>

/**
 * Design system colours, one set per scheme.
 * Pick with `useColorScheme()` from react-native.
 * @see ./constants/colors.constants
 */
export const PERSONALIZATION_COLORS: {
  light: PersonalizationColorSet
  dark: PersonalizationColorSet
}

/**
 * Design system components. Pure React Native primitives, no native deps.
 *
 * SVG is not drawn by React Native itself: components that show an icon take the
 * source as a string (from `PERSONALIZATION_ICONS`) plus a render prop, so the
 * consumer picks the renderer (e.g. `SvgXml` from react-native-svg).
 * @see ./components/design-system
 */
export interface PersonalizationBadgeProps {
  label: string
  size?: 'lg' | 'md' | 'sm'
  /** `danger` is the discount badge on a product card. */
  view?: 'warning' | 'danger'
  style?: object
}
export const PersonalizationBadge: ComponentType<PersonalizationBadgeProps>

export interface PersonalizationTagProps {
  label: string
  view?: 'primary' | 'secondary'
  onRemove?: () => void
  renderRemoveIcon?: (svg: string, color: string) => ReactNode
  style?: object
}
export const PersonalizationTag: ComponentType<PersonalizationTagProps>

export type PersonalizationCheckboxState = 'unchecked' | 'checked' | 'indeterminate'

export interface PersonalizationCheckboxProps {
  state?: PersonalizationCheckboxState
  disabled?: boolean
  onChange?: (state: PersonalizationCheckboxState) => void
  /** Заливка отмеченного (и неопределённого) вместо Button/Primary. */
  checkedColor?: string
  /** Галка и черта вместо Text/Light Primary. */
  checkColor?: string
  /** Заливка пустого вместо Background/Input. */
  uncheckedColor?: string
  /** Рамка пустого вместо Line/Input. */
  borderColor?: string
  style?: object
}
export const PersonalizationCheckbox: ComponentType<PersonalizationCheckboxProps>

export interface PersonalizationCheckboxWithLabelProps extends PersonalizationCheckboxProps {
  label: string
}
export const PersonalizationCheckboxWithLabel: ComponentType<PersonalizationCheckboxWithLabelProps>

export interface PersonalizationLoaderProps {
  size?: number
  duration?: number
  style?: object
}
export const PersonalizationLoader: ComponentType<PersonalizationLoaderProps>

export interface PersonalizationEmptyStateProps {
  message: string
  style?: object
}
export const PersonalizationEmptyState: ComponentType<PersonalizationEmptyStateProps>

export interface PersonalizationButtonProps {
  label?: string
  size?: 'lg' | 'md' | 'sm'
  view?: 'primary' | 'secondary' | 'ghost'
  disabled?: boolean
  onPress?: () => void
  iconStart?: string
  iconEnd?: string
  /** Over a dark image: secondary and ghost take the inverted palette. */
  onDark?: boolean
  /** The `rounded` radius instead of the size's one: an icon-only button becomes a circle. */
  rounded?: boolean
  renderIcon?: (svg: string, color: string, size: number) => ReactNode
  style?: object
}
export const PersonalizationButton: ComponentType<PersonalizationButtonProps>

export interface PersonalizationButtonGroupItem {
  icon: string
  /** Icon for the selected segment; falls back to `icon`. */
  activeIcon?: string
}

export interface PersonalizationButtonGroupProps {
  items: PersonalizationButtonGroupItem[]
  selectedIndex?: number
  size?: 'md' | 'sm'
  onSelect?: (index: number) => void
  renderIcon?: (svg: string, color: string, size: number) => ReactNode
  style?: object
}
export const PersonalizationButtonGroup: ComponentType<PersonalizationButtonGroupProps>

export interface PersonalizationInputFieldProps {
  value?: string
  placeholder?: string
  size?: 'lg' | 'md' | 'sm'
  type?: 'search' | 'input' | 'select'
  disabled?: boolean
  onChangeText?: (text: string) => void
  onSubmitEditing?: () => void
  onClear?: () => void
  onSelectPress?: () => void
  renderIcon?: (svg: string, color: string, size: number) => ReactNode
  style?: object
}
export const PersonalizationInputField: ComponentType<PersonalizationInputFieldProps>

export interface PersonalizationTitleProps {
  title: string
  leading?: ReactNode
  trailing?: ReactNode
  style?: object
}
export const PersonalizationTitle: ComponentType<PersonalizationTitleProps>

/** Text link: "Cancel" next to the search field, "Clear" next to a label. */
export interface PersonalizationLinkProps {
  label: string
  onPress?: () => void
  style?: object
}
export const PersonalizationLink: ComponentType<PersonalizationLinkProps>

export interface PersonalizationAccordionProps {
  label: string
  count?: number
  expanded?: boolean
  onToggle?: (expanded: boolean) => void
  renderIcon?: (svg: string, color: string, size: number) => ReactNode
  style?: object
}
export const PersonalizationAccordion: ComponentType<PersonalizationAccordionProps>

export interface PersonalizationListLabelProps {
  label: string
  style?: object
}
export const PersonalizationListLabel: ComponentType<PersonalizationListLabelProps>

export interface PersonalizationDotsProps {
  count: number
  selectedIndex?: number
  style?: object
}
export const PersonalizationDots: ComponentType<PersonalizationDotsProps>

export interface PersonalizationCountProps {
  prefix: string
  shown: number
  separator: string
  total: number
  style?: object
}
export const PersonalizationCount: ComponentType<PersonalizationCountProps>

export interface PersonalizationRatingProps {
  value: string
  reviews: number
  renderIcon?: (svg: string, color: string, size: number) => ReactNode
  style?: object
}
export const PersonalizationRating: ComponentType<PersonalizationRatingProps>

export interface PersonalizationSearchResultsTitleProps {
  title: string
  selectedViewIndex?: number
  onBack?: () => void
  onViewChange?: (index: number) => void
  onFilters?: () => void
  onSort?: () => void
  showFiltersButton?: boolean
  showSortButton?: boolean
  /** `count` не задан — число ещё неизвестно (выдача грузится): кнопки на месте, строки «Найдено» нет. */
  results?: { prefix: string; count?: number; suffix: string }
  filters?: Array<{ label: string; onRemove: () => void }>
  renderIcon?: (svg: string, color: string, size: number) => ReactNode
  style?: object
}
export const PersonalizationSearchResultsTitle: ComponentType<PersonalizationSearchResultsTitleProps>

/**
 * Design system theme. Overrides are partial — anything left out keeps the value
 * from the design file. Colours are per scheme: a light-only override changes
 * nothing in dark.
 * @see ./theme/personalization-theme
 */
export interface PersonalizationThemeOverride {
  colors?: {
    light?: PersonalizationColorSet
    dark?: PersonalizationColorSet
  }
  radius?: Partial<Record<PersonalizationRadiusKey, number>>
  fontFamily?: { regular?: string; emphasized?: string }
}

export interface PersonalizationResolvedTheme {
  /** Already resolved for the current scheme, not a light/dark pair. */
  colors: PersonalizationColorSet
  radius: Record<PersonalizationRadiusKey, number>
  typography: Record<PersonalizationTypographyKey, PersonalizationTextStyle>
  fontFamily: { regular?: string; emphasized?: string }
}

export const PersonalizationThemeProvider: ComponentType<{
  theme?: PersonalizationThemeOverride
  children?: ReactNode
}>

/**
 * Forces a colour scheme on a subtree: the kit inside takes the `scheme` set instead of the
 * system one. `null` (or no provider) follows the system, as before. Theme overrides still apply
 * for the forced scheme.
 */
export const PersonalizationColorSchemeProvider: ComponentType<{
  scheme?: 'light' | 'dark' | null
  children?: ReactNode
}>

export function usePersonalizationTheme(): PersonalizationResolvedTheme

export interface PersonalizationProductImageProps {
  source?: object
  aspect?: 'square' | 'landscape' | 'portrait'
  style?: object
}
export const PersonalizationProductImage: ComponentType<PersonalizationProductImageProps>

/**
 * Метка «Закреплена»: звезда в круге Semantic/Warning, 24x24. В сторис — кампания, закреплённая в ленте
 * правилами блока (`pinned`); к «Сохранить» (`favorite`) отношения не имеет.
 */
export interface PersonalizationPinnedBadgeProps {
  renderIcon?: (svg: string, color: string, size: number) => ReactNode
  style?: object
}
export const PersonalizationPinnedBadge: ComponentType<PersonalizationPinnedBadgeProps>
/** @deprecated прежнее имя — `PersonalizationPinnedBadgeProps`. */
export type PersonalizationFavoritesBadgeProps = PersonalizationPinnedBadgeProps
/** @deprecated прежнее имя — `PersonalizationPinnedBadge` (метка закреплённой кампании). */
export const PersonalizationFavoritesBadge: ComponentType<PersonalizationPinnedBadgeProps>

export interface PersonalizationProductCardProps {
  type?: 'carousel' | 'grid' | 'list'
  source?: object
  /** Aspect of the image; the card grows with it. */
  imageAspect?: 'square' | 'landscape' | 'portrait'
  brand?: string
  name: string
  rating?: { value: string; reviews: number }
  /** Рисовать ли переданный рейтинг. По умолчанию `true`. */
  showRating?: boolean
  price: string
  oldPrice?: string
  /** e.g. "-15%" — rendered as a danger badge. */
  discount?: string
  actionText?: string
  onAction?: () => void
  /** Нажатие на карточку целиком (не на кнопку) — открыть товар. */
  onPress?: () => void
  renderIcon?: (svg: string, color: string, size: number) => ReactNode
  style?: object
}
export const PersonalizationProductCard: ComponentType<PersonalizationProductCardProps>

/** Product data for the catalogue layouts. Strings come pre-formatted. */
export interface PersonalizationProduct {
  id: string
  name: string
  price: string
  source?: object
  brand?: string
  rating?: { value: string; reviews: number }
  oldPrice?: string
  discount?: string
  actionText?: string
  /** Ссылка товара (`url` ответа API). */
  url?: string | null
  /** Диплинк платформы запуска: `deeplink_android` на Android, `deeplink_ios` на iOS. */
  deeplink?: string | null
}

export interface PersonalizationProductsListProps {
  layout?: 'carousel' | 'grid' | 'list'
  products: PersonalizationProduct[]
  imageAspect?: 'square' | 'landscape' | 'portrait'
  /** Рисовать ли рейтинг товаров. По умолчанию `true`. */
  showRating?: boolean
  onProductAction?: (product: PersonalizationProduct) => void
  onProductPress?: (product: PersonalizationProduct) => void
  onFirstVisibleChanged?: (index: number) => void
  renderIcon?: (svg: string, color: string, size: number) => ReactNode
  /** Поля вокруг ленты; прокручиваются вместе с ней. */
  contentContainerStyle?: object
  style?: object
}
export const PersonalizationProductsList: ComponentType<PersonalizationProductsListProps>

/** Блок товаров хоста: заголовок, товары, у карусели — «Show all» и точки. */
export interface PersonalizationProductsBlockProps {
  layout?: 'carousel' | 'grid' | 'list'
  /** Нет или пустая строка — без строки заголовка (и без «Show all»). */
  title?: string
  showAllText?: string
  onShowAll?: () => void
  /** Точки под каруселью. По умолчанию `false`: лента прокручивается свободно, а не постранично. */
  showDots?: boolean
  products: PersonalizationProduct[]
  imageAspect?: 'square' | 'landscape' | 'portrait'
  /** Рисовать ли рейтинг товаров. По умолчанию `true`. */
  showRating?: boolean
  onProductAction?: (product: PersonalizationProduct) => void
  onProductPress?: (product: PersonalizationProduct) => void
  renderIcon?: (svg: string, color: string, size: number) => ReactNode
  style?: object
}
export const PersonalizationProductsBlock: ComponentType<PersonalizationProductsBlockProps>

export interface PersonalizationSuggestion {
  id: string
  title: string
  /** Price for a product, parent category for a category. */
  subtitle?: string
  source?: object
}

export interface PersonalizationSuggestionRowProps {
  kind?: 'product' | 'category'
  title: string
  subtitle?: string
  source?: object
  highlight?: string
  onPress?: () => void
  renderIcon?: (svg: string, color: string, size: number) => ReactNode
  style?: object
}
export const PersonalizationSuggestionRow: ComponentType<PersonalizationSuggestionRowProps>

/** Instant search screen: field with Cancel, recent searches, suggestions, categories, products. */
export interface PersonalizationInstantSearchProps {
  query?: string
  placeholder?: string
  cancelText?: string
  onCancel?: () => void
  onQueryChange?: (text: string) => void
  onSubmit?: (text: string) => void
  recentLabel?: string
  clearText?: string
  onClearRecent?: () => void
  recentSearches?: string[]
  /** The primary tag closing the recent searches row. */
  moreText?: string
  onMoreRecent?: () => void
  onRecentPress?: (item: string) => void
  onRecentRemove?: (item: string) => void
  suggestions?: string[]
  onSuggestionPress?: (item: string) => void
  categoriesLabel?: string
  categories?: PersonalizationSuggestion[]
  onCategoryPress?: (item: PersonalizationSuggestion) => void
  productsLabel?: string
  products?: PersonalizationSuggestion[]
  onProductPress?: (item: PersonalizationSuggestion) => void
  renderIcon?: (svg: string, color: string, size: number) => ReactNode
  style?: object
}
export const PersonalizationInstantSearch: ComponentType<PersonalizationInstantSearchProps>

export interface PersonalizationFilterOption {
  id: string
  label: string
  checked?: boolean
}

export interface PersonalizationFilterRangeSection {
  kind: 'range'
  id: string
  title: string
  fromLabel: string
  toLabel: string
  from?: string
  to?: string
  /** Select fields instead of inputs; the host opens the list. */
  select?: boolean
  /** Hints for the empty fields, e.g. the bounds of the range. */
  fromPlaceholder?: string
  toPlaceholder?: string
}

export interface PersonalizationFilterOptionsSection {
  kind: 'options'
  id: string
  title: string
  options: PersonalizationFilterOption[]
  /** Options beyond this count hide behind the accordion (default 5). */
  collapsedCount?: number
  showMoreText?: string
  showLessText?: string
}

export type PersonalizationFilterSection = PersonalizationFilterRangeSection | PersonalizationFilterOptionsSection

/** Filters screen: title with close, range and checkbox sections, reset / apply. */
export interface PersonalizationFiltersProps {
  title: string
  onClose?: () => void
  sections?: PersonalizationFilterSection[]
  resetText?: string
  applyText?: string
  onReset?: () => void
  onApply?: (sections: PersonalizationFilterSection[]) => void
  onOptionToggle?: (sectionId: string, optionId: string, checked: boolean) => void
  onRangeChange?: (sectionId: string, from: string, to: string) => void
  onRangeSelectPress?: (sectionId: string, isFrom: boolean) => void
  renderIcon?: (svg: string, color: string, size: number) => ReactNode
  style?: object
}
export const PersonalizationFilters: ComponentType<PersonalizationFiltersProps>

/**
 * In-app popup: image, title, text, action and close buttons. The round cross is always
 * there, over the content in the top-right corner. A modal casts the Elevation 3 shadow.
 */
export interface PersonalizationInAppPopupProps {
  view?: 'image' | 'imageBackground' | 'text' | 'icon'
  presentation?: 'modal' | 'fullscreen'
  title?: string
  text?: string
  /** Empty — no action button. */
  actionText?: string
  /** Empty — no text close button, the cross stays. */
  closeText?: string
  source?: object
  icon?: ReactNode
  renderIcon?: (svg: string, color: string, size: number) => ReactNode
  onAction?: () => void
  onClose?: () => void
  style?: object
}

export const PersonalizationInAppPopup: ComponentType<PersonalizationInAppPopupProps>

export interface PersonalizationCatalogProps {
  header?: ReactNode
  layout?: 'grid' | 'list'
  products: PersonalizationProduct[]
  imageAspect?: 'square' | 'landscape' | 'portrait'
  /** Рисовать ли рейтинг товаров. По умолчанию `true`. */
  showRating?: boolean
  onProductAction?: (product: PersonalizationProduct) => void
  onProductPress?: (product: PersonalizationProduct) => void
  /** Текст пустой выдачи; показывается вместо плитки, когда товаров нет. */
  emptyText?: string
  /** Текст ошибки загрузки; показывается вместо плитки и пустой выдачи, когда товаров нет. */
  errorText?: string
  /** Кнопка под текстом ошибки. */
  retryText?: string
  onRetry?: () => void
  loading?: boolean
  count?: { prefix: string; shown: number; separator: string; total: number }
  loadMoreText?: string
  onLoadMore?: () => void
  renderIcon?: (svg: string, color: string, size: number) => ReactNode
  style?: object
}
export const PersonalizationCatalog: ComponentType<PersonalizationCatalogProps>

/** Плашка тоста: текст в пилюле, Background/Float, Elevation 2. На экран её выводит презентер. */
export interface PersonalizationToastProps {
  text: string
  style?: object
}
export const PersonalizationToast: ComponentType<PersonalizationToastProps>

export type PersonalizationToastPosition = 'top' | 'bottom'

/** Ручка презентера тоста (ref). */
export interface PersonalizationToastHandle {
  /**
   * Показать тост. Тост, который ещё на экране, заменяется, таймер перезапускается.
   * По умолчанию снизу, 2000 мс. Пустой текст — ничего не происходит.
   */
  show(text: string, position?: PersonalizationToastPosition, duration?: number): void
  /** Убрать тост сейчас (растворением). */
  hide(): void
}

/**
 * Показывает тост поверх экрана: кладётся последним ребёнком в корень экрана или модалки и
 * растягивается на него. Касаний не перехватывает.
 */
export interface PersonalizationToastPresenterProps {
  /**
   * Свои отступы безопасной зоны (например из react-native-safe-area-context). Без них —
   * core SafeAreaView: на iOS системные отступы, на Android нулевые.
   */
  insets?: { top?: number; bottom?: number; left?: number; right?: number }
  /** Тост ушёл: истёк duration или вызван hide(). При замене новым тостом не вызывается. */
  onHide?: () => void
  style?: object
}
export const PersonalizationToastPresenter: ForwardRefExoticComponent<
  PersonalizationToastPresenterProps & RefAttributes<PersonalizationToastHandle>
>

/**
 * Штрихкод Code 128: чёрные полосы без фона, 42 в высоту, ширина — число модулей x модуль,
 * кратный пикселю (до 232). Строку не закодировать (пустая, не ASCII 32…126) — не рисуется.
 */
export interface PersonalizationBarcodeProps {
  code: string
  style?: object
}
export const PersonalizationBarcode: ComponentType<PersonalizationBarcodeProps>

/** Поле секции Info карты лояльности: подпись и значение. */
export interface PersonalizationLoyaltyCardField {
  label?: string
  value?: string
}

/**
 * Карта лояльности в духе пропуска Apple Wallet: шапка с логотипом и балансом, лента с эмблемой
 * и штампами, поля, штрихкод. Всё содержимое даёт хост; пустые секции не рисуются.
 */
export interface PersonalizationLoyaltyCardProps {
  /** Логотип: высота 33, ширина по пропорции картинки. Кит его не красит. */
  logoSource?: object
  /** Тонировка логотипа, если он одноцветный. */
  logoTintColor?: string
  balanceLabel?: string
  balanceValue?: string
  /** Картинка ленты, обрезается по центру. */
  stripeSource?: object
  /** Эмблема уровня поверх ленты справа. */
  emblemSource?: object
  /** Сколько штампов закрыто; зажимается в 0…stampsTotal. */
  stamps?: number
  /** Сколько штампов всего; 0 — ряда нет. */
  stampsTotal?: number
  fields?: PersonalizationLoyaltyCardField[]
  /** Код для штрихкода Code 128; пусто или не закодировать — секции нет. */
  code?: string
  /** Фон карты вместо Background/Card. */
  cardColor?: string
  /** Цвет подписей и значений вместо Text/Primary. */
  contentColor?: string
  renderIcon?: (svg: string, color: string, size: number) => ReactNode
  style?: object
}
export const PersonalizationLoyaltyCard: ComponentType<PersonalizationLoyaltyCardProps>

// --- Сторис V2: визуальные компоненты -------------------------------------------------------------

/**
 * Состояние обложки сторис: кольцо Button/Primary, Semantic/Warning + звезда (`pinned` — кампания
 * закреплена правилами блока, «Закреплена»; не «Сохранить»), Neutral Subtle, скелетон.
 */
export type PersonalizationStoryCoverState = 'default' | 'pinned' | 'viewed' | 'skeleton'

/**
 * Обложка сторис 88x88: кольцо состояния и картинка в круге 76. `segments` делит кольцо на дуги
 * по слайдам; показанные — цветом Brand/Primary 65 %.
 */
export interface PersonalizationStoryCoverProps {
  source?: object
  state?: PersonalizationStoryCoverState
  segments?: number
  /** Индексы показанных слайдов (сегмент i отмечен, если показан слайд i) или их число — первые столько. */
  seenSegments?: number | number[]
  /** Иконка кита (SVG из `PERSONALIZATION_ICONS`) в круге вместо картинки, например папка «Сохранённые». */
  icon?: string
  /** Цвет иконки `icon`, по умолчанию Text/Primary. */
  iconColor?: string
  /**
   * Видео-превью кампании (`avatar_video` ленты v3): http(s)-ссылка на mp4. Играет в круге без звука и
   * по кругу поверх `source` (постера); без react-native-video, на 2G / 3G, при «уменьшить движение» и
   * при ошибке загрузки — только постер.
   */
  video?: string
  /** Видео-превью на паузе. */
  videoPaused?: boolean
  /** Звезда бейджа закреплённой сторис и иконка `icon`; без него — встроенные иконки. */
  renderIcon?: (svg: string, color: string, size: number) => ReactNode
  style?: object
}
export const PersonalizationStoryCover: ComponentType<PersonalizationStoryCoverProps>

/** Сторис в ленте: обложка и подпись до двух строк с многоточием, колонка шириной 88. */
export interface PersonalizationStoryPreviewProps extends PersonalizationStoryCoverProps {
  title?: string
  onPress?: () => void
}
export const PersonalizationStoryPreview: ComponentType<PersonalizationStoryPreviewProps>

/** Сторис для ленты: как у StoryPreview, плюс id. */
export interface PersonalizationStoriesBarItem {
  id: string | number
  title?: string
  source?: object
  state?: Exclude<PersonalizationStoryCoverState, 'skeleton'>
  segments?: number
  seenSegments?: number | number[]
  /** Иконка вместо картинки (как у StoryCover). */
  icon?: string
  iconColor?: string
  /** Видео-превью (как у StoryCover): плеер есть только у видимых ячеек ленты. */
  video?: string
}

/** Лента сторис: шаг 16, поля 16 (меняются через `contentContainerStyle`); `loading` — скелетоны. */
export interface PersonalizationStoriesBarProps {
  stories?: PersonalizationStoriesBarItem[]
  loading?: boolean
  /** Сколько скелетонов при загрузке, по умолчанию 4. */
  skeletonCount?: number
  onStoryPress?: (story: PersonalizationStoriesBarItem, index: number) => void
  renderIcon?: (svg: string, color: string, size: number) => ReactNode
  /** Видео-превью на паузе (кроме того, они стоят, пока приложение не активно). */
  videoPaused?: boolean
  contentContainerStyle?: object
  style?: object
}
export const PersonalizationStoriesBar: ComponentType<PersonalizationStoriesBarProps>

/** Полоски слайдов: до `current` залиты, текущий — на `progress` (0…1 или Animated.Value). */
export interface PersonalizationStoryProgressProps {
  count: number
  current?: number
  progress?: number | object
  style?: object
}
export const PersonalizationStoryProgress: ComponentType<PersonalizationStoryProgressProps>

/**
 * Шапка просмотра: полоски слайдов и крестик 32 (Text/Secondary, 65 %). С `onShare` слева от
 * крестика (зазор 8) — кнопка «Поделиться» того же вида.
 */
export interface PersonalizationStoryNavigationProps extends PersonalizationStoryProgressProps {
  onClose?: () => void
  /** Подпись крестика для скринридера, по умолчанию «Close». */
  closeLabel?: string
  /** «Поделиться»; `anchor` — тег кнопки (поповер системного окна на iPad). Без него кнопки нет. */
  onShare?: (anchor: number | null) => void
  /** Подпись «Поделиться» для скринридера, по умолчанию «Share». */
  shareLabel?: string
  /** Крестик; без него — встроенная иконка. */
  renderIcon?: (svg: string, color: string, size: number) => ReactNode
}
export const PersonalizationStoryNavigation: ComponentType<PersonalizationStoryNavigationProps>

export type PersonalizationStoryPriceType = 'price' | 'discount' | 'promoCode'

/**
 * Плашка цены товарного слайда (коробка #F2F2F2 95 %, текст всегда тёмный). Валюта отделяется
 * от суммы по хвосту строки. Нажатие на промокод копирует его в буфер, показывает тост через
 * `toastRef` и зовёт `onPromoCopied`.
 */
export interface PersonalizationStoryPriceProps {
  type?: PersonalizationStoryPriceType
  /** Отформатированная цена, например «1 190 900 ₽». */
  price: string
  oldPrice?: string
  /** Для `discount`, например «10%». */
  discount?: string
  /** Для `promoCode`. */
  promoCode?: string
  /** Подпись над промокодом, по умолчанию «Promo code». */
  promoCaption?: string
  /** Текст тоста после копирования, по умолчанию «Copied». Пусто — без тоста. */
  copiedText?: string
  toastRef?: { current: PersonalizationToastHandle | null }
  /** Где тост, по умолчанию сверху. */
  toastPosition?: PersonalizationToastPosition
  onPromoCopied?: (code: string) => void
  renderIcon?: (svg: string, color: string, size: number) => ReactNode
  style?: object
}
export const PersonalizationStoryPrice: ComponentType<PersonalizationStoryPriceProps>

/** Обратный отсчёт: одна пилюля (`merged`) или четыре коробки (`separate`); тик раз в секунду. */
export interface PersonalizationStoryTimerProps {
  endTime: Date | number | string
  view?: 'merged' | 'separate'
  /** Подписи единиц, по умолчанию d / h / m / s. */
  labels?: { days?: string; hours?: string; minutes?: string; seconds?: string }
  /** Отсчёт дошёл до нуля (один раз). */
  onEnd?: () => void
  style?: object
}
export const PersonalizationStoryTimer: ComponentType<PersonalizationStoryTimerProps>

/**
 * Текст на слайде. Видимый `backgroundColor` — сплошной блок (скругление 12, поля 12/16 у кегля
 * больше 30, иначе 8/16, текст Text/Light Primary); иначе прозрачный, без полей (Text/Primary).
 * Пресеты: large 48/48, medium 30/36, small 20/24.
 */
export interface PersonalizationStoryTextBlockProps {
  text: string
  preset?: 'large' | 'medium' | 'small'
  fontSize?: number
  lineHeight?: number
  color?: string
  backgroundColor?: string
  /** Прозрачность фона 0…1 (подложка под текстом, текст остаётся непрозрачным), по умолчанию 1. */
  backgroundOpacity?: number
  /** Сплошной блок без своего цвета — фон Semantic/Info. */
  solid?: boolean
  align?: 'left' | 'center' | 'right'
  bold?: boolean
  italic?: boolean
  fontFamily?: string
  /** Насыщенность жирного (`bold`), по умолчанию `'600'`. */
  boldWeight?: string
  style?: object
}
export const PersonalizationStoryTextBlock: ComponentType<PersonalizationStoryTextBlockProps>

/**
 * Низ слайда с товарами: пилюля «Used products» (строка 64) и лист Background/Card с каруселью.
 * `expanded` + `onToggle` — управляемый режим, без них компонент помнит сам.
 */
export interface PersonalizationStoryUsedProductsProps {
  products?: PersonalizationProduct[]
  expanded?: boolean
  onToggle?: (expanded: boolean) => void
  /** По умолчанию «Used products». */
  showText?: string
  /** По умолчанию «Hide products». */
  hideText?: string
  /** Слот в начале строки — кнопка звука видео-слайда. */
  leading?: ReactNode
  onProductPress?: (product: PersonalizationProduct) => void
  renderIcon?: (svg: string, color: string, size: number) => ReactNode
  style?: object
}
export const PersonalizationStoryUsedProducts: ComponentType<PersonalizationStoryUsedProductsProps>

/** Элемент слайда как его отдаёт API (`button`, `product`, `products`, `text_block`, `header`). */
export type PersonalizationStoryElement = Record<string, unknown> & { type: string }

/** Слайд сторис как его отдаёт `getStories`: `type` — `image`, `video` или `""` (товарный). */
export type PersonalizationStorySlide = Record<string, unknown> & {
  id: string | number
  type?: string
  background?: string
  background_color?: string
  preview?: string
  /** Секунды. */
  duration?: number
  elements?: PersonalizationStoryElement[]
}

/** Сторис как её отдаёт `getStories(code)` (`stories` блока). */
export type PersonalizationStory = Record<string, unknown> & {
  id: string | number
  name?: string
  avatar?: string
  viewed?: boolean
  pinned?: boolean
  start_position?: number
  slides: PersonalizationStorySlide[]
}

/** Тексты сторис V2 — одни имена на всех платформах (D). По умолчанию английские. */
export interface PersonalizationStoriesTexts {
  /** Подпись над промокодом, если у элемента `product` нет своего `title`. По умолчанию «Promo code». */
  promoCaption?: string
  /** Тост после копирования промокода, по умолчанию «Copied». */
  promoCopiedText?: string
  /** Кнопка товарного слайда без элементов `button`, по умолчанию «More info». */
  productButtonText?: string
  /** Пилюля карусели, если у элемента `products` нет своих `labels`, по умолчанию «Used products». */
  showProductsText?: string
  /** По умолчанию «Hide products». */
  hideProductsText?: string
  /** Кнопка, когда медиа не загрузилось, по умолчанию «Retry». */
  retryText?: string
  /** Для скринридера: крестик («Close»), звук включён («Sound on») и выключен («Sound off»). */
  closeLabel?: string
  soundOnLabel?: string
  soundOffLabel?: string
}

/**
 * Полноэкранный просмотр сторис (нативная Modal). В сеть не ходит и ничего не трекает — о показе
 * слайда и нажатиях сообщает колбэками. Медиа вписывается целиком; касание по третям (центр —
 * ничего), удержание и перетаскивание — пауза, свайп вниз — закрыть, вбок — соседняя сторис;
 * сторис открывается с первого невиденного слайда (`seen`). Пауза в фоне, видео по своей длине,
 * «Повторить» при ошибке медиа, звук помнится до конца процесса.
 */
export interface PersonalizationStoryViewerProps extends PersonalizationStoriesTexts {
  visible: boolean
  stories: PersonalizationStory[]
  /** С какой сторис открыть. Смена при открытом просмотре листает к ней внутри него. */
  initialStoryIndex?: number
  /** С какого слайда открыть эту сторис — в обход «первого невиденного». */
  initialSlideIndex?: number
  /** Новое значение при открытом просмотре — снова листать к `initialStoryIndex`, даже если индекс тот же. */
  openRequest?: number
  /** Виденные слайды `{ [storyId]: slideId[] }` — с какого слайда открывать сторис. */
  seen?: Record<string, string[]>
  /** Пауза хоста. */
  paused?: boolean
  /** Просмотр закрылся сам (крестик, свайп, «назад», конец ленты); слайд на экране, если он был. */
  onClose?: (story?: PersonalizationStory | null, slide?: PersonalizationStorySlide | null) => void
  onSlideView?: (story: PersonalizationStory, slide: PersonalizationStorySlide) => void
  onButtonPress?: (story: PersonalizationStory, slide: PersonalizationStorySlide, button: PersonalizationStoryElement) => void
  /**
   * Товар: карточка с картинкой товара или кнопка товарного слайда без элементов `button`
   * (element — элемент `product`), или товар карусели (element — `{ type: 'product', item }`).
   */
  onProductPress?: (
    story: PersonalizationStory,
    slide: PersonalizationStorySlide,
    product: Record<string, unknown>,
    element: PersonalizationStoryElement,
  ) => void
  /** Промокод скопирован — из плашки цены (элемент `product`) или из текст-блока. */
  onPromoCopied?: (story: PersonalizationStory, slide: PersonalizationStorySlide, code: string, element: PersonalizationStoryElement) => void
  /** Свои отступы безопасной зоны; без них — core SafeAreaView на iOS, статус-бар и навигационная панель на Android. */
  insets?: { top?: number; bottom?: number; left?: number; right?: number }
  /** Иконки; без него — встроенные иконки сторис. */
  renderIcon?: (svg: string, color: string, size: number) => ReactNode
}
/**
 * Просмотр сторис. Пропсы v3 (`PersonalizationStoryViewerV3Props`: «Поделиться», опросы, правила ленты
 * API v3) — необязательные: без них просмотр ведёт себя как раньше.
 */
export const PersonalizationStoryViewer: ComponentType<PersonalizationStoryViewerV3Props>

// --- Виджеты с данными SDK ------------------------------------------------------------------------

/** Категория из поиска: из подсказок (есть id) или из популярных категорий пустого запроса. */
export interface PersonalizationSearchCategory {
  id: string | null
  name: string
  url: string | null
}

/** Товар ответа поиска как его отдаёт API (`search`), без преобразований. */
export type PersonalizationSearchProduct = Record<string, unknown> & {
  id: string
  name: string
  price: number
  price_formatted?: string
  oldprice?: number
  oldprice_formatted?: string
  discount?: number
  picture?: string
  image_url?: string
  brand?: string
  url?: string
  currency?: string
}

/**
 * Источник блока рекомендаций — ровно один. `code` — рекомендации (`recommend(code, { extended: 1 })`:
 * заголовок и товары); `itemId` / `categoryId` — товар и категория для «похожих» и «с этим
 * покупают», `locations` — локации. `collectionId` — коллекция (`getCollection`): товары без
 * заголовка.
 */
export type PersonalizationRecommenderBlockSource =
  | {
      code: string
      collectionId?: undefined
      itemId?: string | number
      categoryId?: string | number
      locations?: string
    }
  | {
      collectionId: string | number
      code?: undefined
      itemId?: undefined
      categoryId?: undefined
      locations?: undefined
    }

export interface PersonalizationRecommenderBlockOptions {
  /** Явный инстанс; иначе резолв по shopId через фасад. */
  sdk?: unknown
  /** Магазин при нескольких зарегистрированных; без него — единственный. */
  shopId?: string
  /** По умолчанию `carousel`. */
  layout?: 'carousel' | 'grid' | 'list'
  /** Не задан — заголовок из ответа (у коллекции его нет); пустая строка — без строки заголовка. */
  title?: string | null
  /** Сколько товаров показать (обрезка на клиенте); не задан — все. */
  limit?: number
  /** Меньше товаров — блок скрыт. По умолчанию 1. */
  minProducts?: number
  imageAspect?: 'square' | 'landscape' | 'portrait'
  /** Кнопка на карточке; не задан — без кнопки. */
  actionText?: string
  /** «Show all» в заголовке карусели. */
  showAllText?: string
  onShowAll?: () => void
  /** Точки под каруселью. По умолчанию `false`. */
  showDots?: boolean
  /** Рейтинг в карточках. В API его нет, поэтому по умолчанию выключен. */
  showRating?: boolean
  /** Нажатие на товар; у блока с `code` перед ним ставится источник `dynamic` с кодом. */
  onProductPress?: (product: PersonalizationProduct) => void
  /** Кнопка карточки (`actionText`); у блока с `code` перед ней тоже ставится источник `dynamic`. */
  onProductAction?: (product: PersonalizationProduct) => void
  /** После ответа (и ответа из кэша): сколько товаров показано, 0 — блок скрыт. */
  onLoaded?: (count: number) => void
  /** Ошибка загрузки, несколько магазинов без shopId, нет источника или заданы оба; блок скрыт. */
  onError?: (error: unknown) => void
  renderIcon?: (svg: string, color: string, size: number) => ReactNode
  style?: object
}

/**
 * Блок рекомендаций с данными SDK: сам грузит товары и рисует их блоком товаров кита. Пока
 * грузится, пусто, товаров меньше `minProducts` или ошибка — не рендерится (без скелетона);
 * появляется коротким fade. Ответы живут в общем кэше 10 минут: пересозданный лентой блок
 * показывает ответ сразу, без запроса.
 */
export type PersonalizationRecommenderBlockProps = PersonalizationRecommenderBlockSource &
  PersonalizationRecommenderBlockOptions

export interface PersonalizationRecommenderBlockHandle {
  /** Загрузить заново мимо кэша; показанный ответ остаётся до нового. */
  reload(): void
}

export const PersonalizationRecommenderBlock: ForwardRefExoticComponent<
  PersonalizationRecommenderBlockProps & RefAttributes<PersonalizationRecommenderBlockHandle>
>

export interface PersonalizationInstantSearchFieldProps {
  /** Явный инстанс; иначе резолв по shopId через фасад. */
  sdk?: unknown
  /** Магазин при нескольких зарегистрированных; без него — единственный. */
  shopId?: string
  debounce?: number
  minChars?: number
  productsLimit?: number
  categoriesLimit?: number
  suggestionsLimit?: number
  recentLimit?: number
  recentCollapsed?: number
  showRecent?: boolean
  showSuggestions?: boolean
  showCategories?: boolean
  showProducts?: boolean
  showImages?: boolean
  locations?: string
  placeholder?: string
  cancelText?: string
  recentLabel?: string
  clearText?: string
  moreText?: string
  categoriesLabel?: string
  productsLabel?: string
  onSubmit?: (query: string) => void
  onCancel?: () => void
  onProductPress?: (product: PersonalizationSearchProduct) => void
  onCategoryPress?: (category: PersonalizationSearchCategory) => void
  onError?: (error: unknown) => void
  renderIcon?: (svg: string, color: string, size: number) => ReactNode
  style?: object
}
export const PersonalizationInstantSearchField: ComponentType<PersonalizationInstantSearchFieldProps>

/** Общее у экранов выдачи — поиска и категории: инстанс, запрос, вид, колбэки и тексты. */
export interface PersonalizationResultsScreenOptions {
  sdk?: unknown
  shopId?: string
  pageSize?: number
  /** popular, price, discount, sales_rate, date; null — релевантность. */
  sortBy?: string | null
  sortDir?: 'asc' | 'desc' | null
  locations?: string
  infiniteScroll?: boolean
  showFilters?: boolean
  showSort?: boolean
  /**
   * Какие фасеты из `filters` показывать, в этом порядке; null — с более чем одним значением,
   * по числу товаров (`count`) по убыванию, первые `maxFacets`.
   */
  facets?: string[] | null
  /** Сколько фасетов показывать без `facets`. По умолчанию 10; null или 0 — все. */
  maxFacets?: number | null
  productActionText?: string
  /** Рейтинг в карточках. В API его нет, поэтому по умолчанию выключен. */
  showRating?: boolean
  layout?: 'grid' | 'list'
  imageAspect?: 'square' | 'landscape' | 'portrait'
  onBack?: () => void
  onSortPress?: () => void
  onProductPress?: (product: PersonalizationSearchProduct) => void
  onProductAction?: (product: PersonalizationSearchProduct) => void
  onError?: (error: unknown) => void
  /** Слово перед числом товаров в заголовке; пустое — не рисуется. */
  foundPrefix?: string
  /** Слово после числа товаров в заголовке. */
  foundSuffix?: string
  countPrefix?: string
  countSeparator?: string
  loadMoreText?: string
  emptyText?: string
  /**
   * Первая страница не загрузилась: текст вместо выдачи. По умолчанию (и вместо null или
   * пустой строки) "Something went wrong. Check your connection and try again."
   */
  errorText?: string | null
  /**
   * Кнопка повтора: под текстом ошибки первой страницы и вместо «Load more», когда не
   * загрузилась следующая. По умолчанию (и вместо null или пустой строки) "Retry".
   */
  retryText?: string | null
  filtersTitle?: string
  resetText?: string
  applyText?: string
  showMoreText?: string
  showLessText?: string
  priceTitle?: string
  fromLabel?: string
  toLabel?: string
  brandsTitle?: string
  colorsTitle?: string
  sizesTitle?: string
  /** Заголовок фасета; null или пустая строка — по умолчанию (имя без «_», с заглавной). */
  facetTitle?: (name: string) => string | null | undefined
  /**
   * Подпись значения фасета из `filters` (бренды, цвета и размеры — как есть); null или пустая
   * строка — `title` значения-объекта (строка-JSON с непустым `title`), иначе само значение. В
   * запрос уходит исходное значение; та же подпись — в тегах применённых фильтров.
   */
  facetValueTitle?: (facet: string, value: string) => string | null | undefined
  /** Число товаров у варианта — «подпись (N)», если оно есть в ответе. По умолчанию `true`. */
  showValueCounts?: boolean
  renderIcon?: (svg: string, color: string, size: number) => ReactNode
  style?: object
}

/**
 * Экран полной выдачи поиска. Число найденного — «Found N products» (`foundPrefix` /
 * `foundSuffix`), пустая выдача — "No results for your request.".
 */
export interface PersonalizationSearchResultsScreenProps extends PersonalizationResultsScreenOptions {
  query: string
  titleText?: string
}
export const PersonalizationSearchResultsScreen: ComponentType<PersonalizationSearchResultsScreenProps>

/**
 * Экран выдачи категории (`getCategory`), сестра экрана поиска: те же фильтры, сортировка,
 * «Load more» / бесконечная прокрутка, пустое состояние и ошибка с «Retry». Секций цвета и
 * размера нет — у категории нет `industrial_filters`. Просмотр категории трекается один раз на
 * экран и категорию; источник трекинга по нажатию на товар не ставится.
 */
export interface PersonalizationCategoryScreenProps extends PersonalizationResultsScreenOptions {
  /** Id категории (slug), как его ждёт `getCategory`. */
  categoryId: string
  /** Название в заголовке; задаёт хост. */
  title?: string
  /** По умолчанию нет: число товаров — «N products». */
  foundPrefix?: string
  /** По умолчанию "products". */
  foundSuffix?: string
  /** По умолчанию "No products in this category." */
  emptyText?: string
}
export const PersonalizationCategoryScreen: ComponentType<PersonalizationCategoryScreenProps>

/** Колбэки и тексты виджета сторис — и у компонента, и у `PersonalizationStories.show()`. */
export interface PersonalizationStoriesOptions extends PersonalizationStoriesTexts {
  /** Код блока сторис. */
  code: string
  /** Явный инстанс; иначе резолв по shopId через фасад. */
  sdk?: unknown
  /** Магазин при нескольких зарегистрированных; без него — единственный. */
  shopId?: string
  /**
   * Уведомление о нажатии, как у прежних сторис: кнопка, товар (элемент `product` или
   * `{ type: 'product', item }` из карусели), промокод (элемент `product` или `text_block`).
   */
  onElementPress?: (element: PersonalizationStoryElement) => void
  /**
   * Ссылка кнопки или кампании-ссылки (тап по её обложке, лента v3); задан — переход за хостом, иначе
   * системный обработчик. Просмотр уже закрыт.
   */
  onLinkClick?: (url: string) => void
  /** Товар; задан — переход за хостом, иначе его ссылка (`deeplink_*` / `url`). Просмотр уже закрыт. */
  onProductClick?: (product: Record<string, unknown>) => void
  /** Нет кода, несколько магазинов без shopId, ошибка загрузки или 15 с без ответа; блок прячется. */
  onError?: (error: unknown) => void
  insets?: { top?: number; bottom?: number; left?: number; right?: number }
  /** Иконки; без него — встроенные иконки сторис. */
  renderIcon?: (svg: string, color: string, size: number) => ReactNode
}

/**
 * Сторис V2 с данными SDK: лента обложек (скелетоны при загрузке) и просмотр. Сам грузит
 * `getStories(code)`, трекает `view` на каждый показанный слайд и `click` на кнопку, товар и
 * промокод (с источником `stories`), помнит виденные слайды по магазину. Пустой блок или ошибка —
 * ничего не рисуется. Нажатие закрывает просмотр перед переходом.
 */
export interface PersonalizationStoriesProps extends PersonalizationStoriesOptions {
  /** Лента обложек; `false` — только просмотр, открываемый через ref. По умолчанию `true`. */
  bar?: boolean
  contentContainerStyle?: object
  style?: object
}

/**
 * Управление виджетом через ref. Открытие до загрузки ждёт её; при открытом просмотре — листает к
 * сторис внутри него.
 */
export interface PersonalizationStoriesHandle {
  /** Открыть сторис по индексу в ленте. */
  open(index?: number): void
  /** Открыть сторис по id; такой нет — ничего. */
  openStory(id: string | number): void
  /** Пауза открытого просмотра; без него — ничего (следующее открытие начнётся без паузы). */
  pause(): void
  /** Продолжить после `pause()`; без открытого просмотра — ничего. */
  resume(): void
  /** Загрузить блок заново. */
  reload(): void
  /**
   * Реакция посетителя на кампанию: `like`, `dislike` или `null` — снять. Меняет `reaction` кампании и
   * шлёт `like` / `dislike` / `unlike` (API v3) со слайдом на экране (кампания не открыта — с которого
   * она откроется). `false` — такой кампании в блоке нет.
   */
  setReaction(storyId: string | number, reaction: 'like' | 'dislike' | null): boolean
  /** Избранное: меняет `favorite` кампании и шлёт `favorite` / `unfavorite` (API v3), как `setReaction`. */
  setFavorite(storyId: string | number, favorite: boolean): boolean
}

export interface PersonalizationStoriesShowOptions extends PersonalizationStoriesOptions {
  /** С какой сторис открыть; без него или с неизвестным id — с первой. */
  startStoryId?: string | number
}

/**
 * Сторис V2 с данными SDK. Лента API v3 включается явно — `apiV3Domain` (у виджета или глобальный
 * `PersonalizationStories.apiV3Domain`); без него — старое API, как раньше. Открытие по ссылке
 * «Поделиться» — `PersonalizationStories.handleLink(url)`.
 */
export const PersonalizationStories: ForwardRefExoticComponent<
  PersonalizationStoriesV3Props & RefAttributes<PersonalizationStoriesHandle>
> & {
  /**
   * Глобальный хост API v3 без схемы, например `app.personaClick.ru`; `null` (по умолчанию) — старое API
   * (`stories/{code}`, `track/stories`). Значение по умолчанию для `apiV3Domain` виджета, `show()` и
   * `handleLink()`: с ним лента, кампания по ссылке и
   * события (`view`, `click`, `share`, `shared_open`) идут на
   * `https://{apiV3Domain}/api/v3/storefront/stories/…`, и у слайдов со ссылкой есть «Поделиться».
   * Читается при загрузке блока.
   */
  apiV3Domain: string | null
  /**
   * Открывает кампанию по ссылке «Поделиться» (`?r46_stories=<code>&r46_story=<id>[&r46_slide=<id>]`,
   * другие параметры не мешают). `true` — это ссылка сторис и есть хост v3 (`options.apiV3Domain`,
   * иначе глобальный): дальше асинхронно ждёт SDK, грузит кампанию, закрывает другие открытые
   * просмотры и показывает её со слайда ссылки через `<SdkPopupOverlay />` (как `show()`), затем
   * `shared_open`. Ошибка, 404, пусто или 15 с без ответа — `onError`, ничего не показывается. Та же
   * ссылка, пока грузится или открыта, — повтор не нужен, тоже `true`. Иначе `false`, и ничего не
   * происходит.
   */
  handleLink(url: string, options?: PersonalizationStoriesLinkOptions): boolean
  /**
   * Показ сторис блока без ленты. Нужен смонтированный `<SdkPopupOverlay />` (тот же хост, что у
   * in-app попапов); без него — `onError` и сразу завершение (тогда —
   * `<PersonalizationStories bar={false} ref={...} />` и `ref.open()`). Промис завершается, когда
   * просмотр закрыт; пустой блок или ошибка загрузки — `onError` и завершение.
   */
  show(options: PersonalizationStoriesV3ShowOptions): Promise<void>
}

// --- API v3: попапы и сторис ---------------------------------------------------------------------

// --- Попапы v3 ------------------------------------------------------------------------------------

/**
 * Попапы v3 инстанса SDK — документ design нового конструктора попапов, движок и рендер на JS.
 *
 * Работают, только если хост их включил (`enabled`) И `/init` прислал `popups_v3: true` (или хост
 * задал `ignoreInitFlag`); без `enabled` — ни одного запроса. Список — `GET
 * https://{appHost}/api/v3/storefront/popups` (кеш на `ttl`), события — `POST …/popups/{id}/events`.
 * Показ — слоем `<SdkPopupOverlay />`: без него попап не показывается.
 */
export interface PersonalizationPopupsController {
  /** Включение хостом. По умолчанию `false`. */
  enabled: boolean
  /** Не ждать флага `popups_v3` из `/init`. По умолчанию `false`. */
  ignoreInitFlag: boolean
  /** `testmode=true` в списке, ручном показе и `/init`; частота и счётчики лимитов показов не записываются. */
  testMode: boolean
  /** `debug=1` в списке, исключённые попапы и решения движка — в лог. */
  debug: boolean
  /** Хост ЛК без схемы. По умолчанию `app.personaClick.ru`; `null` — попапы молчат. */
  appHost: string | null
  /**
   * Свой обработчик ссылок попапа — кнопки, ссылки элемента, применения промокода, ссылки товара
   * (после события `click`): вернул `true` — хост обработал ссылку сам, попап закрывается без
   * события `close`; иначе (или хука нет) — открывает система, попап остаётся. Исключение в хуке —
   * как `false`.
   */
  onLink: ((url: string) => boolean) | null
  /**
   * Нажатие на товар ленты рекомендаций (после события `click`): вернул `true` — хост открыл товар
   * сам, попап закрывается без события `close`; иначе (или хука нет) — ссылка товара: `deeplink`,
   * пустой — `url`, как любая ссылка попапа (`onLink`, затем система). Исключение в хуке — как
   * `false`.
   */
  onProductClick: ((product: PersonalizationProduct) => boolean) | null
  /**
   * Открыт экран с кодом `name` — тем, что маркетолог пишет в `target_screens`. Звать при каждом
   * показе экрана: на нём стреляют `app_start`, `screen_open` и отсчёт `time_on_screen`.
   */
  screenOpened(name: string): void
  /**
   * Ручной показ по id (`GET …/popups/{id}`): без триггера, экранов, частоты и лимитов показов (показ не
   * пишется в счётчики). Встроенный баннер (`inline`) так не показывается — только группой. `true` — показан.
   */
  show(id: number | string): Promise<boolean>
}

export const PersonalizationPopups: {
  /** Попапы v3 инстанса (один контроллер на инстанс). */
  of(sdk: unknown): PersonalizationPopupsController
}

/** Пропсы группы встроенных баннеров. */
export interface PersonalizationBannerGroupProps {
  /** Код группы из ЛК (Витрина → Попапы → Группы баннеров); в ЛК его не изменить. */
  code: string
  /** Инстанс SDK; без него — по `shopId`, а без `shopId` — единственный магазин. */
  sdk?: unknown
  shopId?: string
  style?: import('react-native').StyleProp<import('react-native').ViewStyle>
}

/**
 * Группа встроенных баннеров (DEV-4957): баннеры попапов v3 с макетом `inline` группы `code`, прошедшие
 * частоту и лимиты показов на устройстве. Ротация из ЛК: `priority` — один баннер с наибольшим
 * приоритетом (при равных — по кругу на каждой отрисовке), `carousel` — все по убыванию приоритета,
 * смена через `interval_seconds`, свайп. Ширина — контейнера, высота — по дизайну; пустая группа ничего
 * не рисует. Работает, когда попапы v3 инстанса включены (`PersonalizationPopups.of(sdk).enabled`).
 * События `show` (баннер стал виден), `click`, `close` — как у попапов.
 */
export const PersonalizationBannerGroup: ComponentType<PersonalizationBannerGroupProps>

// --- Игры ------------------------------------------------------------------------------------------

/** Параметры `Games.open`. */
export interface GamesOpenOptions {
  /** Инстанс SDK; без него — по `shopId`, а без `shopId` — единственный магазин. */
  sdk?: unknown
  shopId?: string
  /** `source_id` игры (например, id экрана или своей кампании). */
  sourceId?: string | number | null
  /** Хост ЛК без схемы (`api` игры). По умолчанию — хост ЛК магазина. */
  apiHost?: string | null
  /** Игра закрыта (крестик, «назад», `close` игры, другая игра). */
  onClose?: () => void
}

/**
 * Игры (DEV-4968): HTML5-игра проекта во весь экран в WebView поверх текущего экрана — адрес
 * `https://{cdn}/games/index.html#…`, слоем `<SdkPopupOverlay />`. Нужен react-native-webview
 * (необязательная peer-зависимость): без него `open` пишет ошибку в лог и игру не открывает.
 * Одновременно открыта одна игра. Колбэки — `SdkEvents.on('game', …)`: `game_open`, `game_start`
 * (`session_id`), `game_finish` (`session_id`, `won`, `outcome`, `value`, `score`), `game_close`; у
 * всех — `source` (`story` | `popup` | `sdk`) и `source_id`, `campaign_id` — код игры.
 *
 * Кнопка «Игра» слайда сторис v3 (`action: game`) и кнопка попапа v3 (`buttonAction: game`) открывают
 * игру сами: сторис — поверх плеера на паузе, попап закрывается.
 */
export const Games: {
  /** Открыть игру (`source=sdk`). `true` — открыта. */
  open(code: string, options?: GamesOpenOptions): Promise<boolean>
  /** Закрыть открытую игру; `true` — была открыта. */
  close(): boolean
  readonly isOpen: boolean
  /** Стоит ли react-native-webview. */
  readonly isAvailable: boolean
  /** CDN игровой страницы без схемы; по умолчанию — по хосту API SDK (`cdn.personaClick.ru`). */
  cdnHost: string
}

// --- Сторис на API v3: «Поделиться» ---------------------------------------------------------------

/** Слайд ленты API v3: слайд кита плюс ссылка «Поделиться». */
export type PersonalizationStorySlideV3 = PersonalizationStorySlide & {
  /** Ссылка «Поделиться» слайда (API v3); у слайдов товарных кампаний её нет. */
  share_url?: string | null
  /**
   * Затемнение фона (DEV-4948): слой `color` с непрозрачностью `opacity / 100` (0–100) на весь кадр —
   * над фоном, под элементами. Есть, только если прозрачность больше 0. Элементы `text_block`, `button`
   * и `poll` могут нести `animation` (`fade`, `slide_up`, `slide_down`, `slide_left`, `slide_right`,
   * `zoom`), `animation_delay` (мс) и `animation_duration` (мс); кнопка — `border_radius`,
   * `border_width`, `border_color`.
   */
  overlay?: { color?: string; opacity?: number }
  /**
   * `2` — свободная раскладка (DEV-4949): холст 9:16 вписан в окно по центру, элементы с `frame`
   * (`{ x, y, w, h? }`, % холста; у `text_block`, `poll` и `widget` высоты нет) стоят по рамке в порядке
   * `elements` (первый снизу), px-размеры элементов — для холста шириной 400. Элемент `image` (`src`, `fit`
   * `contain` | `cover`, `border_radius` 0–200) и `widget` (DEV-4962) бывают только здесь. Без ключа —
   * вертикальная раскладка, как раньше.
   */
  layout?: number
}

/** Сторис ленты API v3: сторис кита плюс «Поделиться» кампании. */
export type PersonalizationStoryV3 = PersonalizationStory & {
  /** `false` — кампанией нельзя делиться (API v3). */
  shareable?: boolean
  /** Реакция посетителя (API v3): `like`, `dislike` или `null`. */
  reaction?: 'like' | 'dislike' | null
  /** Кампания в избранном посетителя (API v3). */
  favorite?: boolean
  /** Ссылка «Поделиться» кампании (API v3) — для слайдов без своей, с id слайда в `r46_slide`. */
  share_url?: string | null
  /**
   * Тип кампании (API v3): `default`, `product` или `link` — кампания-ссылка (DEV-4942): `slides` пустой,
   * тап по обложке ведёт по ссылке платформы (`link_ios` / `link_android`, без неё — `link`) через
   * `onLinkClick` или систему, просмотр её не показывает. Без подходящей ссылки виджет её не показывает.
   */
  type?: 'default' | 'product' | 'link' | string
  link?: string
  link_ios?: string
  link_android?: string
  /**
   * Видео-превью кампании в ленте (DEV-4943): mp4, играет вместо `avatar` без звука и по кругу.
   * `avatar` — его постер; плеер сторис и папка «Сохранённые» берут `avatar`.
   */
  avatar_video?: string
  /** Сумма баллов посетителя за ответы на виджеты кампании (DEV-4962), после ответа — из ответа сервера. */
  widget_score?: number
  slides: PersonalizationStorySlideV3[]
}

/** Кнопка плеера сторис v3 (тема блока, DEV-4937): «Нравится», «Не нравится», «Сохранить». */
export type PersonalizationStoryAction = 'like' | 'dislike' | 'save'

// --- Сторис на API v3: опросы ---------------------------------------------------------------------

/** Ответ опроса, как его отдаёт API v3 (`answer` элемента `poll` или `payload.answer`). */
export interface PersonalizationStoryPollAnswer {
  id?: number
  option_ids?: number[] | null
  text?: string | null
  rate?: number | null
  /** Комментарий к вопросу полосы шкалы NPS / CSAT / CES. */
  comment?: string | null
}

/**
 * Источник ответа для отчётов опросов, как у JS SDK: `stories`, id сторис и id слайда строками
 * (`source_item_id` — только с известным слайдом).
 */
export interface PersonalizationStoryPollSource {
  source_type?: 'stories'
  source_id?: string
  source_item_id?: string
}

/** Результаты мини-опроса с `show_results`. */
export interface PersonalizationStoryPollResults {
  total: number
  options: { id: number; percent: number }[]
}

/**
 * Транспорт опросов на слайдах (элемент `poll`, API v3). По умолчанию виджет берёт клиент опросов
 * на хост ленты v3 (`POST /api/v3/polls/…` с `shop_id`, `did`, `sid`, `stream` и `testmode` в тестовом
 * режиме попапов v3); подменить можно для тестов и офлайн-демо. Ошибка (reject) — карточка показывает
 * текст ошибки и даёт повторить.
 */
export interface PersonalizationStoryPollTransport {
  /** Ответ на мини-опрос: `body` — `{ option_ids } | { text }` и источник ответа. */
  answerMiniPoll(
    code: string,
    body: { option_ids?: number[]; text?: string } & PersonalizationStoryPollSource,
  ): Promise<{ answer?: PersonalizationStoryPollAnswer | null; results?: PersonalizationStoryPollResults | null }>
  /**
   * Оценка шкалы: `body` — `{ channel, category }` (NPS) или `{ channel, campaign }` (CSAT, CES), `rate`
   * и источник. Комментарий к вопросу полосы — второй запрос с той же оценкой и `comment`.
   */
  review(
    kind: 'nps' | 'csat' | 'ces',
    body: { channel: string; category?: string; campaign?: string; rate: number; comment?: string } & PersonalizationStoryPollSource,
  ): Promise<unknown>
}

// --- Сторис на API v3: виджеты (DEV-4962) ----------------------------------------------------------

/** Ответ посетителя на виджет, как его хранит сервер (`answer` элемента `widget` или ответа). */
export interface PersonalizationStoryWidgetAnswer {
  option_ids?: string[] | null
  value?: number | null
  text?: string | null
  score?: number | null
}

/** Ответ сервера на `POST …/widget_answers` (`payload`). */
export interface PersonalizationStoryWidgetAnswerPayload {
  answer?: PersonalizationStoryWidgetAnswer | null
  score?: number | null
  widget_score?: number | null
  results?: { total: number; options: { id: string; count: number; percent: number }[] } | null
  goto_slide_id?: number | null
}

/**
 * Транспорт виджетов слайда (элемент `widget`, лента API v3). По умолчанию виджет берёт клиент на хост
 * ленты (`POST /api/v3/storefront/stories/{code}/widget_answers`). Ошибка — reject; у ошибки с `code: 409`
 * и `payload.answer` (ответ уже есть, менять нельзя) карточка показывает прежний ответ без события.
 */
export interface PersonalizationStoryWidgetTransport {
  answerWidget(
    storyId: string | number,
    slideId: string | number,
    widgetId: string,
    params: { option_ids?: string[]; value?: number; text?: string },
  ): Promise<PersonalizationStoryWidgetAnswerPayload>
}

/** Поля события `widget_answer` виджета слайда — как у слушателей SdkEvents. */
export interface PersonalizationStoryWidgetAnswerEvent {
  widget_type: string
  widget_id: string
  option_ids?: string[]
  value?: number | null
  text?: string | null
  score?: number | null
}

/**
 * Тексты сторис v3 — одни имена на всех платформах (D). У опросов `labels` элемента важнее, без
 * текстов хоста — встроенные английские, как в JS SDK, при любом языке устройства.
 */
export interface PersonalizationStoriesV3Texts {
  /** «Поделиться» для скринридера, по умолчанию «Share». */
  shareLabel?: string
  /** Ссылка «ответить заново» опроса, по умолчанию «Answer again». */
  pollReanswerText?: string
  /** Кнопка отправки без `submit_label` и кнопка комментария шкалы, по умолчанию «Send». */
  pollSubmitText?: string
  /** Ошибка отправки, по умолчанию «Failed to send the answer. Please try again». */
  pollErrorText?: string
  /** Кнопки плеера для скринридера (DEV-4937): по умолчанию «Like», «Dislike», «Save». */
  likeLabel?: string
  dislikeLabel?: string
  saveLabel?: string
  /** Подпись папки «Сохранённые» в конце ленты, по умолчанию «Saved». */
  savedLabel?: string
}

// --- Сторис на API v3: просмотр -------------------------------------------------------------------

/**
 * Пропсы просмотра кита плюс v3: «Поделиться» и опросы. У слайда со ссылкой (`share_url` слайда или
 * кампании, если `shareable` не `false`) — «Поделиться» в шапке: пауза, `onShare`, системное окно с
 * ссылкой, по закрытию слайд продолжается. Ссылки есть только в ленте API v3.
 */
export interface PersonalizationStoryViewerV3Props extends PersonalizationStoryViewerProps, PersonalizationStoriesV3Texts {
  /** Нажата «Поделиться» — сразу, до системного окна; `url` — ссылка слайда до `shareUrlTransform`. */
  onShare?: (story: PersonalizationStoryV3, slide: PersonalizationStorySlideV3, url: string) => void
  /**
   * Ссылка для окна «Поделиться» из ссылки слайда, например своя схема приложения вместо `https://`.
   * Без него — как есть; ошибка или пустой результат — тоже как есть. `onShare` получает исходную.
   */
  shareUrlTransform?: (url: string) => string
  /**
   * Опросы на слайдах (элемент `poll`, лента API v3): без транспорта не рисуются. Карточка держит
   * слайд, пока её трогают, в поле фокус или ответ уходит; поднимается над клавиатурой.
   */
  pollTransport?: PersonalizationStoryPollTransport | null
  /**
   * Магазин и устройство (`did`) — ключ ответов опросов, сохранённых на устройстве на 90 дней (лента не
   * знает ответов анонимов). Без них ответы не сохраняются и не читаются. Ответ ленты важнее сохранённого.
   */
  pollShopId?: string
  pollDeviceId?: string
  /**
   * Сторис из ленты API v3 — поведение как у JS SDK: медиа по `type`, `background_color` красит и
   * слайд без медиа (схема кита — по контрасту с ним), текст-блоки и шапка `header` по правилам v3,
   * слайд без фото, видео и товара пропускается (вперёд проходится, назад через него переступают;
   * сторис из одних таких проходится насквозь и считается досмотренной), назад на первом слайде
   * первой сторис закрывает просмотр, выбор кнопки звука помнится по магазину (`pollShopId`), кнопки
   * звука нет, только если звука у видео точно нет. По умолчанию `false` — правила кита.
   */
  v3?: boolean
  /**
   * Где из сторис ушли в этом сеансе: `{ [storyId]: индекс слайда }` (только с `v3`). Сторис
   * открывается на этом слайде, без записи — на `start_position` ленты. Просмотр объект только читает;
   * вести его — хосту (виджет пишет слайд из `onSlideView` и 0 после досмотренной).
   */
  positions?: Record<string, number> | null
  /** Слайд начался заново (назад на первом слайде, только правила кита) — тот же слайд показан снова. */
  onSlideRestart?: (story: PersonalizationStoryV3, slide: PersonalizationStorySlideV3) => void
  /**
   * Ушли из сторис вперёд (только с `v3`): `completed` — досмотрена (кончился её последний показанный
   * слайд или в ней нечего показать), `false` — свайп к следующей. По нему кольцо сторис в ленте
   * становится просмотренным до конца сеанса.
   */
  onStoryLeave?: (story: PersonalizationStoryV3, completed: boolean) => void
  /**
   * Нажата шапка слайда — элемент `header` (иконка, заголовок, подзаголовок; только с `v3`). Без
   * обработчика шапка не нажимается. Виджет шлёт `click` и открывает её ссылку, без ссылки — только
   * `click`.
   */
  onHeaderPress?: (story: PersonalizationStoryV3, slide: PersonalizationStorySlideV3, header: PersonalizationStoryHeaderElement) => void
  /**
   * Ушли со слайда (вперёд, назад, к другой сторис, закрытие, приложение в фоне — сразу; после
   * возврата слайд считается заново): `durationMs` — время на экране, `progress` — доля показанного
   * слайда, % (целое 0–100). Виджет шлёт по нему `view_time`.
   */
  onSlideTime?: (story: PersonalizationStoryV3, slide: PersonalizationStorySlideV3, durationMs: number, progress: number) => void
  /**
   * Кнопки плеера внизу слайда, справа (только с `v3`), по порядку: `like`, `dislike`, `save`. Нажатое
   * состояние — `reaction` / `favorite` сторис. Тап и долгое нажатие по кнопке слайд не листают и паузу
   * не ставят. Виджет берёт их из темы блока (`like_button` / `dislike_button` / `save_button`).
   */
  actions?: PersonalizationStoryAction[]
  /** Цвет кнопок (`action_color` темы); по умолчанию белый. */
  actionColor?: string | null
  /** Цвет нажатой кнопки (`action_active_color` темы); по умолчанию `#FD7C50`. */
  actionActiveColor?: string | null
  /**
   * Каким вертикальным свайпом закрывается просмотр (только с `v3`, тема блока `close_swipe`, DEV-4951):
   * `any` (по умолчанию) — вверх или вниз, `down` — только вниз, `up` — только вверх.
   */
  closeSwipe?: 'any' | 'down' | 'up'
  /**
   * Видео на медленной сети (только с `v3`, тема блока `slow_network_video`): `poster` — видео-слайд с
   * `preview` показывается постером (время — `duration`, без кнопки звука), если сеть заранее известна
   * как медленная (2G по `@react-native-community/netinfo`, если он установлен), данные видео не пришли
   * за 3 с (тогда и следующие видео этого открытия) или видео не началось за 10 с (только этот слайд).
   * Без него или `video` — видео как раньше. Виджет берёт значение из ленты (по умолчанию `poster`).
   */
  slowNetworkVideo?: 'poster' | 'video'
  /** Нажата кнопка плеера; состояние кампании меняет хост (новые `stories`). */
  onAction?: (story: PersonalizationStoryV3, slide: PersonalizationStorySlideV3, action: PersonalizationStoryAction) => void
  /**
   * Виджеты слайдов свободной раскладки (элемент `widget`, только с `v3`, DEV-4962): без транспорта не
   * рисуются. Пока карточку держат или ответ уходит, слайд стоит. После ответа — переход на
   * `goto_slide_id` (0,4 с, при показанных долях 1,5 с): полоски пропущенных слайдов пустые, «назад»
   * возвращает к виджету. Тексты — `pollReanswerText` / `pollErrorText`.
   */
  widgetTransport?: PersonalizationStoryWidgetTransport | null
  /** Сервер принял новый ответ на виджет (прежний ответ `409` — нет). Виджет шлёт по нему `widget_answer`. */
  onWidgetAnswer?: (
    story: PersonalizationStoryV3,
    slide: PersonalizationStorySlideV3,
    answer: PersonalizationStoryWidgetAnswerEvent,
    payload: PersonalizationStoryWidgetAnswerPayload,
  ) => void
}

/** Элемент `header` слайда ленты API v3: иконка, заголовок, подзаголовок и ссылка. */
export type PersonalizationStoryHeaderElement = PersonalizationStoryElement & {
  type: 'header'
  icon?: string | null
  title?: string | null
  subtitle?: string | null
  link?: string | null
  link_android?: string | null
  link_ios?: string | null
}

// --- Сторис на API v3: виджет ---------------------------------------------------------------------

/** Параметры v3 виджета сторис — и у компонента, и у `show()` / `handleLink()`. */
export interface PersonalizationStoriesV3Options extends PersonalizationStoriesV3Texts {
  /**
   * Хост API v3 без схемы (`app.personaClick.ru`) для этого виджета / показа: лента и события идут туда,
   * у слайдов со ссылкой есть «Поделиться». Не задан — глобальный `PersonalizationStories.apiV3Domain`;
   * `null` — старое API. Соседние виджеты независимы.
   */
  apiV3Domain?: string | null
  /**
   * Ссылка для окна «Поделиться» из ссылки слайда (например, своя схема приложения вместо
   * `https://`); доходит до просмотра, в том числе открытого через `show()` / `handleLink()`.
   * Без него — как есть. Событие `share` не меняется.
   */
  shareUrlTransform?: (url: string) => string
  /**
   * Транспорт опросов на слайдах (только с API v3); без него — клиент опросов SDK на хост ленты.
   * Для тестов и офлайн-демо.
   */
  pollTransport?: PersonalizationStoryPollTransport
  /** Транспорт виджетов слайдов (только с API v3); без него — клиент SDK на хост ленты. */
  widgetTransport?: PersonalizationStoryWidgetTransport
}

export type PersonalizationStoriesV3Props = PersonalizationStoriesProps & PersonalizationStoriesV3Options

export type PersonalizationStoriesV3ShowOptions = PersonalizationStoriesShowOptions & PersonalizationStoriesV3Options

/** Параметры открытия по ссылке — как у `show()`, кроме `code` и `startStoryId` (они из ссылки). */
export type PersonalizationStoriesLinkOptions = Omit<PersonalizationStoriesOptions, 'code'> & PersonalizationStoriesV3Options
