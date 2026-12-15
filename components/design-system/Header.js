import React from 'react'
import { View, Text, StyleSheet } from 'react-native'
import { usePersonalizationTheme } from '../../theme/personalization-theme'
import { PERSONALIZATION_ICONS } from '../../constants/icons.constants'
import Badge from './Badge'
import Button from './Button'

/**
 * Header — шапка экрана магазина: меню, название, корзина и кабинет.
 *
 * Источник: Figma Mobile SDK UI Kit, секция Header (656:11761).
 * Высота 48: кнопки 40 (Button MD ghost) и поле снизу 8; поля по бокам 16, между корзиной и
 * кабинетом 4. Название — LG Emphasized 18/28 Text/Secondary по центру всей шапки. На корзине —
 * бейдж SM primary с числом товаров, в правом верхнем углу кнопки (длинное число растёт вправо и
 * корзину не закрывает); без товаров (или с `showCartBadge={false}`) его нет.
 *
 * Безопасная зона сверху — за хостом.
 *
 * @param {{ title?: string, cartCount?: number, showMenu?: boolean, showCart?: boolean,
 *           showAccount?: boolean, showCartBadge?: boolean, onMenu?: Function, onCart?: Function,
 *           onAccount?: Function, menuLabel?: string, cartLabel?: string, accountLabel?: string,
 *           renderIcon?: (svg: string, color: string, size: number) => React.ReactNode,
 *           style?: object }} props
 */
export default function Header({
  title,
  cartCount = 0,
  showMenu = true,
  showCart = true,
  showAccount = true,
  showCartBadge = true,
  onMenu,
  onCart,
  onAccount,
  menuLabel = 'Menu',
  cartLabel = 'Cart',
  accountLabel = 'Account',
  renderIcon,
  style,
}) {
  const theme = usePersonalizationTheme()
  const { colors } = theme
  const badge = headerBadge({ cartCount, showCartBadge })
  const button = (svg, label, onPress) => (
    <Button size="md" view="ghost" iconStart={svg} renderIcon={renderIcon} onPress={onPress} accessibilityLabel={label} />
  )

  return (
    <View style={[styles.header, style]}>
      {title ? (
        <View pointerEvents="none" style={[styles.titleBox, headerTitleInset({ showMenu, showCart, showAccount })]}>
          <Text
            accessibilityRole="header"
            numberOfLines={1}
            style={[theme.typography.lgEmphasized, styles.title, { color: colors.textSecondary }]}
          >
            {title}
          </Text>
        </View>
      ) : null}
      {showMenu ? button(PERSONALIZATION_ICONS.spacingMd, menuLabel, onMenu) : null}
      <View style={styles.actions}>
        {showCart ? (
          <View>
            {button(PERSONALIZATION_ICONS.shoppingCart, badge ? `${cartLabel}, ${badge}` : cartLabel, onCart)}
            {badge ? (
              // Число уже в подписи корзины.
              <View
                pointerEvents="none"
                accessibilityElementsHidden
                importantForAccessibility="no-hide-descendants"
                style={styles.badge}
              >
                <Badge label={badge} size="sm" view="primary" />
              </View>
            ) : null}
          </View>
        ) : null}
        {showAccount ? button(PERSONALIZATION_ICONS.userHexagon, accountLabel, onAccount) : null}
      </View>
    </View>
  )
}

/** Текст бейджа корзины; не показывается — `null`. */
export function headerBadge({ cartCount, showCartBadge = true }) {
  return showCartBadge && Number(cartCount) > 0 ? String(cartCount) : null
}

/** Поля названия: по центру шапки и не под кнопками — с обеих сторон по большей группе кнопок. */
export function headerTitleInset({ showMenu, showCart, showAccount }) {
  const start = showMenu ? BUTTON : 0
  const end = (showCart ? BUTTON : 0) + (showAccount ? BUTTON : 0) + (showCart && showAccount ? GAP : 0)
  const inset = PADDING + Math.max(start, end) + GAP
  return { left: inset, right: inset }
}

const PADDING = 16
const BUTTON = 40
const GAP = 4

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    height: BUTTON + 8,
    paddingHorizontal: PADDING,
    paddingBottom: 8,
  },
  titleBox: { position: 'absolute', top: 0, height: BUTTON, justifyContent: 'center' },
  title: { textAlign: 'center' },
  // Кнопки справа остаются справа и без меню.
  actions: { flexDirection: 'row', alignItems: 'center', gap: GAP, marginLeft: 'auto' },
  // Бейдж с одной цифрой — 20: он занимает правую половину кнопки.
  badge: { position: 'absolute', top: 0, left: BUTTON / 2 },
})
