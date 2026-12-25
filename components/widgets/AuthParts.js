import React, { useCallback, useEffect, useImperativeHandle, useReducer, useRef, useState } from 'react'
import { View, Text, Pressable, BackHandler, Dimensions, Keyboard, Platform, StyleSheet } from 'react-native'
import { awaitInstance } from '../../lib/facade/facade'
import { popupsV3Of } from '../../lib/popupsV3'
import { usePersonalizationTheme } from '../../theme/personalization-theme'
import { PERSONALIZATION_ICONS } from '../../constants/icons.constants'
import { PERSONALIZATION_SPACING } from '../../constants/spacing.constants'
import Button from '../design-system/Button'
import CodeField, { codeDigits, codeFieldLength } from '../design-system/CodeField'
import Loader from '../design-system/Loader'
import {
  AUTH_CODE_LENGTH,
  AUTH_RESEND_SECONDS,
  askAuthSource,
  authErrorOf,
  formatAuthText,
  keepInViewOffset,
  resendSeconds,
} from './authSupport'

/**
 * Общее у экранов входа и регистрации (LoginScreen, RegistrationScreen): инстанс для кода экрана и
 * показы, ошибка источника (тост сверху и `onError`), прокрутка к полю и кнопке над клавиатурой,
 * системное «назад» Android по шагам и сам шаг «код».
 */

/** Рамку экрана держит хост: у тоста нулевая безопасная зона. */
export const NO_INSETS = Object.freeze({ top: 0, bottom: 0, left: 0, right: 0 })

/**
 * Инстанс для кода экрана и показы: `sdk` явно, иначе `shopId` (или единственный зарегистрированный)
 * через `awaitInstance` фасада — только если есть код. На каждый показ (монтирование и переход `active`
 * в `true`) — `PersonalizationPopups.of(sdk).screenOpened(screenName)`. Ошибка источника — тостом сверху
 * (`message` ответа, без него — `errorText`) и в `onError` хоста. `alive` — экран ещё смонтирован.
 */
export function useAuthScreen({ sdk: sdkProp, shopId, screenName, active, onError, errorText, tag }) {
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

  useEffect(() => {
    if (!active || !sdk || !reports) return
    try {
      popupsV3Of(sdk).screenOpened(screenName)
    } catch (error) {
      console.log(`[${tag}] screenOpened failed`, (error && error.message) || error)
    }
  }, [active, sdk, screenName])

  const alive = useRef(true)
  useEffect(() => {
    alive.current = true
    return () => {
      alive.current = false
    }
  }, [])

  const toast = useRef(null)
  const onErrorRef = useRef(onError)
  onErrorRef.current = onError
  const errorTextRef = useRef(errorText)
  errorTextRef.current = errorText
  const fail = useCallback((result) => {
    const shown = result && typeof result.message === 'string' && result.message ? result.message : errorTextRef.current
    console.log(`[${tag}] the source failed`, shown)
    if (toast.current) toast.current.show(shown, 'top')
    try {
      if (onErrorRef.current) onErrorRef.current(authErrorOf(result))
    } catch (e) {
      // Колбэк хоста не ломает экран.
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return { alive, toast, fail }
}

/** Без источника экран показывает поля с неактивной кнопкой и пишет одно предупреждение в лог. */
export function useMissingSourceWarning(usable, tag) {
  const warned = useRef(false)
  useEffect(() => {
    if (usable || warned.current) return
    warned.current = true
    console.warn(`[${tag}] no source: the codes are the host's — pass \`source\` with sendCode and checkCode`)
  }, [usable, tag])
}

/** Системное «назад» Android: пока `enabled`, оно — `onBack` (шаг назад), а не уход с экрана. */
export function useStepBack(enabled, onBack) {
  const handler = useRef(onBack)
  handler.current = onBack
  useEffect(() => {
    if (!enabled) return undefined
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      handler.current()
      return true
    })
    return () => subscription.remove()
  }, [enabled])
}

/**
 * Место под клавиатурой на Android: с targetSdk 35+ окно рисуется от края до края и `adjustResize` его
 * больше не сжимает — клавиатура закрывает низ экрана (закреплённую панель, конец прокрутки), а прокрутке
 * некуда ехать. Пока клавиатура открыта, корень экрана получает снизу отступ на ту часть себя, что под
 * клавиатурой: панель встаёт над ней, прокрутка становится ниже и `useKeepInView` доводит поле до виду.
 * На iOS — ничего: там место даёт `automaticallyAdjustKeyboardInsets` прокрутки.
 *
 * Место — низ корня на экране (`measure`: от верха окна, а оно от края до края начинается с верха экрана;
 * строка состояния, скрытая или нет, и поворот не мешают) минус верх клавиатуры (`screenY`, тоже от верха
 * экрана), не меньше нуля и не больше высоты клавиатуры. Окно сжалось само или хост сам поднял экран
 * (`KeyboardAvoidingView`, свой отступ) — низ уже над клавиатурой, места нет. Пересчёт — на событие
 * клавиатуры, на `onLayout` корня, пока она открыта (хост сжал экран уже после события), и на смену размеров
 * окна (поворот, разделённый экран: верх клавиатуры — последний известный `Keyboard.metrics()`; от прошлой
 * ориентации он обычно ниже экрана — места нет, новое событие клавиатуры даёт новое). Корень вырос ровно на свой отступ (его высота не ограничена хостом) — не пересчитывается,
 * чтобы отступ и высота не кормили друг друга. Открыт с уже поднятой клавиатурой — берёт `Keyboard.metrics()`.
 * Клавиатура сменила высоту, не закрываясь (Next из текстовой в телефонную), — React Native на Android 11+
 * об этом не сообщает: место прежнее до её закрытия.
 *
 * Возвращает `ref`, `onLayout` и `style` для корня экрана.
 */
export function useKeyboardRoom() {
  const root = useRef(null)
  const keyboard = useRef(null)
  const room = useRef(0)
  // Изменение отступа, которого корень ещё не показал в своём onLayout.
  const pending = useRef(0)
  const lastHeight = useRef(null)
  const alive = useRef(true)
  const [shown, setShown] = useState(0)

  const apply = useCallback((next) => {
    if (!alive.current || next === room.current) return
    pending.current = next - room.current
    room.current = next
    setShown(next)
  }, [])

  const measure = useCallback(() => {
    const up = keyboard.current
    if (!up) return apply(0)
    const view = root.current
    if (!view || typeof view.measure !== 'function') return undefined
    view.measure((x, y, width, height, pageX, pageY) => {
      if (!alive.current || keyboard.current !== up || typeof pageY !== 'number' || typeof height !== 'number') return
      let next = Math.max(0, Math.round(pageY + height - up.top))
      if (typeof up.height === 'number' && up.height > 0) next = Math.min(next, Math.round(up.height))
      apply(next)
    })
    return undefined
  }, [apply])

  useEffect(() => {
    alive.current = true
    if (Platform.OS !== 'android') {
      return () => {
        alive.current = false
      }
    }
    const read = (end) => (end && typeof end.screenY === 'number' ? { top: end.screenY, height: end.height } : null)
    const current = () => (Keyboard.isVisible && Keyboard.isVisible() && Keyboard.metrics ? read(Keyboard.metrics()) : null)
    keyboard.current = current()
    if (keyboard.current) measure()
    const show = Keyboard.addListener('keyboardDidShow', (event) => {
      keyboard.current = read(event && event.endCoordinates)
      measure()
    })
    const hide = Keyboard.addListener('keyboardDidHide', () => {
      keyboard.current = null
      apply(0)
    })
    const resize = Dimensions.addEventListener('change', () => {
      keyboard.current = current()
      measure()
    })
    return () => {
      alive.current = false
      show.remove()
      hide.remove()
      if (resize && typeof resize.remove === 'function') resize.remove()
    }
  }, [apply, measure])

  const onLayout = useCallback(
    (event) => {
      const layout = event && event.nativeEvent ? event.nativeEvent.layout : null
      const height = layout && typeof layout.height === 'number' ? layout.height : null
      const before = lastHeight.current
      const own = pending.current
      lastHeight.current = height
      pending.current = 0
      // Корень вырос на свой же отступ — хост его высоту не ограничивает; пересчёт кормил бы отступ высотой.
      if (own > 0 && before !== null && height !== null && Math.abs(height - before - own) < 1) return
      if (keyboard.current) measure()
    },
    [measure],
  )

  return { ref: root, onLayout, style: shown > 0 ? { paddingBottom: shown } : null }
}

/**
 * Поле в фокусе и кнопка шага над клавиатурой: когда клавиатура поднялась, когда фокус перешёл в другое
 * поле и когда прокрутка сменила высоту (Android `adjustResize`), прокрутка сдвигается так, чтобы от
 * верха поля до низа кнопки всё было видно; не помещается — только поле. На iOS место под прокрутку
 * над клавиатурой даёт `automaticallyAdjustKeyboardInsets` прокрутки.
 *
 * Возвращает свойства прокрутки (`ref`, `onScroll`, `onLayout`), `ref` её содержимого, `keep(field,
 * button)` — ref обёрток поля и кнопки, вызывается из `onFocus` поля (кнопки ещё нет — держится поле), и
 * `relayout` — для `onLayout` содержимого: оно выросло (ошибка под полем, новая кнопка) — сдвиг ещё раз.
 */
export function useKeepInView() {
  const scroll = useRef(null)
  const content = useRef(null)
  const offset = useRef(0)
  const keyboardTop = useRef(null)
  const target = useRef(null)

  const keep = useCallback(() => {
    const goal = target.current
    const view = scroll.current
    const inner = content.current
    const top = keyboardTop.current
    if (!goal || !view || !inner || top === null || typeof view.measureInWindow !== 'function') return
    view.measureInWindow((x, y, width, height) => {
      const viewport = height - Math.max(0, y + height - top)
      measureIn(goal.field, inner, (fieldTop, fieldBottom) => {
        // Кнопки ещё нет на экране (появится по ходу ввода) — держится поле.
        const button = goal.button && goal.button.current ? goal.button : goal.field
        measureIn(button, inner, (buttonTop, buttonBottom) => {
          const next = keepInViewOffset({
            scrollY: offset.current,
            viewport,
            top: fieldTop,
            fieldBottom,
            bottom: Math.max(fieldBottom, buttonBottom),
            margin: PERSONALIZATION_SPACING.xl,
          })
          if (next !== null && typeof view.scrollTo === 'function') view.scrollTo({ y: next, animated: true })
        })
      })
    })
  }, [])

  useEffect(() => {
    // Экран открылся при уже поднятой клавиатуре (навигатор сменил экран, фокус перешёл в новое поле).
    if (Keyboard.isVisible && Keyboard.isVisible() && Keyboard.metrics) {
      const end = Keyboard.metrics()
      keyboardTop.current = end && typeof end.screenY === 'number' ? end.screenY : null
    }
    const show = Keyboard.addListener('keyboardDidShow', (event) => {
      const end = event && event.endCoordinates
      keyboardTop.current = end && typeof end.screenY === 'number' ? end.screenY : null
      keep()
    })
    const hide = Keyboard.addListener('keyboardDidHide', () => {
      keyboardTop.current = null
    })
    return () => {
      show.remove()
      hide.remove()
    }
  }, [keep])

  const focus = useCallback(
    (field, button) => {
      target.current = { field, button }
      keep()
    },
    [keep],
  )

  return {
    scrollProps: {
      ref: scroll,
      onScroll: (event) => {
        offset.current = event.nativeEvent.contentOffset.y
      },
      scrollEventThrottle: 16,
      onLayout: keep,
      keyboardShouldPersistTaps: 'handled',
      automaticallyAdjustKeyboardInsets: true,
    },
    contentRef: content,
    keep: focus,
    relayout: keep,
  }
}

function measureIn(ref, inner, done) {
  const node = ref && ref.current
  if (!node || typeof node.measureLayout !== 'function') return
  node.measureLayout(inner, (x, y, width, height) => done(y, y + height), () => {})
}

/**
 * Кнопка шага — Button LG primary на всю ширину. Состояния загрузки у кнопки кита нет: пока идёт
 * запрос, она выключена, без подписи, а по центру крутится Loader. `size="md"` — высота 40, Loader 24.
 */
export const BusyButton = React.forwardRef(function BusyButton({ label, size = 'lg', disabled, busy, onPress }, ref) {
  return (
    <View ref={ref} collapsable={false} style={styles.busy}>
      <Button
        label={busy ? undefined : label}
        size={size}
        view="primary"
        disabled={disabled || busy}
        onPress={onPress}
        accessibilityLabel={label}
        accessibilityState={{ disabled: !!(disabled || busy), busy: !!busy }}
        style={styles.busyButton}
      />
      {busy ? (
        <View pointerEvents="none" style={styles.busyLoader}>
          <Loader size={size === 'md' ? LOADER_MD : LOADER} style={styles.loaderBox} />
        </View>
      ) : null}
    </View>
  )
})

/**
 * Цвет иконки `check-rosette` на шаге кода и на успехе регистрации — Semantic/Success, тот же токен,
 * что у отметки подтверждённого значения на экране личных данных; у всех платформ одинаково.
 */
export function authIconColor(colors) {
  return colors.semanticSuccess
}

/** Подпись хоста под шагом: SM Default Text/Hint по центру. */
export function AuthNote({ text }) {
  const theme = usePersonalizationTheme()
  if (typeof text !== 'string' || !text) return null
  return <Text style={[theme.typography.smDefault, styles.note, { color: theme.colors.textHint }]}>{text}</Text>
}

/**
 * Шаг «код» экранов входа и регистрации. Источник: Figma, PersonalAccount — «Registration» (678:20330),
 * «Submit code» (678:20467), «Code error» (678:20547), «Code fill» (679:23558). Сверху вниз, всё по
 * центру и с шагом 16: иконка `check-rosette` 80 (Semantic/Success), текст LG Default 18/28 Text/Secondary
 * о том, куда ушёл код, поле кода (ошибка «Wrong code» — в 16 под ячейками), «Confirm» LG primary 48 на
 * всю ширину и строка повтора высотой 28 — «Resend code in N s» LG Default Text/Hint, после отсчёта —
 * ссылка «Send the code again» LG Default Brand/Primary (пока запрос идёт — Text/Hint, неактивна).
 *
 * Шаг смонтирован — код уже ушёл: отсчёт с 30 секунд. На нуле — «Send the code again»: снова `sendCode`,
 * ушёл — отсчёт заново, поле пустое. «Confirm» активна, когда код набран; последняя цифра отправляет код
 * сразу. Пока идёт проверка, кнопка с загрузчиком, поле выключено. Ответ: `ok` — `onOk`, `wrongCode` —
 * ошибка поля, `error` — `onFailure(result)` и пустое поле. Ответ, пришедший после ухода с шага или с
 * экрана (шаг размонтирован), не читается.
 *
 * Фокус (и клавиатура) — только на показанном экране (`active`): ответ, пришедший, пока хост накрыл экран
 * другим, меняет шаг, а фокус поле получает при следующем показе. Отсчёт идёт от часов (`Date.now()`), а
 * тикает только на показанном экране; показ снова — сразу верное число.
 *
 * `length` — цифр в коде (`codeLength` экрана; не число или меньше 1 — 6): поле с этим числом ячеек,
 * «Confirm» активна и проверка уходит, когда набрано ровно столько цифр; `fill` берёт столько же.
 *
 * ref: `fill(code)` — код, который подставил хост (SMS Retriever, User Consent), — то же, что ввод: цифры
 * встают в ячейки вместо набранного, целый код сразу уходит на проверку. Пока идёт проверка (поле
 * выключено) и после `ok` — ничего; тот же код ещё раз — не проверяется, как при вставке.
 *
 * После `ok` шаг заперт навсегда: поле, «Confirm» и ссылка повтора выключены, ни проверки, ни отправки
 * больше нет — пока хост уходит с экрана, второе нажатие ничего не делает, `onOk` — один раз. Шаг
 * остановлен: отсчёт стоит, поле теряет фокус, клавиатура уходит и при следующем показе не возвращается.
 *
 * Повтор и проверка не идут одновременно (одна занятость на двоих): пока идёт проверка, ссылка повтора
 * выключена; пока код уходит снова, «Confirm», ввод целого кода и `fill` проверку не отправляют. Поэтому
 * ответ повтора не может прийти ни во время проверки, ни после `ok`.
 */
export const AuthCodeStep = React.forwardRef(function AuthCodeStep(
  { active = true, length = AUTH_CODE_LENGTH, source, purpose, phone, form = null, phoneText, texts, onOk, onFailure, keep, renderIcon },
  ref,
) {
  const size = codeFieldLength(length)
  const theme = usePersonalizationTheme()
  const { colors } = theme
  const [code, setCode] = useState('')
  const [danger, setDanger] = useState(false)
  const [checking, setChecking] = useState(false)
  const [resending, setResending] = useState(false)
  // Код верный: шаг заперт (`done` — для отрисовки, `locked` — для нажатий в том же такте).
  const [done, setDone] = useState(false)
  const locked = useRef(false)
  const [resendAt, setResendAt] = useState(() => Date.now() + AUTH_RESEND_SECONDS * 1000)
  const [ticks, tick] = useReducer((count) => count + 1, 0)

  const alive = useRef(true)
  useEffect(() => {
    alive.current = true
    return () => {
      alive.current = false
    }
  }, [])

  // Отсчёт: перерисовка на каждой смене секунды, пока экран показан и код не принят; число — всегда от
  // часов. После `ok` отсчёт стоит на том числе, где его застал ответ.
  const stoppedAt = useRef(null)
  const left = resendSeconds(resendAt, stoppedAt.current === null ? Date.now() : stoppedAt.current)
  useEffect(() => {
    if (!active || done) return undefined
    const rest = resendAt - Date.now()
    if (rest <= 0) return undefined
    const timer = setTimeout(tick, rest % 1000 || 1000)
    return () => clearTimeout(timer)
  }, [resendAt, ticks, active, done])

  const field = useRef(null)
  // Фокус в поле — сейчас, если экран показан, иначе при следующем показе. Смонтирован скрытым — тоже.
  const shown = useRef(active)
  shown.current = active
  const [mountedShown] = useState(active)
  const focusLater = useRef(!active)
  const focusField = () => {
    if (shown.current) refocus(field)
    else focusLater.current = true
  }
  useEffect(() => {
    if (!active || !focusLater.current) return
    focusLater.current = false
    refocus(field)
  }, [active])

  const fieldBox = useRef(null)
  const buttonBox = useRef(null)
  const usable = !!source

  const busy = useRef(false)
  const checkingNow = useRef(false)
  const check = (value) => {
    if (!usable || busy.current || locked.current || value.length !== size) return
    busy.current = true
    checkingNow.current = true
    setChecking(true)
    setDanger(false)
    askAuthSource(() => source.checkCode(phone, value, purpose, form)).then((result) => {
      busy.current = false
      checkingNow.current = false
      if (!alive.current) return
      setChecking(false)
      if (result.type === 'ok') {
        locked.current = true
        stoppedAt.current = Date.now()
        setDone(true)
        // Шаг остановлен: ни фокуса, ни клавиатуры — и при следующем показе тоже.
        focusLater.current = false
        if (field.current) field.current.blur()
        onOk()
      } else if (result.type === 'wrongCode') {
        setDanger(true)
        focusField()
      } else {
        setCode('')
        onFailure(result)
        focusField()
      }
    })
  }

  const resend = () => {
    if (!usable || busy.current || locked.current) return
    busy.current = true
    setResending(true)
    askAuthSource(() => source.sendCode(phone, purpose), false).then((result) => {
      busy.current = false
      if (!alive.current) return
      setResending(false)
      if (result.type === 'ok') {
        setCode('')
        setDanger(false)
        setResendAt(Date.now() + AUTH_RESEND_SECONDS * 1000)
        focusField()
      } else {
        onFailure(result)
      }
    })
  }

  // Код от хоста — как ввод в поле: при выключенном поле его нет, целый — на проверку.
  const latestCode = useRef(code)
  latestCode.current = code
  useImperativeHandle(ref, () => ({
    fill: (text) => {
      if (locked.current || checkingNow.current) return
      const next = codeDigits(typeof text === 'string' ? text : '').slice(0, size)
      if (next === latestCode.current) return
      latestCode.current = next
      setCode(next)
      setDanger(false)
      if (next.length === size) check(next)
    },
  }))

  return (
    <View style={styles.step}>
      <View style={styles.icon}>{renderIcon ? renderIcon(PERSONALIZATION_ICONS.checkRosette, authIconColor(colors), ICON) : null}</View>
      <Text style={[theme.typography.lgDefault, styles.centered, { color: colors.textSecondary }]}>
        {formatAuthText(texts.codeSentFormat, phoneText)}
      </Text>
      <View ref={fieldBox} collapsable={false} style={styles.stretch}>
        <CodeField
          ref={field}
          value={code}
          length={size}
          onChangeText={(next) => {
            if (locked.current) return
            setCode(next)
            setDanger(false)
          }}
          onComplete={check}
          danger={danger}
          errorText={texts.wrongCodeText}
          disabled={checking || done}
          autoFocus={mountedShown}
          accessibilityLabel={texts.codeLabel}
          onFocus={() => keep && keep(fieldBox, buttonBox)}
        />
      </View>
      <BusyButton
        ref={buttonBox}
        label={texts.confirmText}
        disabled={!usable || code.length !== size || resending || done}
        busy={checking}
        onPress={() => check(code)}
      />
      {left > 0 ? (
        <Text accessibilityLiveRegion="none" style={[theme.typography.lgDefault, styles.centered, { color: colors.textHint }]}>
          {formatAuthText(texts.resendInFormat, left)}
        </Text>
      ) : (
        <ResendLink label={texts.resendText} disabled={!usable || resending || checking || done} onPress={resend} />
      )}
    </View>
  )
})

/**
 * Ссылка повтора: строка 28 по центру, LG Default Brand/Primary; неактивная — Text/Hint. Касание шире
 * строки на 10 сверху и снизу.
 */
function ResendLink({ label, disabled, onPress }) {
  const theme = usePersonalizationTheme()
  const { colors } = theme
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      hitSlop={RESEND_HIT_SLOP}
      style={({ pressed }) => [styles.resend, { opacity: pressed ? PRESSED_OPACITY : 1 }]}
    >
      <Text style={[theme.typography.lgDefault, styles.centered, { color: disabled ? colors.textHint : colors.brandPrimary }]}>{label}</Text>
    </Pressable>
  )
}

/** Фокус снова в поле, когда оно опять включено (после проверки). */
function refocus(field) {
  setTimeout(() => field.current && field.current.focus(), 0)
}

const ICON = 80
const LOADER = 32
const LOADER_MD = 24
const PRESSED_OPACITY = 0.6
const RESEND_HIT_SLOP = Object.freeze({ top: 10, bottom: 10, left: 8, right: 8 })

const styles = StyleSheet.create({
  step: { alignItems: 'center', gap: PERSONALIZATION_SPACING.xl },
  icon: { width: ICON, height: ICON },
  centered: { alignSelf: 'stretch', textAlign: 'center' },
  stretch: { alignSelf: 'stretch' },
  resend: { alignSelf: 'center' },
  busy: { alignSelf: 'stretch' },
  busyButton: { alignSelf: 'stretch' },
  busyLoader: { ...StyleSheet.absoluteFillObject, alignItems: 'center', justifyContent: 'center' },
  loaderBox: { paddingVertical: 0 },
  note: { marginTop: PERSONALIZATION_SPACING.xl3, textAlign: 'center', paddingHorizontal: PERSONALIZATION_SPACING.paddingX },
})
