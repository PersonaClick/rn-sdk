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
export const PERSONALIZATION_FONT_WEIGHT: { regular: '400'; medium: '500'; semibold: '600' }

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
 * Raw SVG sources: the original set in a 32x32 box, the rest in boxes of 16, 20, 24, 32, 48 or 80;
 * one solid colour (`fill="black"`) each. React Native cannot render SVG on its own — pass the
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

/** Layer opacity: a disabled control as a whole (translucent colours carry their own alpha). */
export const PERSONALIZATION_OPACITY: { disabled: number }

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
  /** `warning` by default; `danger` is the discount badge on a product card; `secondary` is grey with dark text. */
  view?: 'warning' | 'danger' | 'primary' | 'secondary' | 'success' | 'info'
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
  /** Подпись для скринридера. */
  accessibilityLabel?: string
  style?: object
}
export const PersonalizationCheckbox: ComponentType<PersonalizationCheckboxProps>

/**
 * Чекбокс с подписью. Длинная подпись переносится, чекбокс — по центру её первой строки при любом масштабе
 * шрифта системы (однострочная подпись стоит, как раньше).
 */
export interface PersonalizationCheckboxWithLabelProps extends PersonalizationCheckboxProps {
  label: string
  /** Кегль подписи: `md` — 16/20 (по умолчанию), `sm` — 14/20. */
  size?: 'md' | 'sm'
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
  /** What the screen reader calls the button; an icon-only one has nothing else to read. */
  accessibilityLabel?: string
  renderIcon?: (svg: string, color: string, size: number) => ReactNode
  style?: object
}
export const PersonalizationButton: ComponentType<PersonalizationButtonProps>

export interface PersonalizationButtonGroupItem {
  icon: string
  /** Icon for the selected segment; falls back to `icon`. */
  activeIcon?: string
  /** What the screen reader calls the segment. */
  accessibilityLabel?: string
}

/** A text segment. */
export interface PersonalizationButtonGroupTextItem {
  label: string
  accessibilityLabel?: string
}

export interface PersonalizationButtonGroupProps {
  items: Array<PersonalizationButtonGroupItem | PersonalizationButtonGroupTextItem>
  selectedIndex?: number
  size?: 'md' | 'sm'
  /** The selected segment: Brand/Primary (`primary`, the default) or Button/Secondary Focus. */
  view?: 'primary' | 'secondary'
  /** The whole width, the segments share it equally (the tabs of the orders screen); otherwise as wide as its content. */
  fullWidth?: boolean
  onSelect?: (index: number) => void
  renderIcon?: (svg: string, color: string, size: number) => ReactNode
  style?: object
}
export const PersonalizationButtonGroup: ComponentType<PersonalizationButtonGroupProps>

export interface PersonalizationInputFieldProps {
  value?: string
  placeholder?: string
  size?: 'lg' | 'md' | 'sm'
  type?: 'search' | 'input' | 'select' | 'number' | 'password'
  disabled?: boolean
  /** Label above the field, of the field's size. */
  label?: string
  /**
   * Message under the field. A field without a label whose message comes up while typing takes an
   * empty string before that: `undefined` has no wrapper, and adding one would remount the field.
   */
  message?: string
  /** Error look: the border, the label and the message in Semantic/Danger. */
  danger?: boolean
  /**
   * Many lines, for `input`: at least two and a half lines high, grows up to six, then scrolls inside.
   * Return adds a line, so `onSubmitEditing` is not called.
   */
  multiline?: boolean
  /** `number`: the bounds and the step (1 by default) of the minus and plus buttons. */
  min?: number
  max?: number
  step?: number
  /** `number`: the value after a button, or the typed one, brought into the bounds, when the typing ends. */
  onNumberChange?: (value: number) => void
  onChangeText?: (text: string) => void
  onSubmitEditing?: () => void
  onClear?: () => void
  onSelectPress?: () => void
  /** The field got the focus. */
  onFocus?: () => void
  /** The field lost the focus. */
  onBlur?: () => void
  /** Takes the focus (and the keyboard) as soon as it appears. `false` by default. */
  autoFocus?: boolean
  /**
   * The keyboard and autofill of the host, passed to the text input as they are: `phone-pad` for a phone,
   * `email-address` for an e-mail. `number` keeps its numeric keyboard; `password` has no capitals and no
   * autocorrection unless the host sets its own.
   */
  keyboardType?: 'default' | 'number-pad' | 'decimal-pad' | 'numeric' | 'email-address' | 'phone-pad' | 'url'
  autoComplete?: string
  textContentType?: string
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters'
  autoCorrect?: boolean
  returnKeyType?: 'done' | 'go' | 'next' | 'search' | 'send'
  /**
   * What return does, passed as it is: `submit` keeps the focus (and the keyboard) for a chain of fields
   * by "Next" — `onSubmitEditing` then calls `focus()` of the next field through its ref. Not set — the
   * field's own default, as before it (a one-line field blurs on return).
   */
  submitBehavior?: 'submit' | 'blurAndSubmit'
  /** What the screen reader calls the buttons: "Clear", "Decrease", "Increase", "Show password", "Hide password". */
  clearLabel?: string
  decrementLabel?: string
  incrementLabel?: string
  showPasswordLabel?: string
  hidePasswordLabel?: string
  /** What the screen reader calls the field; `label` by default. */
  accessibilityLabel?: string
  /**
   * `input`: an icon at the end of the field, not a button (the "verified" check of the personal info
   * screen): a tap on it focuses the field, as a tap on the field does; of the field's icon size, in `iconEndColor` (Text/Hint by default). With `iconEndLabel` the
   * screen reader reads it as an image of that label; without it the icon is hidden from the reader.
   */
  iconEnd?: string
  iconEndColor?: string
  iconEndLabel?: string
  renderIcon?: (svg: string, color: string, size: number) => ReactNode
  style?: object
}
/** ref of the input field: the focus of its text input (`select` has none — nothing happens). */
export interface PersonalizationInputFieldHandle {
  focus(): void
  blur(): void
}
export const PersonalizationInputField: ForwardRefExoticComponent<PersonalizationInputFieldProps & RefAttributes<PersonalizationInputFieldHandle>>

/**
 * Поле кода подтверждения из SMS: по ячейке на цифру (Figma PersonalAccount — «Registration», «Submit
 * code», «Code fill», «Code error»). Токены Input Field LG: фон, рамка, радиус 12, у ячейки следующей цифры
 * в фокусе — Line/Input Focus, ошибка — Semantic/Danger. Ячейка 36 × 56, шаг 4; длина, кратная 3, — группы
 * по 3 через 16, иначе одна группа; в узкой колонке ячейки сужаются поровну. Цифра — 2XL 24/36 Text/Primary
 * по центру ячейки, пустая ячейка — «_» Text/Hint. Ошибка — «Wrong code» LG Danger по центру в 16 под
 * ячейками.
 *
 * Только цифры; вставка (в том числе долгим нажатием на пустое поле) и код из SMS (`oneTimeCode` /
 * `sms-otp`) раскладываются по ячейкам, вставка целого кода заменяет набранное; стирание назад. Каретки и
 * маркеров выделения не видно, новая цифра всегда встаёт в конец. Для скринридера — одно поле с
 * набранными цифрами.
 */
export interface PersonalizationCodeFieldProps {
  /** Набранные цифры; с ним поле управляемое (вместе с `onChangeText`), без него держит код само. */
  value?: string
  /** Цифр в коде, по умолчанию 6. */
  length?: number
  /** Выключенное: фон Background/Input Disabled, цифры Text/Hint, ввода нет, ошибки не видно. */
  disabled?: boolean
  autoFocus?: boolean
  /**
   * Ошибка: ячейки в Danger и под ними `errorText`. Снимается сама при следующем вводе; снова видна, когда
   * `danger` снова становится `true`.
   */
  danger?: boolean
  /** Сообщение ошибки, по умолчанию "Wrong code". */
  errorText?: string
  /** Каждый ввод пользователя: набранные цифры. */
  onChangeText?: (code: string) => void
  /** Набраны все цифры — один раз на код (тот же код ещё раз — не зовётся). */
  onComplete?: (code: string) => void
  onFocus?: () => void
  onBlur?: () => void
  /** Поле для скринридера, по умолчанию "Confirmation code". */
  accessibilityLabel?: string
  style?: object
}
/** ref поля кода. */
export interface PersonalizationCodeFieldHandle {
  /** Пустое поле без ошибки; управляемому — `onChangeText('')`. */
  clear(): void
  focus(): void
  blur(): void
}
export const PersonalizationCodeField: ForwardRefExoticComponent<PersonalizationCodeFieldProps & RefAttributes<PersonalizationCodeFieldHandle>>

export interface PersonalizationTitleProps {
  title: string
  leading?: ReactNode
  trailing?: ReactNode
  /** The arrow to the right of the title, before `trailing`; without it there is no arrow. */
  onSubcategories?: () => void
  /** What the screen reader calls the arrow, "Subcategories" by default. */
  subcategoriesLabel?: string
  /** Draws the arrow. */
  renderIcon?: (svg: string, color: string, size: number) => ReactNode
  style?: object
}
export const PersonalizationTitle: ComponentType<PersonalizationTitleProps>

/** Text link: "Cancel" next to the search field, "Clear" next to a label. */
export interface PersonalizationLinkProps {
  label: string
  onPress?: () => void
  /** Not pressable, in Text/Hint (the screen reader hears it as off). `false` by default. */
  disabled?: boolean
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

export type PersonalizationDotsView = 'round' | 'bar'

export interface PersonalizationDotsProps {
  count: number
  selectedIndex?: number
  /** Bars of 24x4 (`bar`, the default) or the former circles of 16 (`round`). */
  view?: PersonalizationDotsView
  /** Over black: the inactive dots are Text/Light Hint. `false` by default. */
  onDark?: boolean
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

/** Short rating: one star — Semantic/Warning Subtle with reviews, Neutral Subtle without. */
export interface PersonalizationRatingProps {
  value: string
  reviews: number
  renderIcon?: (svg: string, color: string, size: number) => ReactNode
  style?: object
}
export const PersonalizationRating: ComponentType<PersonalizationRatingProps>

export interface PersonalizationSearchResultsTitleProps {
  title: string
  /** The grid / list switch at the end of the results row. */
  selectedViewIndex?: number
  onBack?: () => void
  /** What the screen reader calls the back button, "Back" by default. */
  backLabel?: string
  onViewChange?: (index: number) => void
  onFilters?: () => void
  onSort?: () => void
  showFiltersButton?: boolean
  showSortButton?: boolean
  /** `count` не задан — число ещё неизвестно (выдача грузится): кнопки на месте, строки «Найдено» нет. */
  results?: { prefix: string; count?: number; suffix: string }
  filters?: Array<{ label: string; onRemove: () => void }>
  /** The arrow to the subcategories next to the title of a category; without it there is no arrow. */
  onSubcategories?: () => void
  /** What the screen reader calls the arrow, "Subcategories" by default. */
  subcategoriesLabel?: string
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
  /** Товар в избранном. По умолчанию `false`. */
  isFavorite?: boolean
  /**
   * Сердце в правом верхнем углу картинки: новое состояние по нажатию (карточку оно не открывает). Без
   * него сердца нет. Бейдж скидки колонок стоит в левом нижнем углу картинки, у list — рядом с ценой.
   */
  onFavoriteChange?: (isFavorite: boolean) => void
  /** Подпись сердца для скринридера, по умолчанию «Favorites». */
  favoriteLabel?: string
  renderIcon?: (svg: string, color: string, size: number) => ReactNode
  style?: object
}
export const PersonalizationProductCard: ComponentType<PersonalizationProductCardProps>

/** Ids of the favorite products. */
export type PersonalizationFavoriteIds = ReadonlySet<string> | readonly string[]

/** Hearts on the cards of a product list: the set and its changes are the host's. */
export interface PersonalizationFavoritesProps<Product = PersonalizationProduct> {
  /** Ids of the favorite products; none by default. */
  favoriteIds?: PersonalizationFavoriteIds
  /** A press on a heart; without it there are no hearts. */
  onFavoriteChange?: (product: Product, isFavorite: boolean) => void
  /** What the screen reader calls a heart, "Favorites" by default. */
  favoriteLabel?: string
}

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

export interface PersonalizationProductsListProps extends PersonalizationFavoritesProps {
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
export interface PersonalizationProductsBlockProps extends PersonalizationFavoritesProps {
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
  /** The field takes the focus (and the keyboard) as soon as it appears. `false` by default. */
  autoFocus?: boolean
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

export interface PersonalizationCatalogProps extends PersonalizationFavoritesProps {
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

// --- Базовые компоненты ---------------------------------------------------------------------------

/**
 * Переключатель: MD 56x32, SM 42x24. Управляемый, кружок доезжает анимацией. Disabled — весь контрол
 * прозрачностью 0.55.
 */
export interface PersonalizationToggleProps {
  checked?: boolean
  onChange?: (checked: boolean) => void
  size?: 'md' | 'sm'
  disabled?: boolean
  /** Подпись для скринридера. */
  accessibilityLabel?: string
  style?: object
}
export const PersonalizationToggle: ComponentType<PersonalizationToggleProps>

/** Радиокнопка 20x20. Управляемая: единственный выбор в группе ведёт хост. */
export interface PersonalizationRadioProps {
  checked?: boolean
  /** Нажатие на неотмеченную; на отмеченной не зовётся. */
  onChange?: (checked: boolean) => void
  disabled?: boolean
  /** Подпись для скринридера. */
  accessibilityLabel?: string
  style?: object
}
export const PersonalizationRadio: ComponentType<PersonalizationRadioProps>

/** Радиокнопка с подписью: `md` — 16/20 (по умолчанию), `sm` — 14/20. */
export interface PersonalizationRadioWithLabelProps extends PersonalizationRadioProps {
  label: string
  size?: 'md' | 'sm'
}
export const PersonalizationRadioWithLabel: ComponentType<PersonalizationRadioWithLabelProps>

/** Вариант группы. */
export interface PersonalizationRadioGroupItem {
  id: string | number
  title: string
  disabled?: boolean
}

/** Список радиокнопок с подписями и одним выбором, шаг 12. Управляемый: `value` ведёт хост. */
export interface PersonalizationRadioGroupProps {
  items: PersonalizationRadioGroupItem[]
  /** `id` выбранного варианта; нет такого — не выбран ни один. */
  value?: string | number | null
  /** `id` нажатого варианта; на выбранном не зовётся. */
  onChange?: (value: string | number) => void
  size?: 'md' | 'sm'
  /** Выключает всю группу. */
  disabled?: boolean
  /** Подпись группы для скринридера. */
  accessibilityLabel?: string
  style?: object
}
export const PersonalizationRadioGroup: ComponentType<PersonalizationRadioGroupProps>

export type PersonalizationFieldState = 'default' | 'danger' | 'disabled'

/** Подпись над полем: Medium 18/24, 16/20, 14/16, снизу 8. */
export interface PersonalizationFieldLabelProps {
  label: string
  size?: 'lg' | 'md' | 'sm'
  state?: PersonalizationFieldState
  style?: object
}
export const PersonalizationFieldLabel: ComponentType<PersonalizationFieldLabelProps>

/** Сообщение под полем: обычное 18/24, 16/20, 14/16, сверху 4. */
export interface PersonalizationFieldMessageProps {
  message: string
  size?: 'lg' | 'md' | 'sm'
  state?: PersonalizationFieldState
  style?: object
}
export const PersonalizationFieldMessage: ComponentType<PersonalizationFieldMessageProps>

/**
 * Сердце «в избранном»: по умолчанию Background/Generic с рамкой 2 Line/Generic, отмеченное —
 * Semantic/Danger. Нажимается только с `onChange`, касание 44.
 */
export interface PersonalizationHeartBadgeProps {
  checked?: boolean
  onChange?: (checked: boolean) => void
  /** `md` — 24 (по умолчанию), `lg` — 32. */
  size?: 'md' | 'lg'
  /** Подпись для скринридера, по умолчанию «Favorites». */
  accessibilityLabel?: string
  renderIcon?: (svg: string, color: string, size: number) => ReactNode
  style?: object
}
export const PersonalizationHeartBadge: ComponentType<PersonalizationHeartBadgeProps>

/** Пять звёзд 24, оценка 20/24 и число отзывов 18/20. */
export interface PersonalizationRatingFullProps {
  /** Отформатированная оценка, например «4,7». */
  value: string
  reviews: number
  /** Оценка числом для звёзд; без неё — число из `value`. Без отзывов все звёзды пустые. */
  rating?: number
  renderIcon?: (svg: string, color: string, size: number) => ReactNode
  style?: object
}
export const PersonalizationRatingFull: ComponentType<PersonalizationRatingFullProps>

/** Пять звёзд оценки: LG 32, MD 24, SM 20. Половинок нет — округляется до ближайшей целой. */
export interface PersonalizationReviewStarsProps {
  /** 0…5. */
  rating?: number
  size?: 'lg' | 'md' | 'sm'
  /** Выбор касанием и протягиванием, 1…5; без него — только рисунок. */
  onChange?: (rating: number) => void
  /** Подпись для скринридера; у нарисованных по умолчанию «N/5». */
  accessibilityLabel?: string
  renderIcon?: (svg: string, color: string, size: number) => ReactNode
  style?: object
}
export const PersonalizationReviewStars: ComponentType<PersonalizationReviewStarsProps>

/** Точка состояния с подписью: LG 12 и 16/24, MD 10 и 14/20, SM 8 и 12/16. */
export interface PersonalizationStatusProps {
  status?: 'success' | 'danger' | 'warning' | 'info' | 'disabled'
  label?: string
  size?: 'lg' | 'md' | 'sm'
  /** `false` — только точка; скринридер подпись всё равно читает. По умолчанию `true`. */
  showLabel?: boolean
  style?: object
}
export const PersonalizationStatus: ComponentType<PersonalizationStatusProps>

/** Подложка аватара: Neutral Subtle или Subtle своей семантики. */
export type PersonalizationAvatarView = 'neutral' | 'info' | 'success' | 'warning' | 'danger'

/** Чей аватар рисует компонент, у которого он внутри. */
export interface PersonalizationAvatarContent {
  initials?: string
  source?: object
  view?: PersonalizationAvatarView
}

/** Аватар: LG 80, MD 60, SM 40. Картинка, а пока её нет (или не загрузилась) — инициалы. */
export interface PersonalizationAvatarProps {
  initials?: string
  source?: object
  size?: 'lg' | 'md' | 'sm'
  /** По умолчанию `neutral`. */
  view?: PersonalizationAvatarView
  /** Подпись для скринридера, по умолчанию инициалы. */
  accessibilityLabel?: string
  style?: object
}
export const PersonalizationAvatar: ComponentType<PersonalizationAvatarProps>

/** Строка меню. */
export interface PersonalizationDropdownItem {
  id: string | number
  label: string
  disabled?: boolean
}

/**
 * Меню одного выбора под якорем — дочерним узлом. Открывается поверх экрана (нативная Modal),
 * открытием владеет хост; длиннее экрана — прокручивается.
 */
export interface PersonalizationDropdownProps {
  visible?: boolean
  /** Касание снаружи, «назад» или выбранная строка (после `onSelect`). */
  onClose?: () => void
  items: PersonalizationDropdownItem[]
  selectedId?: string | number
  onSelect?: (item: PersonalizationDropdownItem) => void
  /** Подпись «закрыть» для скринридера, по умолчанию «Close». */
  closeLabel?: string
  /** Занятые края окна (безопасная зона): меню на них не заходит. */
  insets?: { top?: number; bottom?: number }
  renderIcon?: (svg: string, color: string, size: number) => ReactNode
  /** Якорь: остаётся в своей вёрстке. */
  children?: ReactNode
  /** Стиль обёртки якоря. */
  style?: object
}
export const PersonalizationDropdown: ComponentType<PersonalizationDropdownProps>

/** Категория меню; `children` — её подкатегории. */
export interface PersonalizationDrawerItem {
  id: string | number
  title: string
  children?: PersonalizationDrawerItem[]
}

/**
 * Полноэкранное меню категорий. Нажатие на ветку открывает её уровень, на лист — `onSelect`; уровнями
 * владеет само меню. На экран (модалкой, слоем) его выводит хост: оно заполняет данное ему место,
 * безопасные зоны — за хостом.
 */
export interface PersonalizationDrawerProps {
  /** Заголовок верхнего уровня. */
  title: string
  items: PersonalizationDrawerItem[]
  /** Активная категория: Text/Brand со стрелкой впереди. */
  activeId?: string | number
  onSelect?: (item: PersonalizationDrawerItem) => void
  /** Уведомление: открытый уровень закрыт. */
  onBack?: () => void
  onClose?: () => void
  /** Подписи для скринридера, по умолчанию «Back» и «Close». */
  backLabel?: string
  closeLabel?: string
  renderIcon?: (svg: string, color: string, size: number) => ReactNode
  style?: object
}
export const PersonalizationDrawer: ComponentType<PersonalizationDrawerProps>

/**
 * Шапка экрана магазина: меню, название, корзина с числом товаров и кабинет. Высота 48, безопасная
 * зона сверху — за хостом.
 */
export interface PersonalizationHeaderProps {
  title?: string
  /** Число товаров на бейдже корзины; 0 — бейджа нет. */
  cartCount?: number
  /** Кнопки и бейдж, все по умолчанию `true`. */
  showMenu?: boolean
  showCart?: boolean
  showAccount?: boolean
  showCartBadge?: boolean
  onMenu?: () => void
  onCart?: () => void
  onAccount?: () => void
  /** Подписи для скринридера, по умолчанию «Menu», «Cart» и «Account». */
  menuLabel?: string
  cartLabel?: string
  accountLabel?: string
  renderIcon?: (svg: string, color: string, size: number) => ReactNode
  style?: object
}
export const PersonalizationHeader: ComponentType<PersonalizationHeaderProps>

/** Полоса прогресса высотой 8, непрерывная. */
export interface PersonalizationProgressBarProps {
  /** 0…1. */
  value?: number
  /** Подпись для скринридера. */
  accessibilityLabel?: string
  style?: object
}
export const PersonalizationProgressBar: ComponentType<PersonalizationProgressBarProps>

/** Состояние экрана: иконка 80, заголовок, сообщение и кнопка; любая часть не обязательна. */
export interface PersonalizationStateProps {
  /** Исходник SVG из `PERSONALIZATION_ICONS`. */
  icon?: string
  title?: string
  message?: string
  actionText?: string
  onAction?: () => void
  /** Цвет иконки: `empty` — Neutral Subtle (по умолчанию), `success` — Semantic/Success. */
  view?: 'empty' | 'success'
  renderIcon?: (svg: string, color: string, size: number) => ReactNode
  style?: object
}
export const PersonalizationState: ComponentType<PersonalizationStateProps>

/** Строка меню 32: иконка, подпись 18/28, бейдж и стрелка. */
export interface PersonalizationMenuItemProps {
  label: string
  /** Исходник SVG из `PERSONALIZATION_ICONS`. */
  icon?: string
  badge?: string | number
  /** Стрелка в конце, по умолчанию `true`. */
  showArrow?: boolean
  onPress?: () => void
  renderIcon?: (svg: string, color: string, size: number) => ReactNode
  style?: object
}
export const PersonalizationMenuItem: ComponentType<PersonalizationMenuItemProps>

/**
 * Заголовок экрана высотой 40: «назад», название 20/32, действия и крестик. С `avatar` или
 * `description` — вид Details: аватар SM, название 20/20 и описание 14/16.
 */
export interface PersonalizationPageTitleProps {
  title: string
  description?: string
  avatar?: PersonalizationAvatarContent
  /** Кнопка «назад»; без него её нет. */
  onBack?: () => void
  /** Крестик; без него его нет. */
  onClose?: () => void
  /** Узел между названием и крестиком. */
  actions?: ReactNode
  /** Подписи для скринридера, по умолчанию «Back» и «Close». */
  backLabel?: string
  closeLabel?: string
  renderIcon?: (svg: string, color: string, size: number) => ReactNode
  style?: object
}
export const PersonalizationPageTitle: ComponentType<PersonalizationPageTitleProps>

/** Заголовок секции 20/32 с кнопкой «Show all» справа; без `actionText` кнопки нет. */
export interface PersonalizationSectionTitleProps {
  title: string
  actionText?: string
  onAction?: () => void
  renderIcon?: (svg: string, color: string, size: number) => ReactNode
  style?: object
}
export const PersonalizationSectionTitle: ComponentType<PersonalizationSectionTitleProps>

/** Дата в ленте сообщений: по центру, 14/20 Text/Hint. */
export interface PersonalizationMessageDateProps {
  date: string
  style?: object
}
export const PersonalizationMessageDate: ComponentType<PersonalizationMessageDateProps>

/**
 * Нижняя плашка Background/Modal: верхние углы 24, поля 16/20, содержимое в ряд с шагом 20. Тёмная в
 * обеих схемах: и она, и кит внутри берут тёмный набор цветов.
 */
export interface PersonalizationModalBarProps {
  children?: ReactNode
  style?: object
}
export const PersonalizationModalBar: ComponentType<PersonalizationModalBarProps>

/** Плашка-предупреждение: иконка, текст и крестик, верхние углы 24. Тёмная в обеих схемах. */
export interface PersonalizationAlertBarProps {
  message: string
  /** Крестик; без него его нет. */
  onClose?: () => void
  /** Подпись крестика для скринридера, по умолчанию «Close». */
  closeLabel?: string
  renderIcon?: (svg: string, color: string, size: number) => ReactNode
  style?: object
}
export const PersonalizationAlertBar: ComponentType<PersonalizationAlertBarProps>

// --- Карточки: корзина, заказы, профиль, сообщения, категория -------------------------------------

/**
 * Товар в корзине: картинка с чекбоксом, цены, название, сердце, удаление, количество и кнопка. Часть
 * без своего колбэка не рисуется; поле количества есть всегда, без `onQuantityChange` — выключено.
 */
export interface PersonalizationCartItemProps {
  source?: object
  price: string
  /** Не зачёркнута. */
  oldPrice?: string
  /** До четырёх строк. */
  name: string
  selected?: boolean
  isFavorite?: boolean
  quantity?: number
  /** По умолчанию 1. */
  minQuantity?: number
  maxQuantity?: number
  /** `false` — поле количества выключено. По умолчанию `true`. */
  quantityEnabled?: boolean
  /** Кнопка справа; рисуется с `onAction`. */
  actionText?: string
  onSelectedChange?: (selected: boolean) => void
  onFavoriteChange?: (isFavorite: boolean) => void
  onRemove?: () => void
  /** Целое в границах: после кнопки или когда ввод закончен. */
  onQuantityChange?: (quantity: number) => void
  onAction?: () => void
  /** Нажатие на верхний ряд: картинку, цены и название. */
  onPress?: () => void
  /** Подписи для скринридера: «Select», «Favorites», «Remove», «Quantity», «Decrease», «Increase». */
  selectLabel?: string
  favoriteLabel?: string
  removeLabel?: string
  quantityLabel?: string
  decrementLabel?: string
  incrementLabel?: string
  renderIcon?: (svg: string, color: string, size: number) => ReactNode
  style?: object
}
export const PersonalizationCartItem: ComponentType<PersonalizationCartItemProps>

/** Товар заказа, 100 в ширину: картинка с бейджем количества и цена. */
export interface PersonalizationOrderProductProps {
  source?: object
  /** Бейдж на картинке, например «2 шт». */
  quantityText?: string
  price: string
  onPress?: () => void
  /** Подпись для скринридера; без неё — количество и цена. */
  accessibilityLabel?: string
  style?: object
}
export const PersonalizationOrderProduct: ComponentType<PersonalizationOrderProductProps>

/** Товар карточки заказа. */
export interface PersonalizationOrderCardProduct {
  id?: string
  source?: object
  quantityText?: string
  price: string
  accessibilityLabel?: string
}

/** Состояние заказа — цвет полосы у заголовка: Neutral Subtle или семантический. */
export type PersonalizationOrderStatus = 'neutral' | 'info' | 'success' | 'warning' | 'danger'

/** Карточка заказа: состояние и доставка, прокручиваемые товары, кнопка во всю ширину. */
export interface PersonalizationOrderCardProps {
  title: string
  delivery?: string
  /** По умолчанию `neutral`. */
  status?: PersonalizationOrderStatus
  products?: PersonalizationOrderCardProduct[]
  /** Кнопка; рисуется с `onAction`. */
  actionText?: string
  onAction?: () => void
  onPress?: () => void
  onProductPress?: (index: number) => void
  style?: object
}
export const PersonalizationOrderCard: ComponentType<PersonalizationOrderCardProps>

/**
 * Тон значения строки итогов: neutral — Text/Primary, success / warning / danger — Semantic кита. В
 * макете скидка — success, бонусы — warning, бесплатная доставка — success.
 */
export type PersonalizationOrderTotalsTone = 'neutral' | 'success' | 'warning' | 'danger'

/** Строка итогов заказа: подпись слева, справа значение, перед ним пометка («Delivery», «Courier:», «250 ₽»). */
export interface PersonalizationOrderTotalsRow {
  label: string
  value: string
  /** Пометка перед значением, например способ доставки (Text/Hint). */
  note?: string | null
  /** Цвет значения; по умолчанию и для неизвестного — neutral. */
  tone?: PersonalizationOrderTotalsTone | null
}

/**
 * Итоги заказа (только данные) — все строки от хоста («2 items»; «Subtotal» «2 000 ₽», «Discount»
 * «−500 ₽»; итог «Paid» «1 250 ₽»): кит ничего не считает и не форматирует. Рисует их
 * `PersonalizationOrderTotalsView`; тот же объект — его свойства.
 */
export interface PersonalizationOrderTotals {
  /** Заголовок блока; нет — нет строки. */
  title?: string | null
  rows: readonly PersonalizationOrderTotalsRow[]
  /**
   * Итог под вторым разделителем, полужирный; нет — ни разделителя, ни строки. Нет заголовка и строк —
   * итог сразу под верхним разделителем (двух подряд не бывает).
   */
  total?: PersonalizationOrderTotalsRow | null
}

/**
 * Итоги заказа: разделитель, заголовок, строки сумм (пометка перед значением), разделитель и итог;
 * шаг 8, тексты 18/28; заголовок, значения и итог — полужирные, пометка — Text/Hint, цвет значения —
 * `tone` строки. Разделитель — только между непустыми частями. Значение не шире половины строки и
 * переносится, подпись — не уже четверти. Нет ни заголовка, ни строк, ни итога — ничего.
 */
export interface PersonalizationOrderTotalsViewProps extends PersonalizationOrderTotals {
  style?: object
}
export const PersonalizationOrderTotalsView: ComponentType<PersonalizationOrderTotalsViewProps>

/** Покупатель в кабинете: аватар LG, имя, данные и кнопка «изменить». */
export interface PersonalizationProfileCardProps {
  name: string
  details?: string
  avatar?: PersonalizationAvatarContent
  /** Кнопка «изменить»; без него её нет. */
  onEdit?: () => void
  /** Подпись кнопки для скринридера, по умолчанию «Edit». */
  editLabel?: string
  renderIcon?: (svg: string, color: string, size: number) => ReactNode
  style?: object
}
export const PersonalizationProfileCard: ComponentType<PersonalizationProfileCardProps>

/** Группа сообщений в списке: аватар SM, название, описание, время и непрочитанные. */
export interface PersonalizationMessageGroupProps {
  title: string
  details?: string
  time?: string
  /** Бейдж с числом; 0 — без него, больше 99 — «99+». */
  unreadCount?: number
  avatar?: PersonalizationAvatarContent
  onPress?: () => void
  /** Непрочитанные для скринридера, по умолчанию «N unread». */
  unreadLabel?: (count: number) => string
  style?: object
}
export const PersonalizationMessageGroup: ComponentType<PersonalizationMessageGroupProps>

/**
 * Входящее сообщение: пузырь с хвостиком слева внизу, по ширине текста и не шире 85 % места. Время —
 * отдельной строкой справа.
 */
export interface PersonalizationMessageProps {
  text: string
  title?: string
  time?: string
  /** Нажатие на пузырь; с ним весь пузырь — кнопка, без него не нажимается. */
  onPress?: () => void
  style?: object
}
export const PersonalizationMessage: ComponentType<PersonalizationMessageProps>

/** Карточка категории: квадратная картинка во всю данную ширину и название. */
export interface PersonalizationCategoryCardProps {
  title: string
  source?: object
  onPress?: () => void
  style?: object
}
export const PersonalizationCategoryCard: ComponentType<PersonalizationCategoryCardProps>

/** Итог корзины внизу экрана: подпись, сумма и кнопка. Тёмный в обеих схемах. */
export interface PersonalizationCartBarProps {
  caption?: string
  total: string
  /** Не зачёркнута. */
  oldTotal?: string
  actionText?: string
  /** `false` — кнопка выключена. По умолчанию `true`. */
  actionEnabled?: boolean
  onAction?: () => void
  style?: object
}
export const PersonalizationCartBar: ComponentType<PersonalizationCartBarProps>

/**
 * Фото товара: листаемые квадратные картинки с бейджем, сердцем и точками. Одна картинка — без точек и
 * листания, ни одной — заглушка.
 */
export interface PersonalizationProductGalleryProps {
  images?: object[]
  /** Какая картинка показана: новое значение прокручивает к ней. */
  selectedIndex?: number
  /** Картинку перелистнули. */
  onIndexChange?: (index: number) => void
  /** Бейдж SM слева внизу. */
  badgeText?: string
  /** Вид бейджа, по умолчанию `warning`. */
  badgeView?: PersonalizationBadgeProps['view']
  isFavorite?: boolean
  /** Сердце справа вверху; без него его нет. */
  onFavoriteChange?: (isFavorite: boolean) => void
  onImagePress?: (index: number) => void
  /** Подпись сердца для скринридера, по умолчанию «Favorites». */
  favoriteLabel?: string
  /** Подпись картинки для скринридера (номер с единицы), по умолчанию «Photo 2 of 5». */
  imageLabel?: (number: number, count: number) => string
  renderIcon?: (svg: string, color: string, size: number) => ReactNode
  style?: object
}
export const PersonalizationProductGallery: ComponentType<PersonalizationProductGalleryProps>

// --- Отзывы ---------------------------------------------------------------------------------------

/** Товар, о котором отзыв: картинка 120, бренд и название. */
export interface PersonalizationReviewedProductProps {
  source?: object
  brand?: string
  name: string
  onPress?: () => void
  style?: object
}
export const PersonalizationReviewedProduct: ComponentType<PersonalizationReviewedProductProps>

/**
 * Фото отзыва: ряд плиток 60, прокручивается вбок. С `onRemove` у плиток корзина в углу, с `onAdd` —
 * пустая плитка с плюсом, пока фото меньше `maxPhotos`.
 */
export interface PersonalizationReviewPhotosProps {
  /** `source` картинок: адреса или файлы устройства. */
  photos?: object[]
  /** По умолчанию 5. */
  maxPhotos?: number
  onPhotoPress?: (index: number) => void
  onRemove?: (index: number) => void
  onAdd?: () => void
  /** Подписи для скринридера: «Photo 2 of 5» (номер с единицы), «Remove photo», «Add photo». */
  photoLabel?: (number: number, count: number) => string
  removeLabel?: string
  addLabel?: string
  renderIcon?: (svg: string, color: string, size: number) => ReactNode
  /** Поля ряда; прокручиваются вместе с ним. */
  contentContainerStyle?: object
  style?: object
}
export const PersonalizationReviewPhotos: ComponentType<PersonalizationReviewPhotosProps>

/**
 * Просмотр фото отзыва на весь экран (нативная Modal): чёрный в обеих схемах, фото листаются.
 * Открытием владеет хост.
 */
export interface PersonalizationReviewPhotoViewerProps {
  visible?: boolean
  photos?: object[]
  /** С какого фото открыть; новое значение при открытом просмотре листает к нему. */
  selectedIndex?: number
  onIndexChange?: (index: number) => void
  /** Кнопка удаления; новый список даёт хост. Без него кнопки нет. */
  onRemove?: (index: number) => void
  /** «Назад», системное «назад» или опустевший список. */
  onClose?: () => void
  /** Свои отступы безопасной зоны; без них — системные. */
  insets?: { top?: number; bottom?: number }
  /** Подписи для скринридера: «Back», «Remove photo», «Photo 2 of 5» (номер с единицы). */
  backLabel?: string
  removeLabel?: string
  photoLabel?: (number: number, count: number) => string
  renderIcon?: (svg: string, color: string, size: number) => ReactNode
}
export const PersonalizationReviewPhotoViewer: ComponentType<PersonalizationReviewPhotoViewerProps>

/** Раздел отзыва: «Достоинства», «Недостатки», «Комментарий»… */
export interface PersonalizationReviewSection {
  title?: string
  text?: string
}

/** Общее у отзывов: оценка, рекомендация, разделы и фото. Любая часть не обязательна. */
export interface PersonalizationReviewContentProps {
  /** 0…5 целыми звёздами; не задан — звёзд нет. */
  rating?: number
  recommendation?: string
  sections?: PersonalizationReviewSection[]
  photos?: object[]
  onPhotoPress?: (index: number) => void
  /** Подпись звёзд для скринридера, по умолчанию «N/5». */
  ratingLabel?: string
  /** Подпись фото для скринридера (номер с единицы), по умолчанию «Photo 2 of 5». */
  photoLabel?: (number: number, count: number) => string
  renderIcon?: (svg: string, color: string, size: number) => ReactNode
  style?: object
}

/** Свой отзыв: товар, звёзды с датой, состояние, рекомендация, разделы и фото. */
export interface PersonalizationUserReviewProps extends PersonalizationReviewContentProps {
  product?: { source?: object; brand?: string; name: string }
  date?: string
  /** Через черту после даты; без него черты нет. */
  time?: string
  /** Состояние отзыва («On moderation») — Status SM своей строкой под звёздами; без него строки нет. */
  statusText?: string
  /** Цвет точки состояния, по умолчанию `info`. */
  status?: PersonalizationStatusProps['status']
  onProductPress?: () => void
}
export const PersonalizationUserReview: ComponentType<PersonalizationUserReviewProps>

/** Чужой отзыв о товаре: автор с датой, звёзды, рекомендация, разделы и фото. */
export interface PersonalizationProductReviewProps extends PersonalizationReviewContentProps {
  author: string
  avatar?: PersonalizationAvatarContent
  date?: string
}
export const PersonalizationProductReview: ComponentType<PersonalizationProductReviewProps>

/** Общая оценка товара: число 60/64, звёзды MD и число отзывов. */
export interface PersonalizationRatingSummaryProps {
  /** Отформатированная оценка, например «4.9». */
  value: string
  /** Оценка числом для звёзд; без неё — число из `value`. */
  rating?: number
  /** Например «12 отзывов». */
  countText?: string
  renderIcon?: (svg: string, color: string, size: number) => ReactNode
  style?: object
}
export const PersonalizationRatingSummary: ComponentType<PersonalizationRatingSummaryProps>

/** Сколько отзывов с каждой оценкой: пять строк от 5 звёзд до 1. */
export interface PersonalizationRatingBarsProps {
  /** `[5★, 4★, 3★, 2★, 1★]`; доля строки — число к сумме. */
  counts?: number[]
  onRowPress?: (stars: number) => void
  /** Подпись строки для скринридера, по умолчанию «5 stars, 11 reviews». */
  rowLabel?: (stars: number, count: number) => string
  renderIcon?: (svg: string, color: string, size: number) => ReactNode
  style?: object
}
export const PersonalizationRatingBars: ComponentType<PersonalizationRatingBarsProps>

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

export interface PersonalizationRecommenderBlockOptions extends PersonalizationFavoritesProps {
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
  /** The field takes the focus (and the keyboard) as soon as it appears. `false` by default. */
  autoFocus?: boolean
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
export interface PersonalizationResultsScreenOptions extends PersonalizationFavoritesProps<PersonalizationSearchProduct> {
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
  /** Стрелка «вниз» у названия: список подкатегорий показывает хост. Без него стрелки нет. */
  onSubcategories?: () => void
  /** Подпись стрелки для скринридера, по умолчанию «Subcategories». */
  subcategoriesLabel?: string
  /** По умолчанию нет: число товаров — «N products». */
  foundPrefix?: string
  /** По умолчанию "products". */
  foundSuffix?: string
  /** По умолчанию "No products in this category." */
  emptyText?: string
}
export const PersonalizationCategoryScreen: ComponentType<PersonalizationCategoryScreenProps>

// --- Избранное ------------------------------------------------------------------------------------

/** Запись избранного: товар кита — снимок того, что рисует карточка. */
export interface PersonalizationFavoriteItem {
  id: string
  /** Снимок товара; `source` — из его картинки, `actionText` в снимке нет (его задаёт экран). */
  product: PersonalizationProduct
  /** Когда товар попал в избранное, мс. */
  addedAt: number
  /** `local` — добавлен на этом устройстве, `server` — пришёл ответом блока «Избранное». */
  origin: 'local' | 'server'
}

/**
 * Товар, который принимает хранилище: товар кита (карточки, блоки рекомендаций) или товар ответа API
 * (snake_case, как его отдают экраны выдачи и категории) — его переводит маппер виджетов кита. Товар
 * с готовой ценой-строкой или с `imageUrl` — товар кита и с лишними полями API (`currency`,
 * `picture`): его цена и картинка не меняются.
 */
export type PersonalizationFavoriteProduct = PersonalizationProduct | PersonalizationSearchProduct

/**
 * Избранное магазина на устройстве (AsyncStorage) — одно на магазин на весь процесс. Новые
 * добавления — сверху, пришедшие с сервера — в конце, в порядке ответа. Метки удаления живут 30
 * дней (не больше 500) и не дают ответу сервера вернуть убранный товар; повторное добавление
 * снимает метку. Битые данные на устройстве выбрасываются со строкой в лог; не прочитались (ошибка
 * чтения) — до конца сессии избранное живёт в памяти и записанное не перезаписывается.
 *
 * События: `add` → `tracking.addToFavorites(id)` (`wish`), `remove` → `tracking.removeFromFavorites(id)`
 * (`remove_wish`); повтор того же состояния и `merge` событий не шлют. Полную синхронизацию
 * (`syncFavorites`) хранилище не шлёт: она удалила бы на сервере товары, которых это устройство не
 * знает.
 *
 * `deleteUserCredentials` инстанса стирает избранное его магазина вместе с метками удаления — как
 * историю поиска кита; подписчики сразу видят пустой список, событий нет.
 */
export interface PersonalizationFavoritesStore {
  /** Записи по порядку; новый массив на каждое изменение. */
  readonly items: readonly PersonalizationFavoriteItem[]
  /** Id товаров в избранном — годятся прямо в `favoriteIds` компонентов кита. */
  readonly ids: ReadonlySet<string>
  /**
   * Завершается, когда записанное на устройстве прочитано (оно асинхронное). Изменения до этого уже
   * видны и после чтения накладываются на прочитанное.
   */
  readonly ready: Promise<void>
  contains(id: string | number): boolean
  /** В избранное, сверху; событие `wish`. Уже там или без id — ничего. */
  add(product: PersonalizationFavoriteProduct): void
  /** Из избранного, с меткой удаления; событие `remove_wish`. Нет там — ничего. */
  remove(id: string | number): void
  /** Сердце: `true` — `add(product)`, `false` — `remove(product.id)`. */
  set(product: PersonalizationFavoriteProduct, favorite: boolean): void
  /**
   * Ответ сервера (блок «Избранное» или свой источник хоста), по порядку: товар с меткой удаления
   * пропускается, имеющийся получает свежий снимок на прежнем месте, новый встаёт в конец с `server`.
   * Записи, которых нет в ответе, остаются. Событий нет. Экран избранного зовёт его сам.
   */
  merge(products: readonly PersonalizationFavoriteProduct[]): void
  /** Подписка на изменения списка; возвращает отписку. */
  subscribe(listener: () => void): () => void
}

export const PersonalizationFavorites: {
  /** Хранилище магазина инстанса (одно на магазин на весь процесс). */
  of(sdk: unknown): PersonalizationFavoritesStore
}

/**
 * Экран избранного: заголовок, плитка карточек в две колонки с залитыми сердцами (нажатие убирает
 * товар), пустое состояние (сердце контуром, текст, кнопка) и загрузчик; заголовок прокручивается с
 * плиткой, как у экранов категории и поиска. Рисует хранилище `PersonalizationFavorites` и
 * подписан на него. С `blockCode` на каждый показ — один запрос блока «Избранное» и слияние ответа
 * с хранилищем; ошибка и пустой ответ список не трогают. Пока список пуст и идёт чтение с
 * устройства или запрос — загрузчик. `deleteUserCredentials` стирает избранное магазина и метки
 * удаления — открытый экран показывает пустое.
 */
export interface PersonalizationFavoritesScreenProps {
  /** Явный инстанс; иначе резолв по shopId через фасад. */
  sdk?: unknown
  /** Магазин при нескольких зарегистрированных; без него — единственный. */
  shopId?: string
  /** Код блока рекомендаций с алгоритмом «Избранное»; нет или пустой — только список на устройстве. */
  blockCode?: string | null
  /**
   * Код экрана для попапов v3: на каждый показ — `PersonalizationPopups.of(sdk).screenOpened(screenName)`.
   * По умолчанию `favorites`; `null` — не сообщать.
   */
  screenName?: string | null
  /**
   * На экране ли он. Показ — монтирование и каждый переход в `true` (код экрана и запрос блока
   * заново); навигации, которая держит скрытые экраны смонтированными, — передавать. По умолчанию `true`.
   */
  active?: boolean
  /** По умолчанию "Favorites". */
  title?: string
  /** По умолчанию "You have not added any products to favorites yet." */
  emptyText?: string
  /** Кнопка пустого состояния, по умолчанию "Continue shopping"; рисуется с `onContinueShopping`. */
  continueShoppingText?: string
  /**
   * Кнопка карточки, по умолчанию "Add to cart"; рисуется только с `onProductAction`. `null` — без
   * кнопки и с обработчиком.
   */
  productActionText?: string | null
  /** Рейтинг в карточках, если он есть в снимке. По умолчанию `true`. */
  showRating?: boolean
  imageAspect?: 'square' | 'landscape' | 'portrait'
  /** «Назад» в заголовке; без него стрелки нет. */
  onBack?: () => void
  /** Нажатие на товар — товар кита из хранилища; источник перехода не ставится. */
  onProductPress?: (product: PersonalizationProduct) => void
  /** Кнопка карточки (`productActionText`); без него кнопки нет. */
  onProductAction?: (product: PersonalizationProduct) => void
  /** Кнопка пустого состояния; без него кнопки нет. */
  onContinueShopping?: () => void
  /** Ошибка запроса блока; список остаётся как был. */
  onError?: (error: unknown) => void
  /** Подпись сердца для скринридера, по умолчанию «Favorites». */
  favoriteLabel?: string
  renderIcon?: (svg: string, color: string, size: number) => ReactNode
  style?: object
}
export const PersonalizationFavoritesScreen: ComponentType<PersonalizationFavoritesScreenProps>

// --- Подписки -------------------------------------------------------------------------------------

/** Секция экрана подписок. */
export type PersonalizationSubscriptionSection = 'service' | 'promo' | 'other'

/**
 * Своя строка хоста на экране подписок (например, звонки: в API подписок их нет). Встаёт в свою
 * секцию после строк кита, участвует в «Save changes» (`onSaveCustom`) и, в секции `service`, в
 * правиле предупреждения. «Unsubscribe from all mailings» выключает строки секций `promo` и `other`.
 */
export interface PersonalizationSubscriptionRow {
  /** Уникальный id; повтор и пустой — строка пропускается. */
  id: string
  section: PersonalizationSubscriptionSection
  title: string
  /** Подпись под заголовком. */
  description?: string
  /**
   * Текущее значение у хоста. После успешного сохранения экран держит сохранённое, пока хост не даст
   * новое; новое значение хоста заменяет сохранённое насовсем — и когда потом вернётся к прежнему.
   */
  value: boolean
}

/** Ссылка экрана подписок: строка с иконкой внешней ссылки. */
export interface PersonalizationSubscriptionLink {
  title: string
  url: string
}

/** Тексты экрана подписок; пустая строка — текст по умолчанию. */
export interface PersonalizationSubscriptionsTexts {
  /** По умолчанию "Subscriptions". */
  title?: string
  /** По умолчанию "Choose which messages to receive:". */
  subtitle?: string
  /** По умолчанию "Service notifications". */
  serviceTitle?: string
  /** По умолчанию "About orders, delivery, payment and returns." */
  serviceDescription?: string
  /** По умолчанию "Email". */
  emailText?: string
  /** По умолчанию "SMS". */
  smsText?: string
  /** По умолчанию "Push notifications". */
  pushText?: string
  /** По умолчанию "Promotional mailings". */
  promoTitle?: string
  /** По умолчанию "Sales, discounts, new arrivals. Turning them off does not affect orders and bonuses". */
  promoDescription?: string
  /** По умолчанию "Receive mailings". */
  mailingsText?: string
  /** По умолчанию "Messengers (WhatsApp/Telegram)". */
  messengersText?: string
  /** По умолчанию "Other messages". */
  otherTitle?: string
  /** По умолчанию "Triggered messages". */
  triggeredText?: string
  /** По умолчанию "Abandoned cart, bonus reminders". */
  triggeredDescription?: string
  /** По умолчанию "Unsubscribe". */
  unsubscribeTitle?: string
  /** По умолчанию "Unsubscribe from all mailings". */
  unsubscribeAllText?: string
  /** По умолчанию "Contacts:". */
  contactsTitle?: string
  /** По умолчанию "Save changes". */
  saveText?: string
  /** Тост успешного сохранения, по умолчанию "Saved". */
  savedText?: string
  /** Тост ошибки сохранения, по умолчанию "Could not save the changes. Try again." */
  saveErrorText?: string
  /** Предупреждение, по умолчанию "Keep at least one channel, or we will not be able to tell you about your delivery". */
  alertText?: string
  /** Ошибка загрузки, по умолчанию "Something went wrong. Check your connection and try again." */
  errorText?: string
  /** По умолчанию "Retry". */
  retryText?: string
  /** Крестик предупреждения для скринридера, по умолчанию "Close". */
  closeLabel?: string
}

/**
 * Экран подписок: какие сообщения получать. Только API подписок по did, без секрета и без входа:
 * загрузка — `subscriptions.check()` на первом показе, на показе после неудачной загрузки и на показе
 * для другого покупателя — did (`sdk.deviceId`) не тот, для которого загружено, или его нет после
 * `deleteUserCredentials`; несохранённые изменения тогда сбрасываются (загрузчик;
 * ошибка — текст и «Retry», как у экранов выдачи, и `onError`), «Save changes» —
 * `subscriptions.manage(request)`. Устройство, которого сервер ещё не знает (`check()` — `SdkError`
 * `http` 400, `Client not found`), — не ошибка: все переключатели выключены, Save работает как обычно.
 *
 * Строки и флаги: Service — Email `emailTransactional`, SMS `smsTransactional`, Push
 * `mobilePushTransactional`; Promo — Receive mailings `emailBulk` `smsBulk` `mobilePushBulk`,
 * Messengers `telegramBulk` `whatsappBulk` `maxBulk`; Other — Triggered messages `*Chain` тех же
 * шести каналов. Составная строка включена, если включён хоть один её флаг; нажатие ставит всем её
 * флагам новое значение. «Unsubscribe from all mailings» — действие: выключает все `*Bulk` и `*Chain`
 * всех каналов (с `webPush*` и `wallet*`) и строки хоста в Promo и Other, сервисные не трогает.
 *
 * Переключатели меняют только экран; «Save changes» активна при отличиях от загруженного и шлёт
 * только отличающиеся флаги (вместе — `onSaveCustom` для строк хоста). Пока идёт сохранение, кнопка
 * выключена с загрузчиком, второе нажатие ничего не шлёт. Успех — тост `savedText`; ошибка —
 * изменения остаются, `onError` и тост `saveErrorText`; тосты — сверху, не поверх Save и
 * предупреждения. Ушёл насовсем (размонтирован), не сохранив, — изменения теряются; экран поверх и
 * возврат их не трогают.
 *
 * Выключил пользователь последний включённый сервисный канал (и сервисные строки хоста) — снизу
 * предупреждение (AlertBar) с крестиком; оно ничего не блокирует и не откатывает.
 *
 * `check()` отдаёт `false` и для «нет контакта», и для «отписан»: Email и SMS работают, только если
 * приложение заранее записало контакт покупателя в профиль (`profile.set`).
 *
 * Безопасную зону экран не держит: тост — у его верхнего края, предупреждение — у нижнего.
 */
export interface PersonalizationSubscriptionsScreenProps extends PersonalizationSubscriptionsTexts {
  /** Явный инстанс; иначе резолв по shopId через фасад. */
  sdk?: unknown
  /** Магазин при нескольких зарегистрированных; без него — единственный. */
  shopId?: string
  /**
   * Код экрана для попапов v3: на каждый показ — `PersonalizationPopups.of(sdk).screenOpened(screenName)`.
   * По умолчанию `subscriptions`; `null` — не сообщать.
   */
  screenName?: string | null
  /**
   * На экране ли он. Показ — монтирование и каждый переход в `true`: код экрана на каждый показ;
   * `check()` — только пока подписки этого покупателя не загружены (первый показ, показ после ошибки
   * загрузки, другой did или его нет), так что несохранённые изменения переживают экран поверх.
   * По умолчанию `true`.
   */
  active?: boolean
  /** Строки ссылок с иконкой внешней ссылки; пусто — блока нет. */
  links?: readonly PersonalizationSubscriptionLink[]
  /** Нажатие на ссылку; без него — `Linking.openURL(url)`. */
  onLinkClick?: (url: string) => void
  /** Контакт (например, адрес поддержки) — блок «Contacts:»; нет — блока нет. */
  contacts?: string | null
  /** Нажатие на контакт; без него контакт — обычный текст. */
  onContactClick?: (contacts: string) => void
  /** Свои строки хоста; без них — только строки кита. */
  customRows?: readonly PersonalizationSubscriptionRow[]
  /**
   * Сохранение строк хоста: изменённые `id → значение`, одновременно с `manage`. Отклонённый промис
   * или исключение — ошибка сохранения.
   */
  onSaveCustom?: (changes: Record<string, boolean>) => void | Promise<unknown>
  /** «Назад» в заголовке; без него стрелки нет. */
  onBack?: () => void
  /** Ошибка `check()` (кроме неизвестного серверу устройства) или сохранения. */
  onError?: (error: unknown) => void
  renderIcon?: (svg: string, color: string, size: number) => ReactNode
  style?: object
}
export const PersonalizationSubscriptionsScreen: ComponentType<PersonalizationSubscriptionsScreenProps>

// --- Главная кабинета -----------------------------------------------------------------------------

/** Покупатель на главной кабинета — от хоста: без секрета API имени и телефона не отдаёт. */
export interface PersonalizationAccountProfile {
  /** Имя; пустое — карточки нет. Инициалы аватара — первые буквы двух первых слов, заглавные. */
  name: string
  /** Строка под именем (телефон, почта). */
  details?: string | null
  /** Кнопка правки с карандашом; без него её нет. */
  onEdit?: (() => void) | null
}

/**
 * Карта лояльности на главной кабинета — от хоста: бонусы API отдаёт только с секретом и по телефону
 * участника. Пустые части карты не рисуются.
 */
export interface PersonalizationAccountLoyalty {
  /**
   * Баланс в шапке карты, обязательный, как на остальных платформах. Строка — как есть («50 550»),
   * число — без разрядов; пустая строка — шапка без баланса.
   */
  balance: string | number
  /** Подпись баланса, по умолчанию "bonuses" (карта печатает её заглавными). */
  balanceLabel?: string | null
  /** Уровень — поле карты под лентой; нет — поля нет. */
  level?: string | null
  /** Подпись уровня, по умолчанию "LEVEL". */
  levelLabel?: string | null
  /** Номер карты для штрихкода Code 128; нет или не закодировать — штрихкода нет. */
  code?: string | null
  /** Сколько штампов закрыто. */
  stamps?: number | null
  /** Сколько штампов всего; 0 — ряда нет. */
  stampsTotal?: number | null
  /** Логотип в шапке — `source` для Image, как у карты кита. */
  logoSource?: object | null
  /** Картинка ленты. */
  stripeSource?: object | null
  /** Эмблема уровня поверх ленты. */
  emblemSource?: object | null
}

/** Тексты главной кабинета; пустая строка — текст по умолчанию. */
export interface PersonalizationAccountTexts {
  /** По умолчанию "Orders". */
  ordersText?: string
  /** По умолчанию "Favorites". */
  favoritesText?: string
  /** По умолчанию "Messages". */
  messagesText?: string
  /** По умолчанию "Reviews". */
  reviewsText?: string
  /** По умолчанию "Subscriptions". */
  subscriptionsText?: string
  /** По умолчанию "Log out". */
  logoutText?: string
  /** Кнопка правки профиля для скринридера, по умолчанию "Edit". */
  editLabel?: string
}

/**
 * Главная кабинета: карточка покупателя (ProfileCard), карта лояльности (LoyaltyCard) и меню кабинета
 * (MenuItem: Orders, Favorites, Messages, Reviews, Subscriptions, Log out). Заголовка страницы нет,
 * прокручивается всё содержимое. Данные даёт хост: `profile` и `loyalty` (нет — нет карточки или карты).
 *
 * Пункт меню — только с обработчиком; бейдж — число больше нуля (`null` и 0 — без бейджа). Навигацию кит
 * не делает: избранное и подписки хост открывает сам (обычно экранами кита). «Log out» — действие, без
 * стрелки: только зовёт `onLogout`, кит ничего не стирает — сбросить покупателя (например,
 * `deleteUserCredentials`) решает приложение. Ни профиля, ни карты, ни пунктов — пустой экран.
 *
 * Безопасную зону экран не держит — её держит рамка хоста.
 */
export interface PersonalizationAccountScreenProps extends PersonalizationAccountTexts {
  /** Явный инстанс; иначе резолв по shopId через фасад. Нужен только для кода экрана попапов: без кода не ищется. */
  sdk?: unknown
  /** Магазин при нескольких зарегистрированных; без него — единственный. */
  shopId?: string
  /**
   * Код экрана для попапов v3: на каждый показ — `PersonalizationPopups.of(sdk).screenOpened(screenName)`.
   * По умолчанию `account`; `null` — не сообщать. Без инстанса SDK экран работает и ничего не сообщает.
   */
  screenName?: string | null
  /**
   * На экране ли он. Показ — монтирование и каждый переход в `true` (код экрана заново); навигации,
   * которая держит скрытые экраны смонтированными, — передавать. По умолчанию `true`.
   */
  active?: boolean
  /** Карточка покупателя; `null` — её нет. */
  profile?: PersonalizationAccountProfile | null
  /** Карта лояльности; `null` — её нет. */
  loyalty?: PersonalizationAccountLoyalty | null
  /** Свойства карты кита поверх собранных из `loyalty` — тонкая настройка (цвета, поля, стиль). */
  loyaltyCardProps?: Partial<PersonalizationLoyaltyCardProps>
  /** «Orders» (иконка bags); без него пункта нет. */
  onOrders?: (() => void) | null
  /** «Favorites» (heart); без него пункта нет. */
  onFavorites?: (() => void) | null
  /** «Messages» (message-center); без него пункта нет. */
  onMessages?: (() => void) | null
  /** «Reviews» (star); без него пункта нет. */
  onReviews?: (() => void) | null
  /** «Subscriptions» (envelope); без него пункта нет. */
  onSubscriptions?: (() => void) | null
  /** «Log out» (log-out, без стрелки); без него пункта нет. Кит сам ничего не стирает. */
  onLogout?: (() => void) | null
  /** Бейдж «Orders»: число больше нуля; `null` и 0 — без бейджа. */
  ordersBadge?: number | null
  /** Бейдж «Favorites». */
  favoritesBadge?: number | null
  /** Бейдж «Messages». */
  messagesBadge?: number | null
  /** Бейдж «Reviews». */
  reviewsBadge?: number | null
  /** Бейдж «Subscriptions». */
  subscriptionsBadge?: number | null
  renderIcon?: (svg: string, color: string, size: number) => ReactNode
  style?: object
}
export const PersonalizationAccountScreen: ComponentType<PersonalizationAccountScreenProps>

// --- Заказы ---------------------------------------------------------------------------------------

/** Товар заказа. Цена — готовая строка хоста. */
export interface PersonalizationOrderItem {
  /** Для `onProductClick`; без id товар не рисуется. */
  id: string
  /** Название — для скринридера. */
  name?: string | null
  /** Цена под картинкой, как её печатает магазин («1 500 ₽»). */
  price: string
  /** Картинка по адресу; `source` главнее. */
  imageUrl?: string | null
  /** Картинка как у карточек кита — `source` для Image (например, `require` ассета). */
  source?: object | number | null
  /** Количество — бейдж на картинке (`quantityText` экрана); меньше 1 — без бейджа. */
  quantity: number
}

/**
 * Заказ — только от хоста: история заказов API (`orders/by_user`) требует секрет магазина, кит его не
 * хранит и не шлёт. Даты, статусы словами и способ получения хост форматирует сам.
 */
export interface PersonalizationOrder {
  /** Для колбэков и заголовка (без `number`); без id заказ не рисуется, повтор id — остаётся первый. */
  id: string
  /** Номер в заголовке экрана заказа («Order #345»); нет — `id`. */
  number?: string | null
  /** Состояние словами: «Being assembled», «Expected on October 7», «Received on September 30». */
  statusText: string
  /** Способ получения: «Courier», «Pickup point». */
  delivery?: string | null
  /** Цвет полосы, как у карточки заказа; по умолчанию `neutral`. */
  status?: PersonalizationOrderStatus
  /** Вкладка «Finished»; иначе «Current». */
  finished: boolean
  items: readonly PersonalizationOrderItem[]
  /** Итоги на экране заказа; нет — блока нет. */
  totals?: PersonalizationOrderTotals | null
  /** Кнопка карточки в списке («Rate products»); рисуется, только когда задан `onOrderAction`. */
  actionText?: string | null
}

/** Тексты списка заказов; пустая строка — текст по умолчанию. */
export interface PersonalizationOrdersTexts {
  /** По умолчанию "Orders". */
  title?: string
  /** Вкладка текущих, по умолчанию "Current". */
  currentText?: string
  /** Вкладка завершённых, по умолчанию "Finished". */
  finishedText?: string
  /** Пустая вкладка текущих, по умолчанию "No current orders". */
  noCurrentText?: string
  /** Пустая вкладка завершённых, по умолчанию "No finished orders". */
  noFinishedText?: string
  /** Заказов нет совсем, по умолчанию "You haven't ordered anything yet." */
  emptyText?: string
  /** Кнопка при пустом списке, по умолчанию "Place an order"; рисуется с `onStartShopping`. */
  startShoppingText?: string
  /** Ошибка первой загрузки, по умолчанию "Could not load the orders." */
  errorText?: string
  /** По умолчанию "Retry". */
  retryText?: string
}

/**
 * Заказы покупателя: заголовок, вкладки Current / Finished (группа кнопок на всю ширину) и карточки
 * заказов (`PersonalizationOrderCard`); заголовок прокручивается с содержимым. Заказы даёт хост
 * загрузчиком `loadOrders`, вкладка — `finished`, порядок — хоста. По умолчанию Current; текущих нет, а
 * завершённые есть — Finished; выбор пользователя держится и после перезагрузки. Пустая вкладка —
 * короткий текст по центру (Text/Hint), без иконки и кнопки; заказов нет совсем — состояние кита без
 * вкладок (иконка bags, текст, «Place an order» с `onStartShopping`). Без загрузчика экран заказов не
 * знает и показывает Loader, а не «заказов нет»; загрузчик, заданный уже показанному экрану, который ещё
 * ничего не загрузил, запускает загрузку сразу.
 *
 * Загрузка — на каждый показ (статусы меняются). Первая — Loader; её ошибка — текст и «Retry» и
 * `onError`. Перезагрузка — только после ответа загрузчика: пока она идёт, загруженное остаётся; её сбой
 * загруженное не прячет — только `onError`. Безопасную зону экран не держит — её держит рамка хоста.
 */
export interface PersonalizationOrdersScreenProps extends PersonalizationOrdersTexts {
  /** Явный инстанс; иначе резолв по shopId через фасад. Нужен только для кода экрана попапов: без кода не ищется. */
  sdk?: unknown
  /** Магазин при нескольких зарегистрированных; без него — единственный. */
  shopId?: string
  /**
   * Код экрана для попапов v3: на каждый показ — `PersonalizationPopups.of(sdk).screenOpened(screenName)`.
   * По умолчанию `orders`; `null` — не сообщать. Без инстанса SDK экран работает и ничего не сообщает.
   */
  screenName?: string | null
  /**
   * На экране ли он. Показ — монтирование и каждый переход в `true`: загрузка заказов и код экрана
   * заново; навигации, которая держит скрытые экраны смонтированными, — передавать. По умолчанию `true`.
   */
  active?: boolean
  /**
   * Загрузчик хоста: на каждый показ. Отклонённый промис, исключение и ответ не-массив — ошибка загрузки.
   * Задан показанному экрану, который с загрузчиком ещё не грузил, — загрузка сразу; смена одного
   * загрузчика на другой загрузку не запускает.
   */
  loadOrders?: (() => Promise<readonly PersonalizationOrder[]>) | null
  /** «Назад» в заголовке; без него стрелки нет. */
  onBack?: () => void
  /** Нажатие на карточку заказа. */
  onOrderClick?: (order: PersonalizationOrder) => void
  /** Нажатие на товар в карточке. */
  onProductClick?: (order: PersonalizationOrder, item: PersonalizationOrderItem) => void
  /** Кнопка карточки (`actionText` заказа); без него кнопок нет. */
  onOrderAction?: (order: PersonalizationOrder) => void
  /** «Place an order» при пустом списке; без него кнопки нет. */
  onStartShopping?: () => void
  /** Ошибка загрузки (и первой, и перезагрузки). */
  onError?: (error: unknown) => void
  /**
   * Бейдж количества товара из целого числа от 1, по умолчанию «1 pc», «2 pcs»; количество меньше 1,
   * пустая строка или `null` — без бейджа.
   */
  quantityText?: (quantity: number) => string | null
  renderIcon?: (svg: string, color: string, size: number) => ReactNode
  style?: object
}
export const PersonalizationOrdersScreen: ComponentType<PersonalizationOrdersScreenProps>

/** Тексты экрана заказа; пустая строка — текст по умолчанию. */
export interface PersonalizationOrderTexts {
  /** Заголовок: `%s` — номер заказа (нет — id), по умолчанию "Order #%s". */
  titleFormat?: string
  /** По умолчанию "Repeat". */
  repeatText?: string
  /** По умолчанию "Return". */
  returnText?: string
  /** По умолчанию "Cancel". */
  cancelText?: string
}

/**
 * Заказ покупателя: заголовок «Order #345» со стрелкой назад, шапка без рамки (полоса цвета `status`,
 * `statusText`, `delivery` — Text/Hint), товары (прокручиваются вбок до правого края), итоги
 * (`PersonalizationOrderTotalsView`) и закреплённая снизу панель: «Repeat», «Return», «Cancel» — Secondary
 * MD с иконкой, поровну по ширине; длинная подпись обрезается многоточием. Кнопка — только с обработчиком (что можно с заказом, решает хост); ни
 * одного — нет панели. Ничего не загружает: заказ — готовый `order` хоста. Содержимое прокручивается
 * над панелью. Безопасную зону экран не держит — её держит рамка хоста.
 */
export interface PersonalizationOrderScreenProps extends PersonalizationOrderTexts {
  /** Явный инстанс; иначе резолв по shopId через фасад. Нужен только для кода экрана попапов: без кода не ищется. */
  sdk?: unknown
  /** Магазин при нескольких зарегистрированных; без него — единственный. */
  shopId?: string
  /**
   * Код экрана для попапов v3: на каждый показ — `PersonalizationPopups.of(sdk).screenOpened(screenName)`.
   * По умолчанию `order`; `null` — не сообщать.
   */
  screenName?: string | null
  /** На экране ли он. Показ — монтирование и каждый переход в `true` (код экрана заново). По умолчанию `true`. */
  active?: boolean
  /** Заказ — тот, что пришёл в списке. */
  order: PersonalizationOrder
  /** «Назад» в заголовке; без него стрелки нет. */
  onBack?: () => void
  /** Нажатие на товар. */
  onProductClick?: (order: PersonalizationOrder, item: PersonalizationOrderItem) => void
  /** «Repeat» (arrow-rotate-cw); без него кнопки нет. */
  onRepeat?: ((order: PersonalizationOrder) => void) | null
  /** «Return» (arrow-to-top-bar); без него кнопки нет. */
  onReturn?: ((order: PersonalizationOrder) => void) | null
  /** «Cancel» (cross-large); без него кнопки нет. */
  onCancel?: ((order: PersonalizationOrder) => void) | null
  /** Бейдж количества товара, как у списка: по умолчанию «1 pc», «2 pcs»; меньше 1 — без бейджа. */
  quantityText?: (quantity: number) => string | null
  renderIcon?: (svg: string, color: string, size: number) => ReactNode
  style?: object
}
export const PersonalizationOrderScreen: ComponentType<PersonalizationOrderScreenProps>

// --- Сообщения ------------------------------------------------------------------------------------

/**
 * Группа сообщений (рассылок) — только от хоста: история уведомлений API (`GET /notifications`) требует
 * секрет магазина, кит его не хранит и не шлёт. Время хост форматирует сам.
 */
export interface PersonalizationInboxGroup {
  /** Для колбэков и ленты; без id группа не рисуется, повтор id — остаётся первая. */
  id: string
  title: string
  /** Описание: на карточке целиком, в заголовке ленты — одной строкой. */
  details?: string | null
  /** Время справа: «Now», «10:35», «20 December 2026». */
  time?: string | null
  /** Непрочитанные — бейдж; по умолчанию 0, без бейджа. */
  unreadCount?: number
  /** Инициалы аватара; по умолчанию — первая буква названия. */
  initials?: string | null
  /** Картинка аватара по адресу; `source` главнее. */
  imageUrl?: string | null
  /** Картинка аватара — `source` для Image (например, `require` ассета). */
  source?: object | number | null
  /** Подложка аватара, по умолчанию `neutral`. */
  avatarView?: PersonalizationAvatarView
}

/** Сообщение ленты — готовые строки хоста. */
export interface PersonalizationInboxMessage {
  /** Без id сообщение не рисуется; повтор id — одно сообщение. */
  id: string
  text: string
  title?: string | null
  /** Время в пузыре: «9:00», «2 min ago». */
  time?: string | null
  /**
   * Подпись дня: «20 December 2026», «Today». Подряд идущие с одинаковой — одна секция; пустая — без подписи.
   * Кит её не пересчитывает: прошла полночь при открытой ленте — подписи загруженного и страниц, пришедших
   * после, расходятся до следующего показа.
   */
  date: string
  /** Непрочитанное — уйдёт в `onRead`. По умолчанию `false`. */
  unread?: boolean
  /** Нажимается ли при заданном `onMessageClick`. По умолчанию `true`. */
  clickable?: boolean
}

/** Страница ленты. */
export interface PersonalizationInboxPage {
  /** НОВЫЕ ПЕРВЫМИ, как отдаёт API. Пустая страница — конец ленты. */
  messages: readonly PersonalizationInboxMessage[]
  /** Есть ли страница старее. */
  hasMore: boolean
}

/** Тексты списка групп; пустая строка — текст по умолчанию. */
export interface PersonalizationMessagesTexts {
  /** По умолчанию "Messages". */
  title?: string
  /** Кнопка «прочитать все» для скринридера, по умолчанию "Mark all as read". */
  readAllLabel?: string
  /** Групп нет, по умолчанию "You have no messages yet." */
  emptyText?: string
  /** Ошибка первой загрузки, по умолчанию "Could not load the messages." */
  errorText?: string
  /** По умолчанию "Retry". */
  retryText?: string
  /** Тост ошибки `onReadAll`, по умолчанию "Could not mark the messages as read. Try again." */
  readAllErrorText?: string
}

/**
 * Сообщения кабинета — центр уведомлений, не чат: заголовок и группы рассылок
 * (`PersonalizationMessageGroup`) в порядке хоста; заголовок прокручивается с содержимым. Группы даёт хост
 * загрузчиком `loadGroups`. Без загрузчика — Loader.
 *
 * Загрузка — на каждый показ, как у экрана заказов: первая — Loader, её ошибка — текст и «Retry» и
 * `onError`; перезагрузка загруженное не прячет, её сбой — только `onError`. Безопасную зону экран не
 * держит — её держит рамка хоста.
 */
export interface PersonalizationMessagesScreenProps extends PersonalizationMessagesTexts {
  /** Явный инстанс; иначе резолв по shopId через фасад. Нужен только для кода экрана попапов: без кода не ищется. */
  sdk?: unknown
  /** Магазин при нескольких зарегистрированных; без него — единственный. */
  shopId?: string
  /**
   * Код экрана для попапов v3: на каждый показ — `PersonalizationPopups.of(sdk).screenOpened(screenName)`.
   * По умолчанию `messages`; `null` — не сообщать.
   */
  screenName?: string | null
  /** На экране ли он. Показ — монтирование и каждый переход в `true`: загрузка групп и код экрана заново. По умолчанию `true`. */
  active?: boolean
  /**
   * Загрузчик хоста: на каждый показ. Отклонённый промис, исключение и ответ не-массив — ошибка загрузки.
   * Задан показанному экрану, который с загрузчиком ещё не грузил, — загрузка сразу.
   */
  loadGroups?: (() => Promise<readonly PersonalizationInboxGroup[]>) | null
  /** «Назад» в заголовке; без него стрелки нет. */
  onBack?: () => void
  /** Нажатие на карточку группы. */
  onGroupClick?: (group: PersonalizationInboxGroup) => void
  /**
   * «Mark all as read» справа в заголовке; кнопка видна только с ним и с непрочитанными. Пока промис не
   * завершён, она неактивна. Успех — бейджи гаснут и группы грузятся заново; отклонённый — тост и
   * `onError`. Ответ после ухода с экрана отбрасывается.
   */
  onReadAll?: (() => Promise<unknown> | void) | null
  /** Ошибка загрузки (и первой, и перезагрузки) и `onReadAll`. */
  onError?: (error: unknown) => void
  /** Непрочитанные группы для скринридера, по умолчанию «N unread». */
  unreadLabel?: (count: number) => string
  renderIcon?: (svg: string, color: string, size: number) => ReactNode
  style?: object
}
export const PersonalizationMessagesScreen: ComponentType<PersonalizationMessagesScreenProps>

/** Тексты ленты группы; пустая строка — текст по умолчанию. */
export interface PersonalizationMessageGroupTexts {
  /** Сообщений нет, по умолчанию "No messages here yet." */
  emptyText?: string
  /** Ошибка первой загрузки, по умолчанию "Could not load the messages." */
  errorText?: string
  /** По умолчанию "Retry". */
  retryText?: string
}

/**
 * Лента рассылок одной группы: закреплённый заголовок (аватар, название, описание одной строкой) и
 * сообщения (`PersonalizationMessage`) по датам — старые сверху, новые снизу; открывается у самого нового,
 * короткая начинается сверху.
 *
 * Страницы даёт хост загрузчиком `loadMessages(page)`; прокрутка к верху грузит следующую, прочитанное при
 * этом не сдвигается. Повторный показ грузит страницу 1 и сливает её с лентой, не пряча её: на своём
 * отрезке страница 1 — правда; ни одного общего `id` или у известного сообщения другая `date` — лента
 * заменяется. Другой `group.id` или другой инстанс — лента заново. Безопасную зону
 * экран не держит — её держит рамка хоста.
 */
export interface PersonalizationMessageGroupScreenProps extends PersonalizationMessageGroupTexts {
  /** Явный инстанс; иначе резолв по shopId через фасад. Нужен только для кода экрана попапов: без кода не ищется. */
  sdk?: unknown
  /** Магазин при нескольких зарегистрированных; без него — единственный. */
  shopId?: string
  /**
   * Код экрана для попапов v3: на каждый показ — `PersonalizationPopups.of(sdk).screenOpened(screenName)`.
   * По умолчанию `message_group`; `null` — не сообщать.
   */
  screenName?: string | null
  /** На экране ли он. Показ — монтирование и каждый переход в `true`: страница 1 и код экрана заново. По умолчанию `true`. */
  active?: boolean
  /** Группа — та, что пришла в списке: заголовок и чья лента. */
  group: PersonalizationInboxGroup
  /**
   * Загрузчик страницы хоста; `page` — с 1, 1 — самые новые. Отклонённый промис, исключение и ответ без
   * массива `messages` — ошибка: первой страницы — на весь экран, следующей — «Retry» над лентой.
   */
  loadMessages?: ((page: number) => Promise<PersonalizationInboxPage>) | null
  /** «Назад» в заголовке; без него стрелки нет. */
  onBack?: () => void
  /** Показанные непрочитанные сообщения, каждый `id` один раз за жизнь экрана (ленты этой группы). */
  onRead?: (messages: PersonalizationInboxMessage[]) => void
  /** Нажатие на сообщение; без него сообщения не нажимаются. Не нажимаются и сообщения с `clickable: false`. */
  onMessageClick?: (message: PersonalizationInboxMessage) => void
  /** Ошибка загрузки любой страницы. */
  onError?: (error: unknown) => void
  renderIcon?: (svg: string, color: string, size: number) => ReactNode
  style?: object
}
export const PersonalizationMessageGroupScreen: ComponentType<PersonalizationMessageGroupScreenProps>

// --- Отзывы: экраны кабинета ---------------------------------------------------------------------

/** Товар, который ждёт отзыва, — от хоста. */
export interface PersonalizationReviewItem {
  /** Составляет хост, например заказ и товар. Без id товара в форме нет, повтор id — остаётся первый. */
  id: string
  name: string
  brand?: string | null
  /** Картинка по адресу; `source` главнее. */
  imageUrl?: string | null
  /** Картинка — `source` для Image (например, `require` ассета). */
  source?: object | number | null
}

/** Оставленный отзыв — готовые строки хоста. */
export interface PersonalizationReviewRecord {
  /** Без id отзыв не рисуется; повтор id — остаётся первый. */
  id: string
  /** Название товара. */
  name: string
  brand?: string | null
  /** Картинка товара по адресу; `source` главнее. */
  imageUrl?: string | null
  /** Картинка товара — `source` для Image (например, `require` ассета). */
  source?: object | number | null
  /** 0…5 целыми звёздами. */
  rating: number
  /** «19 September 2026». */
  date?: string | null
  /** «10:35» — через черту после даты. */
  time?: string | null
  /** «I recommend this product». */
  recommendation?: string | null
  /** «Advantages», «Disadvantages», «Comment»… */
  sections?: readonly PersonalizationReviewSection[]
  /** `source` картинок: адреса или файлы устройства. Нажатие открывает просмотр. */
  photos?: readonly (object | number)[]
  /** Состояние («On moderation», «Published», «Rejected»); без него строки нет. */
  statusText?: string | null
  /** Цвет точки состояния, по умолчанию `info`. */
  status?: PersonalizationStatusProps['status']
}

/** Страница оставленных отзывов. */
export interface PersonalizationReviewsPage {
  /** Новые первыми. Пустая страница — конец списка. */
  reviews: readonly PersonalizationReviewRecord[]
  /** Есть ли следующая страница. По умолчанию `false`. */
  hasMore?: boolean
  /** Сколько отзывов всего; `null` — «Showed 10 from 55» не рисуется. */
  total?: number | null
  /** Сколько товаров ждёт отзыва; берётся из страницы 1. По умолчанию 0. */
  waitingCount?: number
}

/** Тексты экрана отзывов; пустая строка — текст по умолчанию. */
export interface PersonalizationReviewsTexts {
  /** По умолчанию "Reviews". */
  title?: string
  /** По умолчанию "Waiting for your reviews". */
  waitingText?: string
  /** По умолчанию "Your reviews". */
  yourReviewsText?: string
  /** По умолчанию "Showed". */
  countPrefix?: string
  /** По умолчанию "from". */
  countSeparator?: string
  /** По умолчанию "Load more". */
  loadMoreText?: string
  /** Тост ошибки следующей страницы, по умолчанию "Could not load more reviews. Try again." */
  loadMoreErrorText?: string
  /** По умолчанию "You have not left any reviews yet." */
  emptyText?: string
  /** По умолчанию "Start shopping". */
  startShoppingText?: string
  /** Ошибка первой загрузки, по умолчанию "Could not load the reviews." */
  errorText?: string
  /** По умолчанию "Retry". */
  retryText?: string
  /** Стрелка «назад» для скринридера, по умолчанию "Back". */
  backLabel?: string
}

/**
 * Отзывы покупателя (Figma PersonalAccount / Reviews / My reviews): строка «Waiting for your reviews» с
 * числом, оставленные отзывы (`PersonalizationUserReview`) через линию, «Showed 10 from 55» и «Load more»;
 * заголовок прокручивается с содержимым. Отзывы даёт хост загрузчиком `loadReviews(page)`. Без загрузчика —
 * Loader. Фото открываются в просмотре без удаления.
 *
 * Загрузка — на каждый показ, как у экрана заказов: первая — Loader, её ошибка — текст и «Retry» и
 * `onError`. Повторный показ грузит страницу 1, не пряча список: та же — обновляются только `waitingCount` и
 * `total`, другая — заменяет весь список; её сбой — только `onError`. Безопасную зону экран не держит — её
 * держит рамка хоста.
 */
export interface PersonalizationReviewsScreenProps extends PersonalizationReviewsTexts {
  /** Явный инстанс; иначе резолв по shopId через фасад. Нужен только для кода экрана попапов: без кода не ищется. */
  sdk?: unknown
  /** Магазин при нескольких зарегистрированных; без него — единственный. */
  shopId?: string
  /**
   * Код экрана для попапов v3: на каждый показ — `PersonalizationPopups.of(sdk).screenOpened(screenName)`.
   * По умолчанию `reviews`; `null` — не сообщать.
   */
  screenName?: string | null
  /** На экране ли он. Показ — монтирование и каждый переход в `true`: страница 1 и код экрана заново. По умолчанию `true`. */
  active?: boolean
  /**
   * Загрузчик страницы хоста; `page` — с 1. Отклонённый промис, исключение и ответ без массива `reviews` —
   * ошибка: первой страницы — на весь экран, следующей — тост, а «Load more» снова активна.
   */
  loadReviews?: ((page: number) => Promise<PersonalizationReviewsPage>) | null
  /** «Назад» в заголовке; без него стрелки нет. */
  onBack?: () => void
  /** Нажатие на «Waiting for your reviews»: форму отзыва открывает хост. Без него строки нет. */
  onWaitingClick?: (() => void) | null
  /** Нажатие на товар отзыва; без него товар не нажимается. */
  onProductClick?: ((review: PersonalizationReviewRecord) => void) | null
  /** «Start shopping», когда нет ни отзывов, ни ждущих; без него кнопки нет. */
  onStartShopping?: (() => void) | null
  /** Ошибка загрузки любой страницы. */
  onError?: (error: unknown) => void
  /** Подпись звёзд для скринридера, по умолчанию «N/5». */
  ratingLabel?: (rating: number) => string
  /** Подпись фото для скринридера (номер с единицы), по умолчанию «Photo 2 of 5». */
  photoLabel?: (number: number, count: number) => string
  renderIcon?: (svg: string, color: string, size: number) => ReactNode
  style?: object
}

export interface PersonalizationReviewsScreenHandle {
  /**
   * Отзывы изменились, пока экран на виду: страница 1 заново, список не прячется. Код экрана попапам не
   * сообщается. Не на виду — ничего: загрузит следующий показ.
   */
  reload(): void
}

export const PersonalizationReviewsScreen: ForwardRefExoticComponent<
  PersonalizationReviewsScreenProps & RefAttributes<PersonalizationReviewsScreenHandle>
>

/** Введённый отзыв. */
export interface PersonalizationReviewForm {
  /** 1…5. */
  rating: number
  /** Рекомендует ли; `null` — не выбрано. */
  recommended: boolean | null
  /** Тексты без пробелов по краям; пустое — `''`. */
  advantages: string
  disadvantages: string
  comment: string
  /** Фото — как их отдал `onAddPhotos`; без него — пусто. */
  photos: (object | number)[]
}

/**
 * Ответ отправки хоста: `ok` — отзыв отправлен; `error` — нет: экран показывает `message` (без него — свой
 * `sendErrorText`) тостом и отдаёт ответ в `onError`. Отклонённый промис и исключение — `error` без
 * сообщения, в `onError` уходит само исключение. Строка `'ok'` тоже принимается.
 */
export type PersonalizationReviewSubmitResult = { readonly type: 'ok' } | { readonly type: 'error'; readonly message?: string }

/** Готовые ответы: `PersonalizationReviewSubmitResult.ok`, `.error('The review was not accepted')`. */
export const PersonalizationReviewSubmitResult: {
  readonly ok: PersonalizationReviewSubmitResult
  error(message?: string | null): PersonalizationReviewSubmitResult
}

/** Тексты формы отзыва; пустая строка — текст по умолчанию. */
export interface PersonalizationNewReviewTexts {
  /** По умолчанию "New review". */
  title?: string
  /** Звёзды для скринридера, по умолчанию "Your rating". */
  ratingLabel?: string
  /** По умолчанию "Would you recommend this product?" */
  recommendPlaceholder?: string
  /** По умолчанию "I recommend this product". */
  recommendText?: string
  /** По умолчанию "I do not recommend this product". */
  notRecommendText?: string
  /** По умолчанию "Advantages". */
  advantagesLabel?: string
  /** По умолчанию "Disadvantages". */
  disadvantagesLabel?: string
  /** По умолчанию "Comment". */
  commentLabel?: string
  /** По умолчанию "Product photos"; рисуется с `onAddPhotos`. */
  photosTitle?: string
  /** `%s` — `maxPhotos`; по умолчанию "Up to %s photos". */
  photosHintFormat?: string
  /** По умолчанию "Send review". */
  sendText?: string
  /** По умолчанию "Previous". */
  previousText?: string
  /** По умолчанию "Next". */
  nextText?: string
  /** Тост после `ok`, по умолчанию "Thank you! Your review has been sent." */
  sentText?: string
  /** Тост после `error` без сообщения, по умолчанию "Could not send the review. Try again." */
  sendErrorText?: string
  /** Товаров не осталось, по умолчанию "You have reviewed everything." */
  finishedText?: string
  /** Подписи для скринридера: "Back", "Add photo", "Remove photo", "Close" (подложка меню). */
  backLabel?: string
  addPhotoLabel?: string
  removePhotoLabel?: string
  closeLabel?: string
}

/**
 * Отзыв о купленном товаре (Figma PersonalAccount / Reviews / New review): товар, звёзды (обязательны),
 * рекомендация из двух вариантов, «Advantages», «Disadvantages», «Comment», фото, «Send review» и переходы
 * «Previous» / «Next» по `items`; кнопки прокручиваются с формой. Введённое по каждому товару помнится, пока
 * экран жив. Отзыв шлёт обработчик хоста `submit`; отправленный товар уходит из формы, показан следующий, а
 * нет его — предыдущий; не осталось никого — «You have reviewed everything.» и `onFinished`.
 *
 * Блок фото — только с `onAddPhotos`: выбор снимков и доступ к ним — дело хоста. Безопасную зону экран не
 * держит. Клавиатура — как у экрана персональных данных; прокрутка пальцем и касание мимо её закрывают.
 */
export interface PersonalizationNewReviewScreenProps extends PersonalizationNewReviewTexts {
  /**
   * Явный инстанс; иначе резолв по shopId через фасад. Нужен для кода экрана попапов: без кода не ищется.
   * Сменился (без него — `shopId`) — форма заново: черновики и отправленные забыты, поздний ответ прежней
   * отправки ничего не меняет, хосту о нём не сообщается, `onFinished` тоже.
   */
  sdk?: unknown
  /** Магазин при нескольких зарегистрированных; без него — единственный. */
  shopId?: string
  /**
   * Код экрана для попапов v3: на каждый показ — `PersonalizationPopups.of(sdk).screenOpened(screenName)`.
   * По умолчанию `new_review`; `null` — не сообщать.
   */
  screenName?: string | null
  /** На экране ли он. Показ — монтирование и каждый переход в `true` (код экрана заново). По умолчанию `true`. */
  active?: boolean
  /**
   * Товары, которые ждут отзыва, по порядку хоста. Новый список: показанный товар остаётся, если он в нём
   * есть, иначе — ближайший; черновики исчезнувших забываются. Пока отзыв уходит, список ждёт ответа.
   * Отправленный товар в форму не возвращается, даже если он ещё в списке.
   */
  items: readonly PersonalizationReviewItem[]
  /** С какого товара открыть; без него (или если его нет) — с первого. */
  startItemId?: string | null
  /** Отправка хоста. Без неё «Send review» неактивна, в лог — одно предупреждение. */
  submit?: ((item: PersonalizationReviewItem, form: PersonalizationReviewForm) => Promise<PersonalizationReviewSubmitResult | 'ok'>) | null
  /** Отзыв отправлен (`ok`) — один раз на отправку. */
  onSubmitted?: (item: PersonalizationReviewItem, form: PersonalizationReviewForm) => void
  /** Отправлен последний товар: хост закрывает экран. Экран не на виду — при следующем показе. */
  onFinished?: () => void
  /**
   * Выбор фото хоста: не больше `remaining` `source` картинок (лишние отбрасываются), пустой список —
   * передумал. Кит разрешений не просит. Пока выбор идёт, второго вызова нет, а «Send review» неактивна.
   * Снимки достаются товару, для которого их выбирали. Без него блока фото нет.
   */
  onAddPhotos?: ((remaining: number) => Promise<readonly (object | number)[]>) | null
  /** По умолчанию 5. */
  maxPhotos?: number
  /** «Назад» в заголовке; без него стрелки нет. О неотправленном экран не спрашивает. */
  onBack?: () => void
  /** Отзыв не отправлен (исключение или ответ `{ type: 'error', message? }`) или не удался `onAddPhotos`. */
  onError?: (error: unknown) => void
  /** Подпись фото для скринридера (номер с единицы), по умолчанию «Photo 2 of 5». */
  photoLabel?: (number: number, count: number) => string
  renderIcon?: (svg: string, color: string, size: number) => ReactNode
  style?: object
}
export const PersonalizationNewReviewScreen: ComponentType<PersonalizationNewReviewScreenProps>

// --- Вход и регистрация по SMS-коду -------------------------------------------------------------

/** Зачем покупателю код: вход (PersonalizationLoginScreen) или регистрация (PersonalizationRegistrationScreen). */
export type PersonalizationAuthPurpose = 'login' | 'registration'

/**
 * Ответ источника кодов: `ok` — код отправлен / верный; `wrongCode` — код неверный (только у `checkCode`,
 * от `sendCode` он — ошибка без сообщения); `error` — запрос не удался: экран показывает `message` (без
 * него — свой `errorText`) тостом сверху и отдаёт ответ в `onError`. Отклонённый промис и исключение —
 * `error` без сообщения, в `onError` уходит само исключение. Строки `'ok'` и `'wrongCode'` тоже принимаются.
 */
export type PersonalizationAuthResult =
  | { readonly type: 'ok' }
  | { readonly type: 'wrongCode' }
  | { readonly type: 'error'; readonly message?: string }

/** Готовые ответы: `PersonalizationAuthResult.ok`, `.wrongCode`, `.error('Too many attempts')`. */
export const PersonalizationAuthResult: {
  readonly ok: PersonalizationAuthResult
  readonly wrongCode: PersonalizationAuthResult
  error(message?: string | null): PersonalizationAuthResult
}

/** Анкета регистрации, как её заполнил покупатель, без пробелов по краям. */
export interface PersonalizationRegistrationForm {
  name: string
  phone: string
  /** Не введён — `null`. */
  email: string | null
  /** «I want to receive news and offers». */
  newsletter: boolean
}

/**
 * Источник кодов подтверждения — хост: его бэкенд или OTP программы лояльности на доверенной стороне
 * (`otp/send`, `otp/check` требуют секрет магазина, кит его не держит и сервер PersonaClick сам не зовёт).
 * Общий у экранов входа и регистрации. Ответ, пришедший после ухода с шага или с экрана, экран не читает.
 */
export interface PersonalizationAuthSource {
  /** Отправить SMS с кодом на `phone` — номер, как его ввёл покупатель (без пробелов по краям). */
  sendCode(phone: string, purpose: PersonalizationAuthPurpose): Promise<PersonalizationAuthResult | 'ok' | 'wrongCode'>
  /**
   * Проверить `code` для `phone`. У регистрации `form` — анкета (её же экран отдаёт в `onRegistered` после
   * успеха), у входа — `null`.
   */
  checkCode(
    phone: string,
    code: string,
    purpose: PersonalizationAuthPurpose,
    form: PersonalizationRegistrationForm | null,
  ): Promise<PersonalizationAuthResult | 'ok' | 'wrongCode'>
}

/** Тексты шага кода, общие у входа и регистрации; пустая строка — текст по умолчанию. */
export interface PersonalizationAuthCodeTexts {
  /** `%s` — телефон (`formatPhone`), по умолчанию "We sent an SMS with a confirmation code to %s". */
  codeSentFormat?: string
  /** По умолчанию "Confirm". */
  confirmText?: string
  /** Ссылка повтора после отсчёта, по умолчанию "Send the code again". */
  resendText?: string
  /** `%s` — секунды до повтора, по умолчанию "Resend code in %s s". */
  resendInFormat?: string
  /** Ошибка поля кода, по умолчанию "Wrong code". */
  wrongCodeText?: string
  /** Ошибка источника без своего сообщения, по умолчанию "Something went wrong. Try again." */
  errorText?: string
  /** Поле кода для скринридера, по умолчанию "Confirmation code". */
  codeLabel?: string
  /** Стрелка «назад» для скринридера, по умолчанию "Back". */
  backLabel?: string
}

/** Тексты входа; пустая строка — текст по умолчанию. */
export interface PersonalizationLoginTexts extends PersonalizationAuthCodeTexts {
  /** По умолчанию "Log in". */
  title?: string
  /** По умолчанию "Phone". */
  phoneLabel?: string
  /** По умолчанию нет. */
  phonePlaceholder?: string
  /** По умолчанию "Get code". */
  getCodeText?: string
  /** По умолчанию "Create an account"; рисуется с `onRegister`. */
  registerText?: string
  /** Пустой телефон без `validatePhone`, по умолчанию "Enter your phone number". */
  emptyPhoneText?: string
}

/**
 * ref экранов входа и регистрации. Системная кнопка «назад» Android экран берёт сам (`BackHandler`, пока
 * `active`); свайп назад iOS и любое своё «назад» хоста — у его навигатора: хост сначала зовёт `goBack()`.
 */
export interface PersonalizationAuthScreenHandle {
  /**
   * Шаг назад внутри экрана: с кода — к телефону (анкете), на успехе регистрации — «Continue»
   * (`onRegistered`). `true` — экран сделал шаг сам, `false` — шага нет (первый шаг, успех без
   * `onRegistered`): уходить с экрана хосту. Экран закончен (вход после `ok`, регистрация после
   * «Continue») — `true` и ничего: хост уже уводит с экрана, второго ухода нет.
   */
  goBack(): boolean
  /**
   * Код, который хост получил сам (SMS Retriever, User Consent и т. п.): на шаге кода — то же, что ввод
   * покупателя: цифры встают в ячейки вместо набранного, целый код сразу уходит на проверку. Пока идёт
   * проверка, после `ok` и на других шагах — ничего; тот же код ещё раз не проверяется. Колбэки поля кода
   * экран держит сам: подставлять код — только так.
   */
  fillCode(code: string): void
}

/** Общие свойства экранов входа и регистрации. */
export interface PersonalizationAuthScreenProps {
  /** Явный инстанс; иначе резолв по shopId через фасад. Нужен только для кода экрана попапов: без кода не ищется. */
  sdk?: unknown
  /** Магазин при нескольких зарегистрированных; без него — единственный. */
  shopId?: string
  /**
   * На экране ли он. Показ — монтирование и каждый переход в `true` (код экрана заново); системная кнопка
   * «назад» Android ходит по шагам, только пока он `true` (`goBack()` из ref — всегда). Фокус в поле кода
   * (и клавиатура) — тоже только на показанном экране: ответ, пришедший, пока экран накрыт другим, меняет
   * шаг, а фокус — при следующем показе; отсчёт повтора тикает только на показанном экране и считается от
   * часов. По умолчанию `true`.
   */
  active?: boolean
  /** Источник кодов хоста. Без него поля видны, кнопка неактивна, в лог — одно предупреждение. */
  source?: PersonalizationAuthSource | null
  /** Стрелка «назад» на первом шаге; без него стрелки нет. На шаге кода стрелка — к первому шагу. */
  onBack?: () => void
  /** Ошибка источника: исключение (отклонённый промис) или ответ `{ type: 'error', message? }`. */
  onError?: (error: unknown) => void
  /** Проверка телефона: текст ошибки или `null`. Без неё — пусто / не пусто. */
  validatePhone?: (phone: string) => string | null | undefined
  /** Телефон в тексте шага кода; по умолчанию как введён. */
  formatPhone?: (phone: string) => string
  /**
   * Цифр в коде: столько ячеек у поля кода; «Confirm» активна и код уходит в `checkCode`, когда набраны
   * все, `fillCode` берёт столько же. По умолчанию 6; не число или меньше 1 — 6, дробное — вниз.
   */
  codeLength?: number
  /** Подпись хоста мелким текстом (SM, Text/Hint) по центру под шагом. */
  noteText?: string | null
  renderIcon?: (svg: string, color: string, size: number) => ReactNode
  style?: object
}

/**
 * Вход по телефону и SMS-коду: шаг «телефон» (заголовок «Log in», поле «Phone», «Get code», «Create an
 * account» с `onRegister`), `sendCode(phone, 'login')`, шаг «код» (в 16 под заголовком: `check-rosette` 80
 * Semantic/Success, текст с телефоном, поле кода, «Confirm», строка повтора 28 — отсчёт с 30 с Text/Hint, потом
 * ссылка «Send the code again» Brand/Primary; шаг 16), после `ok` — `onSignedIn(phone)`. Пароля нет.
 * «Назад» на шаге кода (стрелка, системная кнопка Android, `goBack()` из ref) — к телефону. Свайп назад iOS
 * — жест навигатора хоста: хост зовёт `goBack()` (см. PersonalizationAuthScreenHandle). Кит ничего о входе
 * не хранит. Так же у регистрации:
 * Клавиатура: на Android, где окно рисуется от края до края и не сжимается, экран, пока она открыта,
 * оставляет под собой место на свою часть под ней (хост, который сам поднимает экран, например
 * `KeyboardAvoidingView`, лишнего места не получает); клавиатура, сменившая высоту не закрываясь (Next из
 * текстовой в телефонную), до своего закрытия может немного закрывать низ или оставлять зазор — React Native
 * на Android 11+ о новой высоте не сообщает.
 */
export interface PersonalizationLoginScreenProps extends PersonalizationAuthScreenProps, PersonalizationLoginTexts {
  /**
   * Код экрана для попапов v3: на каждый показ — `PersonalizationPopups.of(sdk).screenOpened(screenName)`.
   * По умолчанию `login`; `null` — не сообщать. Без инстанса SDK экран работает и ничего не сообщает.
   */
  screenName?: string | null
  /**
   * Код верный: телефон, как его ввёл покупатель. Один раз на экран: после `ok` шаг кода заперт (поле,
   * «Confirm» и повтор выключены) и остановлен (отсчёт стоит, у поля нет фокуса и клавиатуры), «назад»
   * ничего не делает — хост уводит с экрана; войти снова — новый экран.
   */
  onSignedIn?: (phone: string) => void
  /** «Create an account»; без него ссылки нет. Пока идёт `sendCode`, ссылка неактивна. */
  onRegister?: () => void
}
export const PersonalizationLoginScreen: ForwardRefExoticComponent<PersonalizationLoginScreenProps & RefAttributes<PersonalizationAuthScreenHandle>>

/** Тексты регистрации; пустая строка — текст по умолчанию. */
export interface PersonalizationRegistrationTexts extends PersonalizationAuthCodeTexts {
  /** По умолчанию "Sign up". */
  title?: string
  /** По умолчанию "Name". */
  nameLabel?: string
  /** По умолчанию "Phone". */
  phoneLabel?: string
  /** По умолчанию "E-mail". */
  emailLabel?: string
  namePlaceholder?: string
  phonePlaceholder?: string
  emailPlaceholder?: string
  /** Обязательное согласие, по умолчанию "I agree to the processing of personal data". */
  consentText?: string
  /** Рассылки, по умолчанию "I want to receive news and offers". */
  newsletterText?: string
  /** По умолчанию "Sign up". */
  signUpText?: string
  /** По умолчанию "Enter your name". */
  emptyNameText?: string
  /** Пустой телефон без `validatePhone`, по умолчанию "Enter your phone number". */
  emptyPhoneText?: string
  /** По умолчанию "Enter a valid e-mail". */
  invalidEmailText?: string
  /** По умолчанию "You are registered". */
  successText?: string
  /** По умолчанию "Continue"; рисуется с `onRegistered`. */
  continueText?: string
}

/**
 * Регистрация: анкета (Name, Phone, E-mail — необязательный; согласие — обязательное, без него «Sign up»
 * неактивна; рассылки), ошибки под полями (как «Form error»), `sendCode(phone, 'registration')`, шаг кода
 * (общий со входом; `checkCode` получает анкету 4-м параметром), успех (`check-rosette` 80 Semantic/Success,
 * «You are registered», «Continue» → `onRegistered(form)`; в макете успеха только иконка, текст и кнопка —
 * чтобы с успеха можно было уйти). «Назад» на шаге кода — к анкете; системная кнопка Android и `goBack()` на
 * успехе — «Continue». Свайп назад iOS — у навигатора хоста: хост зовёт `goBack()`.
 */
export interface PersonalizationRegistrationScreenProps extends PersonalizationAuthScreenProps, PersonalizationRegistrationTexts {
  /**
   * Код экрана для попапов v3: на каждый показ — `PersonalizationPopups.of(sdk).screenOpened(screenName)`.
   * По умолчанию `registration`; `null` — не сообщать.
   */
  screenName?: string | null
  /**
   * «Continue» на успехе: анкета; без него кнопки нет. Один раз на экран: второе нажатие, системная кнопка
   * «назад» и `goBack()` после него ничего не делают.
   */
  onRegistered?: (form: PersonalizationRegistrationForm) => void
}
export const PersonalizationRegistrationScreen: ForwardRefExoticComponent<
  PersonalizationRegistrationScreenProps & RefAttributes<PersonalizationAuthScreenHandle>
>

// --- Персональные данные -----------------------------------------------------------------------

/**
 * Персональные данные покупателя: все четыре поля строками, без пробелов по краям; пустое — `''`. Их же
 * хост даёт экрану начальными (`profile`), экран отдаёт в `save` и `onSaved`.
 */
export interface PersonalizationProfileForm {
  firstName: string
  lastName: string
  phone: string
  email: string
}

/**
 * Ответ сохранения хоста: `ok` — сохранено; `error` — не сохранено: экран показывает `message` (без него
 * — свой `saveErrorText`) тостом сверху и отдаёт ответ в `onError`. Отклонённый промис и исключение —
 * `error` без сообщения, в `onError` уходит само исключение. Строка `'ok'` тоже принимается.
 */
export type PersonalizationProfileSaveResult = { readonly type: 'ok' } | { readonly type: 'error'; readonly message?: string }

/** Готовые ответы: `PersonalizationProfileSaveResult.ok`, `.error('The phone is taken')`. */
export const PersonalizationProfileSaveResult: {
  readonly ok: PersonalizationProfileSaveResult
  error(message?: string | null): PersonalizationProfileSaveResult
}

/** Тексты экрана персональных данных; пустая строка — текст по умолчанию. */
export interface PersonalizationProfileEditTexts {
  /** По умолчанию "Personal info". */
  title?: string
  /** По умолчанию "First name". */
  firstNameLabel?: string
  /** По умолчанию "Last name". */
  lastNameLabel?: string
  /** По умолчанию "Phone". */
  phoneLabel?: string
  /** По умолчанию "E-mail". */
  emailLabel?: string
  firstNamePlaceholder?: string
  lastNamePlaceholder?: string
  phonePlaceholder?: string
  emailPlaceholder?: string
  /** По умолчанию "Confirm e-mail"; рисуется с `onConfirmEmail`. */
  confirmEmailText?: string
  /** По умолчанию "Save". */
  saveText?: string
  /** Тост после `ok`, по умолчанию "Changes saved". */
  savedText?: string
  /** Тост после `error` без сообщения, по умолчанию "Could not save the changes. Try again." */
  saveErrorText?: string
  /** Пустое имя, по умолчанию "Enter your name" (как у регистрации). */
  emptyFirstNameText?: string
  /** По умолчанию "Enter a valid e-mail". */
  invalidEmailText?: string
  /** Галочка «подтверждено» для скринридера, по умолчанию "Verified". */
  verifiedLabel?: string
  /** Стрелка «назад» для скринридера, по умолчанию "Back". */
  backLabel?: string
}

/**
 * Персональные данные (Figma PersonalAccount / Profile edit): заголовок «Personal info» со стрелкой назад,
 * аватар LG 80 по центру (инициалы из имени и фамилии — правило карточки профиля), поля MD с подписью через
 * 16 — «First name» (обязательное), «Last name», «Phone» (пустой допустим), «E-mail» (необязательный,
 * `x@y.z`), «Confirm e-mail» (Secondary MD) — и закреплённая снизу панель 80 с «Save» (Primary LG 48).
 * Пароля нет: вход в ките — по SMS-коду. Галочка `check-rosette-fill` Semantic/Success в конце телефона и
 * e-mail — признак хоста, пока значение не изменено.
 *
 * Ничего не загружает и не хранит: имени и телефона без секрета API не отдаёт — данные и сохранение
 * хоста. «Save» активна, только если что-то изменено; нажатие — проверка (ошибки под полями, правка поля
 * снимает свою, фокус — в первое поле с ошибкой), потом `save(form)`: кнопка с загрузчиком, поля выключены
 * и правок не берут, второго вызова нет. `ok` — тост
 * «Changes saved», сохранённое — новые исходные, `onSaved(form)`; `error` — тост, поля как ввёл покупатель.
 * Ответ после ухода с экрана не читается; новые данные хоста, пришедшие до ответа, остаются на экране.
 * Безопасную зону экран не держит.
 * Клавиатура: на Android, где окно рисуется от края до края и не сжимается, экран, пока она открыта,
 * оставляет под собой место на свою часть под ней (хост, который сам поднимает экран, например
 * `KeyboardAvoidingView`, лишнего места не получает); клавиатура, сменившая высоту не закрываясь (Next из
 * текстовой в телефонную), до своего закрытия может немного закрывать низ или оставлять зазор — React Native
 * на Android 11+ о новой высоте не сообщает.
 */
export interface PersonalizationProfileEditScreenProps extends PersonalizationProfileEditTexts {
  /** Явный инстанс; иначе резолв по shopId через фасад. Нужен только для кода экрана попапов: без кода не ищется. */
  sdk?: unknown
  /** Магазин при нескольких зарегистрированных; без него — единственный. */
  shopId?: string
  /**
   * Код экрана для попапов v3: на каждый показ — `PersonalizationPopups.of(sdk).screenOpened(screenName)`.
   * По умолчанию `profile`; `null` — не сообщать.
   */
  screenName?: string | null
  /** На экране ли он. Показ — монтирование и каждый переход в `true` (код экрана заново). По умолчанию `true`. */
  active?: boolean
  /**
   * Начальные значения полей. Новые данные хоста — другие значения полей, а не просто новый объект и не
   * другой вывод `formatPhone`, — заменяют поля и сбрасывают правки покупателя. Сменившиеся `phoneVerified`
   * или `emailVerified` — не новые данные: меняется только галочка, правки остаются. Тот же телефон,
   * набранный в другом виде и равный записи хоста после его нормализации, — новых данных нет: в поле он
   * остаётся как набран (без галочки), пока экран не откроют снова.
   */
  profile?: Partial<PersonalizationProfileForm> | null
  /**
   * Телефон `profile` подтверждён: галочка в поле, пока он не изменён. По умолчанию `false`. Смена признака
   * правок не сбрасывает; сменённый во время сохранения остаётся после `ok`.
   */
  phoneVerified?: boolean
  /**
   * E-mail `profile` подтверждён: галочка в поле, пока он не изменён; «Confirm e-mail» нет. По умолчанию
   * `false`. Смена признака правок не сбрасывает; сменённый во время сохранения остаётся после `ok`.
   */
  emailVerified?: boolean
  /** Картинка аватара, как у карточки профиля; пока её нет (или не загрузилась) — инициалы. */
  avatar?: { source?: object; view?: 'neutral' | 'info' | 'success' | 'warning' | 'danger' } | null
  /**
   * Сохранение хоста: анкета без пробелов по краям; телефон, который покупатель не менял, — ровно как в
   * `profile`, не через `formatPhone`. Без него «Save» неактивна, в лог — одно предупреждение.
   * Ответ после ухода с экрана (размонтирован) не читается. Хост может записать сохранённое и дать его
   * новым `profile` до ответа: тост и `onSaved` — по ответу, на экране — его данные.
   */
  save?: ((form: PersonalizationProfileForm) => Promise<PersonalizationProfileSaveResult | 'ok'>) | null
  /** Сохранено (`ok`): анкета, которая ушла в `save`. Колбэки — те, что у экрана к моменту ответа. */
  onSaved?: (form: PersonalizationProfileForm) => void
  /**
   * «Confirm e-mail»: e-mail без пробелов по краям. Кнопка — только с ним, у верного непустого e-mail,
   * который не подтверждён или изменён. API подтверждения e-mail у PersonaClick нет — это действие хоста.
   */
  onConfirmEmail?: ((email: string) => void) | null
  /** «Назад» в заголовке; без него стрелки нет. Несохранённое экран не спрашивает. */
  onBack?: () => void
  /** Сохранение не удалось: исключение (отклонённый промис) или ответ `{ type: 'error', message? }`. */
  onError?: (error: unknown) => void
  /**
   * Проверка непустого телефона: текст ошибки или `null` — тот телефон, что уйдёт в `save` (нетронутый — как
   * в `profile`). Без неё — любой; пустой телефон допустим всегда. Ошибки — фокус в первое поле с ошибкой.
   */
  validatePhone?: (phone: string) => string | null | undefined
  /**
   * Телефон `profile` в поле; по умолчанию как дан. Набранный покупателем — как набран. Стал показывать
   * иначе — меняется только нетронутый телефон, правки остаются.
   */
  formatPhone?: (phone: string) => string
  renderIcon?: (svg: string, color: string, size: number) => ReactNode
  style?: object
}
export const PersonalizationProfileEditScreen: ComponentType<PersonalizationProfileEditScreenProps>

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
  /**
   * Не ждать флага `popups_v3` из `/init`. По умолчанию `false`. С нативным модулем SDK флаг в JS пока не
   * приходит: попапы включаются только с `ignoreInitFlag = true`.
   */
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
  /** Сырое поле API. Только 'cover' обрезает фон и постер по центру, иначе используется 'contain'. */
  background_fit?: unknown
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
