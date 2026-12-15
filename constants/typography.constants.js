/**
 * Типографика дизайн-системы.
 *
 * Figma Mobile SDK UI Kit (SSwS49L1fG1psWA7xbakV6), страница Typography.
 * Сгенерировано скриптом; правки вносить в источник, не здесь.
 *
 * Inter в SDK не поставляется — fontFamily не задаётся, наследуется системный.
 * lineHeight и letterSpacing указаны в тех же единицах, что и fontSize.
 */

export const PERSONALIZATION_TYPOGRAPHY = {
  // XS
  xsDefault: { fontSize: 12, lineHeight: 16, fontWeight: '400', letterSpacing: 0.05 },
  xsEmphasized: { fontSize: 12, lineHeight: 16, fontWeight: '600', letterSpacing: 0.05 },

  // SM
  smDefault: { fontSize: 14, lineHeight: 20, fontWeight: '400', letterSpacing: 0.05 },
  smEmphasized: { fontSize: 14, lineHeight: 20, fontWeight: '600', letterSpacing: 0.05 },

  // Base
  baseDefault: { fontSize: 16, lineHeight: 24, fontWeight: '400' },
  baseEmphasized: { fontSize: 16, lineHeight: 24, fontWeight: '600' },

  // LG
  lgDefault: { fontSize: 18, lineHeight: 28, fontWeight: '400' },
  lgEmphasized: { fontSize: 18, lineHeight: 28, fontWeight: '600' },

  // XL
  xlDefault: { fontSize: 20, lineHeight: 32, fontWeight: '400' },
  xlEmphasized: { fontSize: 20, lineHeight: 32, fontWeight: '600' },

  // 2XL
  xl2Default: { fontSize: 24, lineHeight: 36, fontWeight: '400' },
  xl2Emphasized: { fontSize: 24, lineHeight: 36, fontWeight: '600' },

  // 3XL
  xl3Default: { fontSize: 30, lineHeight: 40, fontWeight: '400', letterSpacing: -0.5 },
  xl3Emphasized: { fontSize: 30, lineHeight: 40, fontWeight: '600', letterSpacing: -0.5 },

  // 4XL
  xl4Default: { fontSize: 36, lineHeight: 48, fontWeight: '400', letterSpacing: -0.5 },
  xl4Emphasized: { fontSize: 36, lineHeight: 48, fontWeight: '600', letterSpacing: -0.5 },

  // 5XL
  xl5Default: { fontSize: 48, lineHeight: 56, fontWeight: '400', letterSpacing: -0.5 },
  xl5Emphasized: { fontSize: 48, lineHeight: 56, fontWeight: '600', letterSpacing: -0.5 },

  // 6XL
  xl6Default: { fontSize: 60, lineHeight: 64, fontWeight: '400', letterSpacing: -0.5 },
  xl6Emphasized: { fontSize: 60, lineHeight: 64, fontWeight: '600', letterSpacing: -0.5 },

}

export const PERSONALIZATION_FONT_WEIGHT = {
  regular: '400',
  // Medium: ступеней с ним в шкале нет, он стоит у подписи поля (Label) и у тоста.
  medium: '500',
  semibold: '600',
}
