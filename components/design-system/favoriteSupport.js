/** Избранное в списках товаров: id хоста (Set или массив, строки или числа) — множеством строк. */
export function favoriteIdSet(ids) {
  return new Set(Array.from(ids || [], String))
}
