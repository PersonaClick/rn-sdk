import React, { useEffect, useRef, useState } from 'react'
import { Platform, StyleSheet, Text, View } from 'react-native'

/**
 * Шрифт проекта в текст-блоке сторис v3 (`font_family`, DEV-4947). SDK шрифтов не ставит: имя из ЛК
 * — то, под которым шрифт встроен в приложение. React Native сам не говорит, есть ли шрифт: на
 * неизвестное имя iOS и Android молча рисуют системный (без засечек), а нужен системный шрифт
 * семейства `font_type`. Поэтому наличие проверяется замером: невидимая строка образца шрифтом
 * проекта и та же строка системным. Ширины совпали — шрифта нет (у настоящего шрифта метрики другие).
 *
 * Найденный шрифт помнится на процесс: замер один на имя. Не найденный проверяется снова при следующем
 * показе блока — приложение может встроить шрифт позже (например, `expo-font`); пока идёт повторный
 * замер, блок рисуется базовым семейством. Предупреждение о нехватке — одно на имя.
 */

/** Итоги замеров: имя → `true` (шрифт есть, навсегда) / `false` (не было при последнем замере). */
const fonts = new Map()
/** Имена, о нехватке которых уже предупредили. */
const warned = new Set()
/** Замеры в работе: имя → слушатели итога. */
const waiting = new Map()

/** Строка образца: широкие и узкие знаки, цифры. */
export const STORY_FONT_SAMPLE = 'Hamburgefonstiv WMQ 0123456789'
/** Кегль образца: крупный, чтобы разница метрик была видна в точках. */
const SAMPLE_SIZE = 32
/** Ширины ближе этой, pt, — одна и та же гарнитура. */
const SAME_WIDTH = 0.5

/** Есть ли шрифт `name` в приложении: `true`, `false` или `undefined` — ещё не известно. */
export function storyFontAvailable(name) {
  return fonts.get(name)
}

/** Ширины образца шрифтом проекта и системным совпали — шрифта в приложении нет. */
export function storyFontMissing(widthWithFont, widthSystem) {
  return Math.abs(widthWithFont - widthSystem) < SAME_WIDTH
}

/**
 * Записывает итог замера. Найденный шрифт остаётся найденным; не найденный — до следующего замера.
 * Шрифта нет — одно предупреждение на имя: текст рисуется базовым семейством.
 */
export function rememberStoryFont(name, available) {
  if (!name || fonts.get(name) === true) return
  fonts.set(name, !!available)
  if (!available && !warned.has(name)) {
    warned.add(name)
    console.warn(
      `[PersonalizationStories] Font "${name}" is not in the app: text blocks use their base family (font_type). ` +
        'Add the font to the app under this name.',
    )
  }
  const listeners = waiting.get(name)
  waiting.delete(name)
  if (listeners) listeners.forEach((listener) => listener(!!available))
}

/** Для тестов: забыть замеры. */
export function resetStoryFonts() {
  fonts.clear()
  warned.clear()
  waiting.clear()
}

/** Системный шрифт семейства `font_type` сервера; неизвестное (и `sans-serif`) — шрифт темы. */
export function storyFontForType(type) {
  const value = String(type || '').toLowerCase()
  if (value === 'serif') return Platform.select({ ios: 'Georgia', default: 'serif' })
  if (value === 'monospaced' || value === 'monospace') return Platform.select({ ios: 'Courier', default: 'monospace' })
  return undefined
}

/**
 * Шрифт текст-блока: `fontFamily` — шрифт проекта, пока он есть или ещё не проверен, иначе шрифт
 * `fontType`; `probe` — невидимый замер, его нужно отрисовать рядом с блоком, пока он не `null`.
 * Не найденный раньше шрифт замеряется снова раз на показ блока: нашёлся — блок переходит на него.
 *
 * @returns {{ fontFamily: string|undefined, probe: React.ReactNode }}
 */
export function useStoryFontFamily(name, fontType) {
  const [available, setAvailable] = useState(() => (name ? storyFontAvailable(name) : undefined))
  const [probing, setProbing] = useState(() => !!name && storyFontAvailable(name) !== true)
  useEffect(() => {
    const known = name ? storyFontAvailable(name) : undefined
    setAvailable(known)
    if (!name || known === true) {
      setProbing(false)
      return undefined
    }
    setProbing(true)
    let alive = true
    const listener = (value) => {
      if (!alive) return
      setAvailable(value)
      setProbing(false)
    }
    if (!waiting.has(name)) waiting.set(name, new Set())
    waiting.get(name).add(listener)
    return () => {
      alive = false
      waiting.get(name)?.delete(listener)
    }
  }, [name])
  const probe = name && probing ? <StoryFontProbe name={name} /> : null
  if (!name || available === false) return { fontFamily: storyFontForType(fontType), probe }
  return { fontFamily: name, probe }
}

/** Невидимый замер шрифта `name`: две строки образца, итог — в `rememberStoryFont`. */
function StoryFontProbe({ name }) {
  const widths = useRef({ font: null, system: null })
  const measured = (key) => (event) => {
    widths.current[key] = event.nativeEvent.layout.width
    const { font, system } = widths.current
    if (font !== null && system !== null && font > 0 && system > 0) rememberStoryFont(name, !storyFontMissing(font, system))
  }
  return (
    <View style={styles.probe} pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Text style={[styles.sample, { fontFamily: name }]} numberOfLines={1} onLayout={measured('font')}>
        {STORY_FONT_SAMPLE}
      </Text>
      <Text style={styles.sample} numberOfLines={1} onLayout={measured('system')}>
        {STORY_FONT_SAMPLE}
      </Text>
    </View>
  )
}

const styles = StyleSheet.create({
  // Вне кадра и прозрачный; ширина не ограничена, строка меряется целиком.
  probe: { position: 'absolute', left: 0, top: 0, width: 4000, opacity: 0, alignItems: 'flex-start' },
  sample: { fontSize: SAMPLE_SIZE, includeFontPadding: false, fontWeight: '400', fontStyle: 'normal' },
})
