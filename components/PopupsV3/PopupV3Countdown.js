import React, { useEffect, useState } from 'react'
import { AppState, Text } from 'react-native'
import { popupCountdownCloses, popupCountdownText } from '../../lib/popupsV3/countdown'
import { popupTextStyle } from './popupV3Style'

/**
 * Обратный отсчёт попапа v3 (элемент `countdown`, DEV-4954): текст по шаблону раз в секунду
 * (формат и шаблон — `lib/popupsV3/countdown.js`), оформление как у текста.
 *
 * - Таймер стоит, пока приложение в фоне и после закрытия попапа (размонтирование); при возврате
 *   значение пересчитывается от системных часов.
 * - `countdownCloseOnEnd` (по умолчанию): в момент окончания попап закрывается с `close`. Без флага
 *   по окончании остаются нули и таймер останавливается.
 * - Без конца отсчёта — `--:--:--`, таймера нет.
 */

const TICK_MS = 1000

function useAppActive() {
  const [active, setActive] = useState(() => AppState.currentState !== 'background')
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') setActive(true)
      else if (state === 'background') setActive(false)
    })
    return () => subscription && subscription.remove && subscription.remove()
  }, [])
  return active
}

export default function PopupV3Countdown({ element, context }) {
  const { props, box } = element
  const { entry, runtime } = context
  const [now, setNow] = useState(() => Date.now())
  const active = useAppActive()

  useEffect(() => {
    if (!active) return undefined
    let timer = null
    const tick = () => {
      const time = Date.now()
      setNow(time)
      if (popupCountdownCloses(props, time)) {
        entry.close()
        return false
      }
      // Без конца — нечего обновлять; конец без закрытия — нули остаются.
      return props.endsAt !== null && time < props.endsAt
    }
    if (tick()) {
      timer = setInterval(() => {
        if (!tick()) {
          clearInterval(timer)
          timer = null
        }
      }, TICK_MS)
    }
    return () => {
      if (timer !== null) clearInterval(timer)
    }
  }, [active, props, entry])

  return (
    <Text style={[popupTextStyle(box, { fontSize: props.fontSize, fontWeight: props.fontWeight }), { textAlign: props.align }]} accessibilityRole="timer">
      {popupCountdownText(props, now, runtime)}
    </Text>
  )
}
