import React, { useCallback, useEffect, useRef, useState } from 'react'
import { View, Text, Modal, Platform, Pressable, ScrollView, StatusBar, StyleSheet, useWindowDimensions } from 'react-native'
import { usePersonalizationTheme } from '../../theme/personalization-theme'
import { PERSONALIZATION_ICONS } from '../../constants/icons.constants'
import { PERSONALIZATION_ELEVATION } from '../../constants/elevation.constants'
import { DROPDOWN_GAP, DROPDOWN_ITEM_HEIGHT, DROPDOWN_PADDING, dropdownPlacement } from './dropdownSupport'
import { MODAL_ORIENTATIONS, useModalInsets } from './modalInsets'

/**
 * Dropdown — меню одного выбора под якорем.
 *
 * Источник: Figma Mobile SDK UI Kit, секция Dropdown (733:18862), строка — Dropdown/Menuitem
 * (733:18837). Меню: Background/Modal, радиус 10, поля 4, между строками 2, тень Elevation 2.
 * Строка: 32, поля 4/12, радиус 6, текст Base 16/24 Text/Secondary; выбранная — подложка
 * Text/Brand, текст Text/Light Primary и галка check-large 20; выключенная — Text/Hint.
 *
 * Якорь — дочерний узел: он остаётся в своей вёрстке, меню открывается поверх экрана (нативная
 * Modal) под ним. Открытием владеет хост: `visible` и `onClose` (касание снаружи, «назад»,
 * выбранная строка — сначала `onSelect`, затем `onClose`). Длиннее экрана — прокручивается.
 * На системные панели меню не заходит: `insets` хоста, а без них — замер core SafeAreaView на iOS,
 * статус-бар и навигационная панель на Android.
 *
 * ```jsx
 * <PersonalizationDropdown visible={open} onClose={() => setOpen(false)} items={sizes}
 *   selectedId={size} onSelect={(item) => setSize(item.id)} renderIcon={renderIcon}>
 *   <PersonalizationInputField type="select" value={size} onSelectPress={() => setOpen(true)} />
 * </PersonalizationDropdown>
 * ```
 *
 * @param {{ visible?: boolean, onClose?: Function,
 *           items: Array<{ id: string|number, label: string, disabled?: boolean }>,
 *           selectedId?: string|number, onSelect?: (item: object) => void, closeLabel?: string,
 *           insets?: { top?: number, bottom?: number },
 *           renderIcon?: (svg: string, color: string, size: number) => React.ReactNode,
 *           children?: React.ReactNode, style?: object }} props
 */
export default function Dropdown({
  visible = false,
  onClose,
  items = [],
  selectedId,
  onSelect,
  closeLabel = 'Close',
  insets,
  renderIcon,
  children,
  style,
}) {
  const theme = usePersonalizationTheme()
  const { colors } = theme
  const window = useWindowDimensions()
  const anchorRef = useRef(null)
  const [anchor, setAnchor] = useState(null)
  const { size, top, bottom, onLayout, probe } = useModalInsets(insets)
  const [menuWidth, setMenuWidth] = useState(0)

  // Экран мог прокрутиться с прошлого открытия: якорь меряется каждый раз заново.
  const measure = useCallback(() => {
    anchorRef.current?.measureInWindow((x, y, width, height) =>
      setAnchor({ x, y: y + MODAL_OFFSET, width, height }),
    )
  }, [])
  useEffect(() => {
    if (visible) {
      measure()
    } else {
      setAnchor(null)
      setMenuWidth(0)
    }
  }, [visible, measure, window.width, window.height])

  const place = anchor
    ? dropdownPlacement({
        anchor,
        count: items.length,
        menuWidth,
        frame: { width: size.width, height: size.height, top, bottom },
      })
    : null

  // Тень и обрезка по скруглению — на разных View: `overflow: 'hidden'` на iOS срезает и тень.
  const shadow =
    Platform.OS === 'android'
      ? PERSONALIZATION_ELEVATION.e2.android
      : { ...PERSONALIZATION_ELEVATION.e2.ios, shadowColor: colors.shadowHeavy, shadowOpacity: 1 }

  const select = (item) => {
    if (onSelect) onSelect(item)
    if (onClose) onClose()
  }

  return (
    <>
      {/* collapsable: без него Android выкидывает обёртку из дерева, и мерить нечего. */}
      <View ref={anchorRef} collapsable={false} style={style}>
        {children}
      </View>
      <Modal
        visible={visible}
        transparent
        statusBarTranslucent
        animationType="fade"
        onRequestClose={onClose}
        supportedOrientations={MODAL_ORIENTATIONS}
      >
        <View style={styles.screen} onLayout={onLayout}>
          {probe}
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={onClose}
            accessibilityRole="button"
            accessibilityLabel={closeLabel}
          />
          {place ? (
            <View
              accessibilityRole="menu"
              accessibilityViewIsModal
              onAccessibilityEscape={onClose}
              onLayout={(event) => setMenuWidth(event.nativeEvent.layout.width)}
              style={[
                styles.menu,
                place,
                { borderRadius: theme.radius.buttonMd, backgroundColor: colors.backgroundModal },
                // До первого замера меню могло бы мелькнуть за краем окна.
                { opacity: menuWidth > 0 ? 1 : 0 },
                shadow,
              ]}
            >
              <ScrollView
                style={[styles.scroll, { borderRadius: theme.radius.buttonMd }]}
                contentContainerStyle={styles.list}
                bounces={false}
                keyboardShouldPersistTaps="handled"
              >
                {items.map((item) => (
                  <DropdownItem
                    key={item.id}
                    item={item}
                    selected={item.id === selectedId}
                    onPress={() => select(item)}
                    renderIcon={renderIcon}
                  />
                ))}
              </ScrollView>
            </View>
          ) : null}
        </View>
      </Modal>
    </>
  )
}

/** Строка меню. */
function DropdownItem({ item, selected, onPress, renderIcon }) {
  const theme = usePersonalizationTheme()
  const disabled = !!item.disabled
  const paint = dropdownItemColors(theme.colors, { selected, disabled })
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="menuitem"
      accessibilityLabel={item.label}
      accessibilityState={{ selected, disabled }}
      style={[styles.item, { borderRadius: theme.radius.md, backgroundColor: paint.background }]}
    >
      <Text numberOfLines={1} style={[theme.typography.baseDefault, styles.label, { color: paint.content }]}>
        {item.label}
      </Text>
      {selected ? (
        <View style={styles.check}>
          {renderIcon ? renderIcon(PERSONALIZATION_ICONS.checkLarge, paint.content, CHECK) : null}
        </View>
      ) : null}
    </Pressable>
  )
}

/** Цвета строки из набора `colors` (уже под схему). */
export function dropdownItemColors(colors, { selected = false, disabled = false } = {}) {
  if (disabled) return { background: colors.backgroundTransparent, content: colors.textHint }
  return selected
    ? { background: colors.textBrand, content: colors.textLightPrimary }
    : { background: colors.backgroundTransparent, content: colors.textSecondary }
}

// measureInWindow на Android считает от нижнего края статус-бара, а Modal со
// statusBarTranslucent начинается от верхнего края экрана.
const MODAL_OFFSET = Platform.OS === 'android' ? StatusBar.currentHeight || 0 : 0

const CHECK = 20

const styles = StyleSheet.create({
  screen: { flex: 1 },
  menu: { position: 'absolute' },
  scroll: { flexGrow: 0, flexShrink: 1 },
  list: { padding: DROPDOWN_PADDING, gap: DROPDOWN_GAP },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    minHeight: DROPDOWN_ITEM_HEIGHT,
    paddingVertical: 4,
    paddingHorizontal: 12,
  },
  label: { flexGrow: 1, flexShrink: 1 },
  check: { width: CHECK, height: CHECK },
})
