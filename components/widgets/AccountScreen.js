import React, { useEffect, useState } from 'react'
import { View, ScrollView, StyleSheet } from 'react-native'
import { awaitInstance } from '../../lib/facade/facade'
import { popupsV3Of } from '../../lib/popupsV3'
import { usePersonalizationTheme } from '../../theme/personalization-theme'
import { PERSONALIZATION_ICONS } from '../../constants/icons.constants'
import { PERSONALIZATION_SPACING } from '../../constants/spacing.constants'
import ProfileCard from '../design-system/ProfileCard'
import LoyaltyCard from '../design-system/LoyaltyCard'
import MenuItem from '../design-system/MenuItem'
import { ACCOUNT_SCREEN_NAME, accountLoyaltyCard, accountMenu, accountProfile, accountTexts } from './accountSupport'

/**
 * AccountScreen — главная кабинета: карточка покупателя, карта лояльности и меню кабинета. Макет Figma
 * PersonalAccount / Main (651:8253); собран из готового: ProfileCard, LoyaltyCard, MenuItem. Заголовка
 * страницы нет — экран стоит под шапкой магазина; прокручивается всё содержимое.
 *
 * Данные — только от хоста: имени, телефона и бонусов покупателя без секрета API не отдаёт.
 * `profile` — карточка (имя, данные под ним, `onEdit` — кнопка с карандашом); инициалы аватара — первые
 * буквы двух первых слов имени. `loyalty` — карта (баланс `balance` — обязательный, с подписью «bonuses»;
 * поле «LEVEL» с уровнем, штампы, штрихкод номера карты, картинки — `source`, как у карты кита; пустая
 * строка — шапка без баланса); `loyaltyCardProps` — свойства
 * карты кита поверх собранных экраном, для тонкой настройки (цвета, поля, стиль). Нет `profile` или
 * `loyalty` — нет карточки или карты.
 *
 * Меню: Orders, Favorites, Messages, Reviews, Subscriptions, Log out — у каждого пункта свой обработчик
 * (`onOrders` … `onLogout`), пункт без обработчика не показывается. Бейджи — `ordersBadge`,
 * `favoritesBadge`, `messagesBadge`, `reviewsBadge`, `subscriptionsBadge`: число больше нуля, `null` и 0 —
 * без бейджа. Навигацию кит не делает: экраны избранного и подписок открывает хост. «Log out» — действие,
 * не переход: стрелки нет, и он только зовёт `onLogout` — кит сам ничего не стирает; сбросить покупателя
 * (например, `deleteUserCredentials`) решает приложение. Ни профиля, ни карты, ни пунктов — пустой экран.
 *
 * Попапы v3: на каждый показ — `PersonalizationPopups.of(sdk).screenOpened(screenName)` (`account` по
 * умолчанию, `null` — не сообщать). Показ — монтирование и каждый переход `active` в `true`. Инстанс SDK
 * нужен экрану только для этого: `sdk` явно, иначе `shopId` (или единственный зарегистрированный) через
 * `awaitInstance` фасада, и только если есть код; без инстанса экран работает и ничего не сообщает.
 *
 * Безопасную зону экран не держит — его рамкой занимается хост, как у остальных экранов кита.
 *
 * @param {object} props см. PersonalizationAccountScreenProps в ui.d.ts
 */
export default function AccountScreen({
  sdk: sdkProp,
  shopId,
  screenName = ACCOUNT_SCREEN_NAME,
  active = true,
  profile = null,
  loyalty = null,
  loyaltyCardProps,
  renderIcon,
  style,
  ...rest
}) {
  const { colors } = usePersonalizationTheme()
  const texts = accountTexts(rest)

  // Инстанс нужен только для кода экрана: без кода его не ищем.
  const reports = typeof screenName === 'string' && screenName.length > 0
  const [resolvedSdk, setResolvedSdk] = useState(sdkProp ?? null)
  useEffect(() => {
    if (sdkProp) {
      setResolvedSdk(sdkProp)
      return undefined
    }
    if (!reports) return undefined
    return awaitInstance(shopId ?? null, (instance) => setResolvedSdk(instance))
  }, [sdkProp, shopId, reports])
  const sdk = sdkProp ?? resolvedSdk

  // Попапы v3: экран показан.
  useEffect(() => {
    if (!active || !sdk || !reports) return
    try {
      popupsV3Of(sdk).screenOpened(screenName)
    } catch (error) {
      console.log('[Account] screenOpened failed', (error && error.message) || error)
    }
  }, [active, sdk, screenName])

  const card = accountProfile(profile)
  const wallet = accountLoyaltyCard(loyalty)
  const items = accountMenu(rest, texts)

  return (
    <ScrollView
      style={[styles.screen, { backgroundColor: colors.backgroundGeneric }, style]}
      contentContainerStyle={styles.content}
    >
      {card ? (
        <ProfileCard
          name={card.name}
          details={card.details}
          avatar={{ initials: card.initials }}
          onEdit={card.onEdit}
          editLabel={texts.editLabel}
          renderIcon={renderIcon}
        />
      ) : null}
      {wallet ? <LoyaltyCard {...wallet} renderIcon={renderIcon} {...loyaltyCardProps} /> : null}
      {items.length > 0 ? (
        <View style={styles.menu}>
          {items.map((item) => (
            <MenuItem
              key={item.id}
              label={item.label}
              icon={PERSONALIZATION_ICONS[item.icon]}
              badge={item.badge ?? undefined}
              showArrow={item.arrow}
              onPress={item.onPress}
              renderIcon={renderIcon}
            />
          ))}
        </View>
      ) : null}
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  // Поля 16 по бокам, сверху и снизу (низ — до конца прокрутки), между блоками и пунктами — 24.
  content: {
    paddingHorizontal: PERSONALIZATION_SPACING.paddingX,
    paddingVertical: PERSONALIZATION_SPACING.xl,
    gap: PERSONALIZATION_SPACING.xl3,
  },
  menu: { gap: PERSONALIZATION_SPACING.xl3 },
})
