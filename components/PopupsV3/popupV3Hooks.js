import { useEffect, useMemo, useRef, useState } from 'react'
import { Dimensions, Keyboard, Platform } from 'react-native'

/** Общие хуки слоёв попапов v3: клавиатура над областью попапа и контекст элементов. */

/**
 * Сколько клавиатура перекрывает область попапа снизу: верх клавиатуры против низа области.
 * Где окно сжимается под клавиатуру само (adjustResize до edge-to-edge), перекрытия нет; на iOS и
 * на новых Android (edge-to-edge, окно не сжимается) — высота клавиатуры над низом области.
 */
export function useKeyboardInset(areaRef) {
  const [overlap, setOverlap] = useState(0)
  useEffect(() => {
    let keyboardTop = null
    let timer = null
    const measure = () => {
      const area = areaRef.current
      if (keyboardTop === null || !area || typeof area.measure !== 'function') {
        setOverlap(0)
        return
      }
      // pageY — от верха корневого вида, как и screenY клавиатуры (measureInWindow на Android
      // считает от низа статус-бара).
      area.measure((x, y, width, height, pageX, pageY) => {
        if (keyboardTop !== null) setOverlap(Math.max(0, Math.round(pageY + height - keyboardTop)))
      })
    }
    const show = (event) => {
      keyboardTop = event && event.endCoordinates ? event.endCoordinates.screenY : Dimensions.get('window').height
      clearTimeout(timer)
      // После того как окно (если умеет) сжалось под клавиатуру.
      timer = setTimeout(measure, Platform.OS === 'android' ? 120 : 0)
    }
    const hide = () => {
      keyboardTop = null
      clearTimeout(timer)
      setOverlap(0)
    }
    const subscriptions =
      Platform.OS === 'ios'
        ? [Keyboard.addListener('keyboardWillChangeFrame', show), Keyboard.addListener('keyboardWillHide', hide)]
        : [Keyboard.addListener('keyboardDidShow', show), Keyboard.addListener('keyboardDidHide', hide)]
    return () => {
      clearTimeout(timer)
      subscriptions.forEach((subscription) => subscription.remove())
    }
  }, [areaRef])
  return overlap
}

/**
 * Витринные переменные записи: меняются после показа (приз колеса, DEV-4955) — тогда попап
 * перерисовывается с новым объектом.
 */
export function useEntryRuntime(entry) {
  const [runtime, setRuntime] = useState(entry.runtime)
  useEffect(() => {
    setRuntime(entry.runtime)
    if (typeof entry.subscribeRuntime !== 'function') return undefined
    return entry.subscribeRuntime(setRuntime)
  }, [entry])
  return runtime
}

/**
 * Контекст элементов: запись движка, витринные переменные, тексты, высота экрана и тост. `edge` —
 * обработчики полей ввода у боттомшита и тоста (DEV-4952): фокус ставит автоскрытие на паузу,
 * свайп из поля не закрывает.
 */
export function useElementContext(entry, screenHeight, edge = null) {
  const toast = useRef(null)
  const runtime = useEntryRuntime(entry)
  const context = useMemo(
    () => ({
      entry,
      runtime,
      texts: entry.texts,
      screenHeight,
      toast: (text) => toast.current && toast.current.show(text),
      edge,
    }),
    [entry, runtime, screenHeight, edge],
  )
  useEffect(() => {
    entry.onShown()
  }, [entry])
  return { context, toast }
}
