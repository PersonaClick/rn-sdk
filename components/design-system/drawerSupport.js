/**
 * Drawer — чистая часть: строки уровня, их вид, полоса прокрутки.
 *
 * Дерево — массив `{ id, title, children? }`. Место в нём — путь: id от корня. Открытые уровни
 * хранятся путями, а не узлами: дерево у хоста может обновиться.
 */

const childrenOf = (node) => (Array.isArray(node?.children) ? node.children : [])

export const hasDrawerChildren = (node) => childrenOf(node).length > 0

/** Узел по пути; нет такого — `null`. */
export function drawerNode(items, path) {
  let level = items || []
  let node = null
  for (const id of path) {
    node = level.find((item) => item.id === id) || null
    if (!node) return null
    level = childrenOf(node)
  }
  return node
}

/**
 * Строки экрана с путём `path` (пустой — корень). На корне — только верхний уровень; глубже —
 * дети узла, а под каждым сразу и его дети, на уровень правее.
 *
 * @returns {Array<{ node: object, level: number, path: Array<string|number> }>}
 */
export function drawerRows(items, path = []) {
  if (path.length === 0) return (items || []).map((node) => ({ node, level: 1, path: [node.id] }))
  const level = path.length + 1
  return childrenOf(drawerNode(items, path)).flatMap((node) => {
    const own = [...path, node.id]
    return [
      { node, level, path: own },
      ...childrenOf(node).map((child) => ({ node: child, level: level + 1, path: [...own, child.id] })),
    ]
  })
}

/** Открытые уровни, которых в дереве больше нет, закрываются. */
export function drawerStack(items, stack) {
  return stack.filter((path) => hasDrawerChildren(drawerNode(items, path)))
}

/**
 * Вид строки. Уровень 1 — 40, полужирный Text/Primary, у ветки стрелка в конце; глубже — 32 и
 * отступ 32, 40, 48…: ветка полужирная Text/Primary, лист обычный Text/Secondary. Активная —
 * Text/Brand со стрелкой впереди: она и её зазор (24 + 8) занимают тот же отступ.
 */
export function drawerRowStyle({ level, branch, active }) {
  const top = level <= 1
  const strong = top || branch
  const indent = top ? 0 : 32 + 8 * (level - 2)
  return {
    height: top ? 40 : 32,
    paddingLeft: active && !top ? indent - DRAWER_ARROW_SPACE : indent,
    weight: strong ? '600' : '400',
    color: active ? 'textBrand' : strong ? 'textPrimary' : 'textSecondary',
    leading: active && !top,
    trailing: top && branch,
  }
}

/**
 * Бегунок полосы: видимая доля списка и ход. Список помещается целиком (или ещё не измерен) —
 * `null`.
 *
 * @returns {{ height: number, travel: number, distance: number }|null} `travel` — сколько
 *   проезжает бегунок, `distance` — сколько прокручивается список.
 */
export function drawerThumb({ viewport, content }) {
  if (!(viewport > 0) || !(content > viewport)) return null
  const track = viewport - DRAWER_SCROLLBAR.padding * 2
  const height = Math.min(track, Math.max(DRAWER_SCROLLBAR.minThumb, (track * viewport) / content))
  return { height, travel: track - height, distance: content - viewport }
}

/** Стрелка активной строки и зазор за ней. */
const DRAWER_ARROW_SPACE = 32

/** Полоса 10, бегунок 6, поле 2. Наименьший бегунок в макете не задан. */
export const DRAWER_SCROLLBAR = { width: 10, thumb: 6, padding: 2, minThumb: 24 }
