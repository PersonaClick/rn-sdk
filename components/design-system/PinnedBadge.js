import React from 'react'
import { View, StyleSheet } from 'react-native'
import { usePersonalizationTheme } from '../../theme/personalization-theme'
import { PERSONALIZATION_ICONS } from '../../constants/icons.constants'

/**
 * PinnedBadge — метка «Закреплена»: звезда в круге цвета Semantic/Warning, 24x24. В сторис — кампания,
 * закреплённая в ленте правилами блока (`pinned`, метка `settings.pin_symbol` в ЛК); к «Сохранить»
 * (`favorite` кампании) отношения не имеет.
 *
 * Источник: Figma Mobile SDK UI Kit, секция Badge, символ Favorites (391:17117).
 *
 * @param {{ renderIcon?: (svg: string, color: string, size: number) => React.ReactNode,
 *           style?: object }} props
 */
export default function PinnedBadge({ renderIcon, style }) {
  const { colors } = usePersonalizationTheme()
  return (
    <View style={[styles.badge, { backgroundColor: colors.semanticWarning }, style]}>
      {renderIcon ? renderIcon(PERSONALIZATION_ICONS.starFill, colors.textLightPrimary, 16) : null}
    </View>
  )
}

/** @deprecated прежнее имя — `PinnedBadge`: метка закреплённой кампании, а не «Сохранить». */
export const FavoritesBadge = PinnedBadge

const styles = StyleSheet.create({
  // Звезда 16 плюс поле 4 с каждой стороны.
  badge: { width: 24, height: 24, borderRadius: 12, padding: 4 },
})
