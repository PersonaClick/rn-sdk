import React, { useState } from 'react'
import { View, Text, Pressable, StyleSheet } from 'react-native'
import { usePersonalizationTheme } from '../../theme/personalization-theme'
import { PERSONALIZATION_ICONS } from '../../constants/icons.constants'
import Button from './Button'
import Checkbox from './Checkbox'
import InputField from './InputField'
import ProductImage from './ProductImage'
import TintedIconButton from './TintedIconButton'

/**
 * CartItem — товар в корзине.
 *
 * Источник: Figma Mobile SDK UI Kit, символ Card/Shopping cart (657:12418).
 * Сверху картинка 120 (радиус 8) и справа от неё цена 16/24 полужирная, старая цена 14/20 Text/Hint
 * (не зачёркнута) и название 14/20 до четырёх строк. В углу картинки — чекбокс на площадке 24
 * Brand/Background. Снизу слева сердце и корзина (Button SM ghost), справа поле количества SM
 * шириной 110 и кнопка SM secondary. Узкому экрану и крупному шрифту нижний ряд переносится.
 *
 * Часть без своего колбэка не рисуется: чекбокс (`onSelectedChange`), сердце (`onFavoriteChange`),
 * удаление (`onRemove`), кнопка (`onAction` с `actionText`). Поле количества есть всегда, без
 * `onQuantityChange` (или с `quantityEnabled={false}`) оно выключено. Управляемая: набранное в поле
 * отдаётся в `onQuantityChange` целым числом в границах, когда ввод закончен.
 *
 * @param {{ source?: object, price: string, oldPrice?: string, name: string, selected?: boolean,
 *           isFavorite?: boolean, quantity?: number, minQuantity?: number, maxQuantity?: number,
 *           quantityEnabled?: boolean, actionText?: string,
 *           onSelectedChange?: (selected: boolean) => void, onFavoriteChange?: (isFavorite: boolean) => void,
 *           onRemove?: Function, onQuantityChange?: (quantity: number) => void, onAction?: Function,
 *           onPress?: Function, selectLabel?: string, favoriteLabel?: string, removeLabel?: string,
 *           quantityLabel?: string, decrementLabel?: string, incrementLabel?: string,
 *           renderIcon?: (svg: string, color: string, size: number) => React.ReactNode,
 *           style?: object }} props
 */
export default function CartItem({
  source,
  price,
  oldPrice,
  name,
  selected = false,
  isFavorite = false,
  quantity = 1,
  minQuantity = 1,
  maxQuantity,
  quantityEnabled = true,
  actionText,
  onSelectedChange,
  onFavoriteChange,
  onRemove,
  onQuantityChange,
  onAction,
  onPress,
  selectLabel = 'Select',
  favoriteLabel = 'Favorites',
  removeLabel = 'Remove',
  quantityLabel = 'Quantity',
  decrementLabel,
  incrementLabel,
  renderIcon,
  style,
}) {
  const theme = usePersonalizationTheme()
  const { colors } = theme
  // Набираемое: пока ввод не закончен, в поле оно, а не количество хоста.
  const [draft, setDraft] = useState(null)

  const Top = onPress ? Pressable : View
  const top = (
    <Top style={styles.top} {...(onPress ? { onPress, accessibilityRole: 'button' } : null)}>
      <ProductImage source={source} style={[styles.image, { borderRadius: theme.radius.buttonSm }]} />
      <View style={styles.info}>
        <View style={styles.prices}>
          <Text style={[theme.typography.baseEmphasized, { color: colors.textPrimary }]}>{price}</Text>
          {oldPrice ? <Text style={[theme.typography.smDefault, { color: colors.textHint }]}>{oldPrice}</Text> : null}
        </View>
        <Text numberOfLines={4} style={[theme.typography.smDefault, styles.name, { color: colors.textPrimary }]}>
          {name}
        </Text>
      </View>
    </Top>
  )

  return (
    <View style={[styles.column, style]}>
      <View>
        {top}
        {onSelectedChange ? (
          <Pressable
            onPress={() => onSelectedChange(!selected)}
            hitSlop={PLATE_HIT_SLOP}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: selected }}
            accessibilityLabel={selectLabel}
            style={[styles.plate, { backgroundColor: colors.brandBackground, borderBottomEndRadius: theme.radius.md }]}
          >
            <Checkbox state={selected ? 'checked' : 'unchecked'} />
          </Pressable>
        ) : null}
      </View>

      <View style={styles.bottom}>
        <View style={styles.icons}>
          {onFavoriteChange ? (
            <TintedIconButton
              size="sm"
              icon={isFavorite ? PERSONALIZATION_ICONS.heartFill : PERSONALIZATION_ICONS.heart}
              color={isFavorite ? colors.semanticDanger : colors.textSecondary}
              label={favoriteLabel}
              onPress={() => onFavoriteChange(!isFavorite)}
              accessibilityRole="togglebutton"
              accessibilityState={{ checked: isFavorite }}
              renderIcon={renderIcon}
            />
          ) : null}
          {onRemove ? (
            <TintedIconButton
              size="sm"
              icon={PERSONALIZATION_ICONS.trashCanAlt}
              color={colors.textSecondary}
              label={removeLabel}
              onPress={onRemove}
              renderIcon={renderIcon}
            />
          ) : null}
        </View>
        <View style={styles.actions}>
          <InputField
            type="number"
            size="sm"
            value={draft ?? String(quantity)}
            min={minQuantity}
            max={maxQuantity}
            disabled={!quantityEnabled || !onQuantityChange}
            onChangeText={setDraft}
            onNumberChange={(value) => {
              setDraft(null)
              const next = wholeQuantity(value, { minQuantity, maxQuantity })
              if (onQuantityChange && next !== quantity) onQuantityChange(next)
            }}
            onBlur={() => setDraft(null)}
            accessibilityLabel={quantityLabel}
            decrementLabel={decrementLabel}
            incrementLabel={incrementLabel}
            renderIcon={renderIcon}
            style={styles.quantity}
          />
          {onAction && actionText ? (
            <Button label={actionText} size="sm" view="secondary" onPress={onAction} style={styles.action} />
          ) : null}
        </View>
      </View>
    </View>
  )
}

/** Количество целое и в границах. */
export function wholeQuantity(value, { minQuantity, maxQuantity } = {}) {
  let result = Math.round(value)
  if (Number.isFinite(minQuantity)) result = Math.max(minQuantity, result)
  if (Number.isFinite(maxQuantity)) result = Math.min(maxQuantity, result)
  return result
}

const IMAGE = 120
/** Площадка 24 в углу карточки: касание 44 растёт внутрь картинки. */
const PLATE = 24
const PLATE_HIT_SLOP = { top: 0, bottom: 44 - PLATE, left: 44 - PLATE, right: 44 - PLATE }

const styles = StyleSheet.create({
  column: { gap: 4 },
  top: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, minHeight: IMAGE },
  image: { width: IMAGE, overflow: 'hidden' },
  info: { flex: 1, gap: 4 },
  // Цены не ломаются посреди числа: не влезают рядом — старая уходит на свою строку.
  prices: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'baseline', columnGap: 4 },
  name: { flexShrink: 1 },
  plate: { position: 'absolute', top: 0, start: 0, width: PLATE, height: PLATE },
  // Не влезает в строку — поле с кнопкой переносится под иконки, к правому краю.
  bottom: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: 12, rowGap: 4 },
  icons: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'flex-end',
    columnGap: 16,
    rowGap: 4,
    marginStart: 'auto',
    maxWidth: '100%',
  },
  quantity: { width: 110 },
  action: { alignSelf: 'center' },
})
