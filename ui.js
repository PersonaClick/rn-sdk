// UI-кит дизайн-системы: токены, тема, компоненты и виджеты с данными SDK. Отдельная точка входа,
// как у './stories': корень пакета UI не тянет, и приложение без своего UI кит не собирает.
//
//   import { PersonalizationButton } from '@personaClick/react-native-sdk/ui'
//
// API v3 — тоже здесь: сторис на API v3 (`apiV3Domain`, `handleLink`, «Поделиться», опросы) и попапы v3
// (`PersonalizationPopups`). Прежний вход `internal/v3` остался совместимым алиасом тех же экспортов.

// Токены. Чистые данные, без нативных зависимостей.
export { PERSONALIZATION_TYPOGRAPHY, PERSONALIZATION_FONT_WEIGHT } from './constants/typography.constants';
export { PERSONALIZATION_SPACING } from './constants/spacing.constants';
export { PERSONALIZATION_RADIUS } from './constants/radius.constants';
export { PERSONALIZATION_ELEVATION } from './constants/elevation.constants';
export { PERSONALIZATION_ICONS, PERSONALIZATION_ICON_NAMES } from './constants/icons.constants';
export { PERSONALIZATION_COLORS } from './constants/colors.constants';
export { PERSONALIZATION_OPACITY } from './constants/opacity.constants';

// Тема. Оборачивает дерево, чтобы перекрасить цвета, радиусы и шрифт;
// без неё компоненты берут значения из макета. Схему поддерева (светлая / тёмная вместо
// системной) навязывает PersonalizationColorSchemeProvider.
export {
  PersonalizationThemeProvider,
  PersonalizationColorSchemeProvider,
  usePersonalizationTheme,
} from './theme/personalization-theme'

// Компоненты. Чистые примитивы React Native, без нативных зависимостей. Исключение — сторис:
// просмотр берёт react-native-video, react-native-volume-manager (громкость включает звук) и
// react-native-safe-area-context (отступ навигационной панели Android), а плашка цены — буфер
// обмена (@react-native-clipboard/clipboard, без него — устаревший Clipboard ядра); всё это —
// необязательные peer-зависимости, только если они установлены. Иконки сторис встроены (PNG).
export {
  Badge as PersonalizationBadge,
  Tag as PersonalizationTag,
  Checkbox as PersonalizationCheckbox,
  CheckboxWithLabel as PersonalizationCheckboxWithLabel,
  Loader as PersonalizationLoader,
  EmptyState as PersonalizationEmptyState,
  Button as PersonalizationButton,
  ButtonGroup as PersonalizationButtonGroup,
  InputField as PersonalizationInputField,
  Title as PersonalizationTitle,
  Link as PersonalizationLink,
  Accordion as PersonalizationAccordion,
  ListLabel as PersonalizationListLabel,
  Dots as PersonalizationDots,
  Count as PersonalizationCount,
  Rating as PersonalizationRating,
  SearchResultsTitle as PersonalizationSearchResultsTitle,
  ProductImage as PersonalizationProductImage,
  PinnedBadge as PersonalizationPinnedBadge,
  FavoritesBadge as PersonalizationFavoritesBadge,
  ProductCard as PersonalizationProductCard,
  ProductsList as PersonalizationProductsList,
  ProductsBlock as PersonalizationProductsBlock,
  SuggestionRow as PersonalizationSuggestionRow,
  InstantSearch as PersonalizationInstantSearch,
  Filters as PersonalizationFilters,
  InAppPopup as PersonalizationInAppPopup,
  Catalog as PersonalizationCatalog,
  Toast as PersonalizationToast,
  ToastPresenter as PersonalizationToastPresenter,
  Barcode as PersonalizationBarcode,
  LoyaltyCard as PersonalizationLoyaltyCard,
  Toggle as PersonalizationToggle,
  Radio as PersonalizationRadio,
  RadioWithLabel as PersonalizationRadioWithLabel,
  RadioGroup as PersonalizationRadioGroup,
  FieldLabel as PersonalizationFieldLabel,
  FieldMessage as PersonalizationFieldMessage,
  HeartBadge as PersonalizationHeartBadge,
  RatingFull as PersonalizationRatingFull,
  ReviewStars as PersonalizationReviewStars,
  Status as PersonalizationStatus,
  Avatar as PersonalizationAvatar,
  Dropdown as PersonalizationDropdown,
  Drawer as PersonalizationDrawer,
  Header as PersonalizationHeader,
  ProgressBar as PersonalizationProgressBar,
  State as PersonalizationState,
  MenuItem as PersonalizationMenuItem,
  PageTitle as PersonalizationPageTitle,
  SectionTitle as PersonalizationSectionTitle,
  MessageDate as PersonalizationMessageDate,
  ModalBar as PersonalizationModalBar,
  AlertBar as PersonalizationAlertBar,
  CartItem as PersonalizationCartItem,
  OrderProduct as PersonalizationOrderProduct,
  OrderCard as PersonalizationOrderCard,
  ProfileCard as PersonalizationProfileCard,
  MessageGroup as PersonalizationMessageGroup,
  Message as PersonalizationMessage,
  CategoryCard as PersonalizationCategoryCard,
  CartBar as PersonalizationCartBar,
  ProductGallery as PersonalizationProductGallery,
  ReviewedProduct as PersonalizationReviewedProduct,
  ReviewPhotos as PersonalizationReviewPhotos,
  ReviewPhotoViewer as PersonalizationReviewPhotoViewer,
  UserReview as PersonalizationUserReview,
  ProductReview as PersonalizationProductReview,
  RatingSummary as PersonalizationRatingSummary,
  RatingBars as PersonalizationRatingBars,
  StoryCover as PersonalizationStoryCover,
  StoryPreview as PersonalizationStoryPreview,
  StoriesBar as PersonalizationStoriesBar,
  StoryProgress as PersonalizationStoryProgress,
  StoryNavigation as PersonalizationStoryNavigation,
  StoryPrice as PersonalizationStoryPrice,
  StoryTimer as PersonalizationStoryTimer,
  StoryTextBlock as PersonalizationStoryTextBlock,
  StoryUsedProducts as PersonalizationStoryUsedProducts,
  StoryViewer as PersonalizationStoryViewer,
} from './components/design-system'

// Виджеты с данными SDK. Резолвят инстанс через фасад (awaitInstance по shopId), ходят в
// поиск, категории, рекомендации и сторис и держат своё состояние; история запросов — в AsyncStorage
// (peer-зависимость SDK). Видео в сторис — react-native-video, если он стоит (опциональный peer, как у прежних сторис).
// PersonalizationStories.show() рисуется слоем <SdkPopupOverlay> — хоста in-app попапов.
// Лента API v3 включается явно: `apiV3Domain` виджета или глобальный `PersonalizationStories.apiV3Domain`;
// без него — старое API. Ссылки «Поделиться» — `PersonalizationStories.handleLink(url)`.
export {
  InstantSearchField as PersonalizationInstantSearchField,
  RecommenderBlock as PersonalizationRecommenderBlock,
  SearchResultsScreen as PersonalizationSearchResultsScreen,
  CategoryScreen as PersonalizationCategoryScreen,
  Stories as PersonalizationStories,
} from './components/widgets'

// Попапы v3 — документ design нового конструктора попапов, движок и рендер на JS. Спят, пока хост
// не включил их у инстанса: PersonalizationPopups.of(sdk).enabled = true. Показ — слоем
// <SdkPopupOverlay> (тот же хост, что у in-app попапов).
export { PersonalizationPopups } from './lib/popupsV3'
// Группа встроенных баннеров (DEV-4957): <PersonalizationBannerGroup code="home_top" /> на экране —
// баннеры попапов v3 с макетом inline этой группы; пустая группа места не занимает.
export { default as PersonalizationBannerGroup } from './components/PopupsV3/PopupV3BannerGroup'

// Игры (DEV-4968): `Games.open(code)` — HTML5-игра проекта во весь экран в WebView
// (react-native-webview — необязательная peer-зависимость; без неё игра не открывается). Показ —
// слоем <SdkPopupOverlay>; кнопка «Игра» сторис v3 и попапов v3 открывает её сама.
export { Games } from './lib/games'
