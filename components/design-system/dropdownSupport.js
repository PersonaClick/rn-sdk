/**
 * Dropdown — чистая часть: где стоит меню. Координаты — окна, как их отдаёт measureInWindow.
 */

/** Высота меню из `count` строк: строки 32, между ними 2, поля 4. */
export function dropdownHeight(count) {
  if (count <= 0) return 0
  return count * DROPDOWN_ITEM_HEIGHT + (count - 1) * DROPDOWN_GAP + DROPDOWN_PADDING * 2
}

/**
 * Место меню у якоря `anchor` внутри `frame` (размер окна и занятые края `top` / `bottom`).
 *
 * Меню стоит под якорем, от его левого края, не уже его. Не помещается по высоте — прокручивается;
 * если под якорем нет места и на три строки, а над ним больше — встаёт над ним. По ширине
 * сдвигается, чтобы не выйти за край окна.
 *
 * @returns {{ left: number, minWidth: number, maxWidth: number, maxHeight: number,
 *             top?: number, bottom?: number }} `top` — под якорем, `bottom` — над ним.
 */
export function dropdownPlacement({ anchor, count, menuWidth = 0, frame }) {
  const top = (frame.top || 0) + DROPDOWN_MARGIN
  const bottom = frame.height - (frame.bottom || 0) - DROPDOWN_MARGIN
  const under = anchor.y + anchor.height + DROPDOWN_OFFSET
  const over = anchor.y - DROPDOWN_OFFSET
  const spaceUnder = Math.max(0, bottom - under)
  const spaceOver = Math.max(0, over - top)

  const maxWidth = Math.max(0, frame.width - DROPDOWN_MARGIN * 2)
  const minWidth = Math.min(anchor.width, maxWidth)
  const width = Math.min(Math.max(menuWidth, minWidth), maxWidth)
  const left = Math.max(DROPDOWN_MARGIN, Math.min(anchor.x, frame.width - DROPDOWN_MARGIN - width))

  const enough = Math.min(dropdownHeight(count), dropdownHeight(MIN_VISIBLE_ITEMS))
  const above = spaceUnder < enough && spaceOver > spaceUnder
  return above
    ? { left, minWidth, maxWidth, maxHeight: spaceOver, bottom: frame.height - over }
    : { left, minWidth, maxWidth, maxHeight: spaceUnder, top: under }
}

export const DROPDOWN_ITEM_HEIGHT = 32
export const DROPDOWN_GAP = 2
export const DROPDOWN_PADDING = 4
/** Зазор между якорем и меню; поле у края окна. В макете не заданы. */
export const DROPDOWN_OFFSET = 4
export const DROPDOWN_MARGIN = 8
const MIN_VISIBLE_ITEMS = 3
