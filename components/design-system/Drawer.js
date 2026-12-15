import React, { useRef, useState } from 'react'
import { View, Text, Animated, Pressable, StyleSheet } from 'react-native'
import { fontFor, usePersonalizationTheme } from '../../theme/personalization-theme'
import { PERSONALIZATION_ICONS } from '../../constants/icons.constants'
import {
  DRAWER_SCROLLBAR,
  drawerNode,
  drawerRowStyle,
  drawerRows,
  drawerStack,
  drawerThumb,
  hasDrawerChildren,
} from './drawerSupport'

/**
 * Drawer — полноэкранное меню категорий.
 *
 * Источник: Figma Mobile SDK UI Kit, секция Drawer: Catalog (815:14081), Title (746:21554),
 * Menuitem (735:21277), Scrollbar (746:21622). Фон Background/Generic, поля 16.
 *
 * Заголовок 20/24 полужирный Text/Primary, крестик Text/Hint, с уровня 2 — «назад» Text/Secondary (так
 * в шаблоне Catalog: он перекрашивает иконки самого Title). Уровень 1 — строки 40 со стрелкой у
 * веток; глубже — строки 32 с отступом 32, 40, 48, под веткой сразу показаны её дети. Нажатие на
 * ветку открывает её уровень, на лист — `onSelect`. Активная строка (`activeId`) — Text/Brand со
 * стрелкой впереди. Когда список длиннее экрана, справа полоса прокрутки (не тянется).
 *
 * Открытыми уровнями владеет сам компонент; `onBack` — уведомление. На экран (модалкой, слоем) меню
 * выводит хост: оно заполняет место, которое ему дали (`flex: 1`), безопасные зоны — за хостом.
 *
 * @param {{ title: string, items: Array<{ id: string|number, title: string, children?: Array<object> }>,
 *           activeId?: string|number, onSelect?: (item: object) => void, onBack?: Function,
 *           onClose?: Function, backLabel?: string, closeLabel?: string,
 *           renderIcon?: (svg: string, color: string, size: number) => React.ReactNode,
 *           style?: object }} props
 */
export default function Drawer({
  title,
  items = [],
  activeId,
  onSelect,
  onBack,
  onClose,
  backLabel = 'Back',
  closeLabel = 'Close',
  renderIcon,
  style,
}) {
  const theme = usePersonalizationTheme()
  const { colors } = theme
  const [opened, setOpened] = useState([])

  const stack = drawerStack(items, opened)
  const path = stack.length > 0 ? stack[stack.length - 1] : []
  const current = path.length > 0 ? drawerNode(items, path) : null
  const semibold = fontFor(theme, '600')

  const icon = (svg, color) => (
    <View style={styles.icon}>{renderIcon ? renderIcon(svg, color, ICON) : null}</View>
  )
  const back = () => {
    setOpened(stack.slice(0, -1))
    if (onBack) onBack()
  }
  const press = (row) => {
    if (hasDrawerChildren(row.node)) setOpened([...stack, row.path])
    else if (onSelect) onSelect(row.node)
  }

  return (
    <View style={[styles.screen, { backgroundColor: colors.backgroundGeneric }, style]}>
      <View style={styles.title}>
        {current ? (
          <Pressable onPress={back} hitSlop={ICON_HIT_SLOP} accessibilityRole="button" accessibilityLabel={backLabel}>
            {icon(PERSONALIZATION_ICONS.angleLargeLeft, colors.textSecondary)}
          </Pressable>
        ) : null}
        <Text
          accessibilityRole="header"
          style={[styles.titleText, { fontFamily: semibold, color: colors.textPrimary }]}
        >
          {current ? current.title : title}
        </Text>
        <Pressable onPress={onClose} hitSlop={ICON_HIT_SLOP} accessibilityRole="button" accessibilityLabel={closeLabel}>
          {icon(PERSONALIZATION_ICONS.crossLarge, colors.textHint)}
        </Pressable>
      </View>

      {/* Ключ по уровню: список нового уровня начинается сверху. */}
      <DrawerList key={path.join('/')}>
        {drawerRows(items, path).map((row) => {
          const active = row.node.id === activeId
          const look = drawerRowStyle({ level: row.level, branch: hasDrawerChildren(row.node), active })
          const color = colors[look.color]
          return (
            <Pressable
              key={row.path.join('/')}
              onPress={() => press(row)}
              accessibilityRole="button"
              accessibilityLabel={row.node.title}
              accessibilityState={{ selected: active }}
              style={[styles.row, { minHeight: look.height, paddingLeft: look.paddingLeft }]}
            >
              {look.leading ? icon(PERSONALIZATION_ICONS.angleRight, colors.textBrand) : null}
              <Text
                style={[
                  styles.rowText,
                  { fontFamily: fontFor(theme, look.weight), fontWeight: look.weight, color },
                ]}
              >
                {row.node.title}
              </Text>
              {look.trailing ? icon(PERSONALIZATION_ICONS.angleRight, colors.textHint) : null}
            </Pressable>
          )
        })}
      </DrawerList>
    </View>
  )
}

/** Список уровня с полосой прокрутки. */
function DrawerList({ children }) {
  const { colors, radius } = usePersonalizationTheme()
  const offset = useRef(new Animated.Value(0)).current
  const [viewport, setViewport] = useState(0)
  const [content, setContent] = useState(0)
  const thumb = drawerThumb({ viewport, content })

  return (
    <View style={styles.list}>
      <Animated.ScrollView
        showsVerticalScrollIndicator={false}
        nestedScrollEnabled
        onLayout={(event) => setViewport(event.nativeEvent.layout.height)}
        onContentSizeChange={(_, height) => setContent(height)}
        onScroll={Animated.event([{ nativeEvent: { contentOffset: { y: offset } } }], { useNativeDriver: true })}
        scrollEventThrottle={16}
        style={styles.scroll}
      >
        {children}
      </Animated.ScrollView>
      {thumb ? (
        <View
          pointerEvents="none"
          style={[styles.scrollbar, { borderRadius: radius.rounded, backgroundColor: colors.lineGenericSubtle }]}
        >
          <Animated.View
            style={[
              styles.thumb,
              { height: thumb.height, borderRadius: radius.rounded, backgroundColor: colors.lineGeneric },
              {
                transform: [
                  {
                    translateY: offset.interpolate({
                      inputRange: [0, thumb.distance],
                      outputRange: [0, thumb.travel],
                      extrapolate: 'clamp',
                    }),
                  },
                ],
              },
            ]}
          />
        </View>
      ) : null}
    </View>
  )
}

const ICON = 24
/** Касание 44x44 вокруг иконки 24. */
const ICON_HIT_SLOP = 10

const styles = StyleSheet.create({
  screen: { flex: 1, padding: 16 },
  title: { flexDirection: 'row', alignItems: 'flex-start', gap: 8, paddingBottom: 8 },
  // Кегль 20 с интерлиньяжем 24: ступень XL — это 20/32.
  titleText: { flex: 1, fontSize: 20, lineHeight: 24, fontWeight: '600' },
  icon: { width: ICON, height: ICON },
  list: { flex: 1 },
  scroll: { flex: 1 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  rowText: { flex: 1, fontSize: 16, lineHeight: 24 },
  // Полоса стоит в поле экрана, сразу за строками.
  scrollbar: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    right: -DRAWER_SCROLLBAR.width,
    width: DRAWER_SCROLLBAR.width,
    padding: DRAWER_SCROLLBAR.padding,
  },
  thumb: { width: DRAWER_SCROLLBAR.thumb },
})
