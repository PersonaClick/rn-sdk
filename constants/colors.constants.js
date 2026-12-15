/**
 * Цвета дизайн-системы.
 *
 * Figma Mobile SDK UI Kit (SSwS49L1fG1psWA7xbakV6), коллекция переменных Color,
 * режимы Light и Dark. Сверено 2026-11-24.
 *
 * Два набора под схемы. Выбирать по useColorScheme() из react-native:
 *   const colors = PERSONALIZATION_COLORS[useColorScheme() ?? 'light']
 */

const light = {
  // brand
  brandPrimary: '#007DF2',
  brandPrimaryHeavy: '#004BC0',
  // Brand/Primary и Brand/Secondary с прозрачностью 65%.
  brandPrimarySubtle: 'rgba(0, 125, 242, 0.65)',
  brandSecondary: '#737373',
  brandSecondaryHeavy: '#262626',
  brandSecondarySubtle: 'rgba(115, 115, 115, 0.65)',
  // Одинаковые в обеих схемах.
  brandWhite: '#FFFFFF',
  brandBlack: '#000000',
  brandBackground: '#F2F2F2',
  // neutral: полупрозрачная ступень, одинаково заметна на любом фоне — заглушки картинок
  neutral50: 'rgba(0, 0, 0, 0.05)',
  // Neutral 100: подложка таймера сторис — чёрный 10 % в светлой, белый 10 % в тёмной.
  neutral100: 'rgba(0, 0, 0, 0.1)',
  // Остальные ступени: в светлой — чёрный, в тёмной — белый, номер ступени / 10 — процент.
  neutral200: 'rgba(0, 0, 0, 0.2)',
  neutral300: 'rgba(0, 0, 0, 0.3)',
  neutral400: 'rgba(0, 0, 0, 0.4)',
  neutral500: 'rgba(0, 0, 0, 0.5)',
  neutral600: 'rgba(0, 0, 0, 0.6)',
  neutral700: 'rgba(0, 0, 0, 0.7)',
  neutral800: 'rgba(0, 0, 0, 0.8)',
  neutral900: 'rgba(0, 0, 0, 0.9)',
  // Те же ступени без прозрачности.
  neutral50Solid: '#F2F2F2',
  neutral100Solid: '#E5E5E5',
  neutral200Solid: '#CCCCCC',
  neutral300Solid: '#B2B2B2',
  neutral400Solid: '#8C8C8C',
  neutral500Solid: '#737373',
  neutral600Solid: '#4D4D4D',
  neutral700Solid: '#333333',
  neutral800Solid: '#262626',
  neutral900Solid: '#0D0D0D',
  // semantic: основной цвет одинаков в обеих схемах, Heavy и Subtle меняются местами
  semanticWarning: '#F37A17',
  semanticWarningHeavy: '#AF4A09',
  semanticWarningSubtle: '#FFAE5C',
  semanticDanger: '#E51919',
  semanticDangerHeavy: '#9A0000',
  semanticDangerSubtle: '#FF8C8C',
  semanticSuccess: '#16AE13',
  semanticSuccessHeavy: '#0A770A',
  semanticSuccessSubtle: '#71FF6A',
  // Info: фон текст-блока сторис в пресетах кита, одинаковый в обеих схемах.
  semanticInfo: '#0087E8',
  semanticInfoHeavy: '#0068B2',
  semanticInfoSubtle: '#32B9FF',
  semanticNeutral: '#737373',
  semanticNeutralHeavy: '#262626',
  // Neutral Subtle: кольцо просмотренной сторис, выключенный Toggle, пустые звёзды, аватар.
  neutralSubtle: '#CCCCCC',
  // background
  backgroundGeneric: '#F2F2F2',
  backgroundCard: '#FFFFFF',
  // Поверхности поверх карточки. В светлой все три белые, различаются только
  // в тёмной: Card #1A1A1A, Float #262626, Modal #333333.
  backgroundFloat: '#FFFFFF',
  backgroundModal: '#FFFFFF',
  backgroundInput: '#FFFFFF',
  backgroundTransparent: 'rgba(255, 255, 255, 0)',
  backgroundInputDisabled: 'rgba(0, 0, 0, 0.05)',
  backgroundSurvey: 'rgba(255, 255, 255, 0.5)',
  // button
  buttonPrimary: '#007DF2',
  buttonPrimaryFocus: '#004BC0',
  buttonSecondary: 'rgba(0, 0, 0, 0.05)',
  // Secondary поверх тёмного (картинки-фона): белая 5%, как в тёмном режиме файла.
  buttonSecondaryOnDark: 'rgba(255, 255, 255, 0.05)',
  buttonSecondaryFocus: 'rgba(0, 0, 0, 0.1)',
  // Brand/Primary с прозрачностью 65%.
  buttonPrimaryDisabled: 'rgba(0, 125, 242, 0.65)',
  buttonSecondaryDisabled: 'rgba(0, 0, 0, 0.05)',
  buttonGhost: 'rgba(255, 255, 255, 0)',
  // line
  lineBrand: '#007DF2',
  lineGeneric: 'rgba(0, 0, 0, 0.2)',
  lineGenericSubtle: 'rgba(0, 0, 0, 0.05)',
  lineInput: 'rgba(0, 0, 0, 0.2)',
  lineInputFocus: '#007DF2',
  // text
  textPrimary: '#000000',
  textSecondary: 'rgba(0, 0, 0, 0.7)',
  textHint: 'rgba(0, 0, 0, 0.4)',
  textDarkPrimary: '#000000',
  textDarkSecondary: 'rgba(0, 0, 0, 0.7)',
  textDarkHint: 'rgba(0, 0, 0, 0.4)',
  textLightPrimary: '#FFFFFF',
  textLightSecondary: 'rgba(255, 255, 255, 0.8)',
  textLightHint: 'rgba(255, 255, 255, 0.5)',
  textInvertedPrimary: '#FFFFFF',
  textInvertedSecondary: 'rgba(255, 255, 255, 0.8)',
  textInvertedHint: 'rgba(255, 255, 255, 0.5)',
  textBrand: '#007DF2',
  textLink: '#007DF2',
  textLinkVisited: '#4D00F2',
  // shadow: цвет тени вместе с прозрачностью
  shadowHeavy: 'rgba(0, 0, 0, 0.08)',
}

const dark = {
  // brand
  brandPrimary: '#007DF2',
  brandPrimaryHeavy: '#32AFFF',
  // Brand/Primary и Brand/Secondary с прозрачностью 65%.
  brandPrimarySubtle: 'rgba(0, 125, 242, 0.65)',
  brandSecondary: '#737373',
  brandSecondaryHeavy: '#CCCCCC',
  brandSecondarySubtle: 'rgba(115, 115, 115, 0.65)',
  // Одинаковые в обеих схемах.
  brandWhite: '#FFFFFF',
  brandBlack: '#000000',
  brandBackground: '#0D0D0D',
  // neutral: полупрозрачная ступень, одинаково заметна на любом фоне — заглушки картинок
  neutral50: 'rgba(255, 255, 255, 0.05)',
  neutral100: 'rgba(255, 255, 255, 0.1)',
  neutral200: 'rgba(255, 255, 255, 0.2)',
  neutral300: 'rgba(255, 255, 255, 0.3)',
  neutral400: 'rgba(255, 255, 255, 0.4)',
  neutral500: 'rgba(255, 255, 255, 0.5)',
  neutral600: 'rgba(255, 255, 255, 0.6)',
  neutral700: 'rgba(255, 255, 255, 0.7)',
  neutral800: 'rgba(255, 255, 255, 0.8)',
  neutral900: 'rgba(255, 255, 255, 0.9)',
  neutral50Solid: '#0D0D0D',
  neutral100Solid: '#1A1A1A',
  neutral200Solid: '#262626',
  neutral300Solid: '#333333',
  neutral400Solid: '#4D4D4D',
  neutral500Solid: '#737373',
  neutral600Solid: '#8C8C8C',
  neutral700Solid: '#B2B2B2',
  neutral800Solid: '#CCCCCC',
  neutral900Solid: '#F2F2F2',
  // semantic
  semanticWarning: '#F37A17',
  semanticWarningHeavy: '#FFAE5C',
  semanticWarningSubtle: '#AF4A09',
  semanticDanger: '#E51919',
  semanticDangerHeavy: '#FF8C8C',
  semanticDangerSubtle: '#9A0000',
  semanticSuccess: '#16AE13',
  semanticSuccessHeavy: '#71FF6A',
  semanticSuccessSubtle: '#0A770A',
  semanticInfo: '#0087E8',
  semanticInfoHeavy: '#32B9FF',
  semanticInfoSubtle: '#0068B2',
  semanticNeutral: '#737373',
  semanticNeutralHeavy: '#CCCCCC',
  neutralSubtle: '#333333',
  // background
  backgroundGeneric: '#0D0D0D',
  backgroundCard: '#1A1A1A',
  backgroundFloat: '#262626',
  backgroundModal: '#333333',
  backgroundInput: '#0D0D0D',
  backgroundTransparent: 'rgba(255, 255, 255, 0)',
  backgroundInputDisabled: 'rgba(255, 255, 255, 0.05)',
  backgroundSurvey: 'rgba(0, 0, 0, 0.5)',
  // button
  buttonPrimary: '#007DF2',
  buttonPrimaryFocus: '#32AFFF',
  buttonSecondary: 'rgba(255, 255, 255, 0.05)',
  buttonSecondaryOnDark: 'rgba(255, 255, 255, 0.05)',
  buttonSecondaryFocus: 'rgba(255, 255, 255, 0.1)',
  // Brand/Primary с прозрачностью 65%.
  buttonPrimaryDisabled: 'rgba(0, 125, 242, 0.65)',
  buttonSecondaryDisabled: 'rgba(255, 255, 255, 0.05)',
  buttonGhost: 'rgba(255, 255, 255, 0)',
  // line
  lineBrand: '#007DF2',
  lineGeneric: 'rgba(255, 255, 255, 0.2)',
  lineGenericSubtle: 'rgba(255, 255, 255, 0.05)',
  lineInput: 'rgba(255, 255, 255, 0.2)',
  lineInputFocus: '#007DF2',
  // text
  textPrimary: '#FFFFFF',
  textSecondary: 'rgba(255, 255, 255, 0.8)',
  textHint: 'rgba(255, 255, 255, 0.5)',
  textDarkPrimary: '#000000',
  textDarkSecondary: 'rgba(0, 0, 0, 0.7)',
  textDarkHint: 'rgba(0, 0, 0, 0.4)',
  textLightPrimary: '#FFFFFF',
  textLightSecondary: 'rgba(255, 255, 255, 0.8)',
  textLightHint: 'rgba(255, 255, 255, 0.5)',
  textInvertedPrimary: '#000000',
  textInvertedSecondary: 'rgba(0, 0, 0, 0.7)',
  textInvertedHint: 'rgba(0, 0, 0, 0.4)',
  textBrand: '#007DF2',
  textLink: '#007DF2',
  textLinkVisited: '#4D00F2',
  // shadow: цвет тени вместе с прозрачностью
  shadowHeavy: 'rgba(0, 0, 0, 0.5)',
}

export const PERSONALIZATION_COLORS = { light, dark }
