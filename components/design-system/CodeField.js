import React, { forwardRef, useEffect, useImperativeHandle, useReducer, useRef, useState } from 'react'
import { View, Text, TextInput, Platform, StyleSheet } from 'react-native'
import { fontFor, usePersonalizationTheme } from '../../theme/personalization-theme'

/**
 * CodeField — поле кода подтверждения из SMS: по ячейке на цифру.
 *
 * Источник: Figma, страница PersonalAccount — «Registration» (678:20330), «Submit code» (678:20467),
 * «Code fill» (679:23558) и «Code error» (678:20547). Своего символа в секции Components у поля нет:
 * ячейки берут токены Input Field LG — фон Background/Input (у выключенного Background/Input Disabled),
 * рамка 1 Line/Input, у ячейки, куда пойдёт следующая цифра, пока поле в фокусе, — Line/Input Focus,
 * при ошибке — Semantic/Danger у всех; радиус Button LG (12, как у Input Field LG); цифра 2XL 24/36 по
 * центру, Text/Primary (у выключенного — Text/Hint); пустая ячейка — «_» тем же кеглем, Text/Hint, как в
 * макете. Ячейка 36 × 56, между ячейками 4; `length`, кратная 3, — группы по 3 с промежутком 16,
 * иначе одна группа. Ячейки стоят по центру; в узкой колонке они сужаются поровну. Под ячейками через 16 —
 * сообщение ошибки LG Default Semantic/Danger по центру.
 *
 * Ввод — одно поле поверх ячеек: цифровая клавиатура, код из SMS (`oneTimeCode` на iOS, `sms-otp` на
 * Android), вставка из буфера. Принимаются только цифры, лишнее отрезается. Вставка или автозаполнение,
 * где цифр не меньше `length`, — это весь код: он заменяет набранное. Каретка всегда в конце: она не
 * видна, выделение управляемое (`selection` в конце — RN возвращает туда каретку, которую сдвинули), а
 * цифра, набранная там, куда каретку всё же успели сдвинуть, встаёт в конец; стирание назад где угодно
 * убирает последнюю цифру. На Android каретка не скрыта, а прозрачна, как и маркеры выделения: скрытая
 * (`caretHidden`, setCursorVisible(false)) выключает у EditText вставку по долгому нажатию — в пустом
 * поле меню «Paste» не появилось бы.
 *
 * - `value` + `onChangeText` — как у поля кита: управляемое поле; без `value` поле держит код само.
 * - `onComplete(code)` — набраны все цифры: один раз на код (тот же код вставили ещё раз — не зовётся).
 * - `danger` — ошибка: ячейки в Danger и под ними `errorText` («Wrong code»). Снимается сама при
 *   следующем вводе (цифра или стирание); снова показывается, когда `danger` снова становится `true`.
 * - ref: `clear()` — пустое поле без ошибки (управляемому — `onChangeText('')`), `focus()`, `blur()`.
 *
 * Для скринридера поле одно — поле ввода с подписью `accessibilityLabel` («Confirmation code») и
 * значением, набранными цифрами; ячейки ему не видны, ошибка — живой текст под полем. Цифры звучат один
 * раз: на Android их читает сам EditText (его текст), а `accessibilityValue.text` RN дописал бы в
 * `contentDescription` к подписи (BaseViewManager.updateViewContentDescription) — и TalkBack прочёл бы
 * их дважды, поэтому там его нет; на iOS `accessibilityValue` ставится самому UITextField вместо его
 * текста (RCTTextInputComponentView.accessibilityElement) — те же цифры, один раз.
 *
 * @param {object} props см. PersonalizationCodeFieldProps в ui.d.ts
 */
function CodeField(
  {
    value,
    length = DEFAULT_LENGTH,
    disabled = false,
    autoFocus = false,
    danger = false,
    errorText = DEFAULT_ERROR_TEXT,
    onChangeText,
    onComplete,
    onFocus,
    onBlur,
    accessibilityLabel = DEFAULT_LABEL,
    style,
  },
  ref,
) {
  const theme = usePersonalizationTheme()
  const { colors } = theme
  const size = codeFieldLength(length)
  const controlled = typeof value === 'string'
  const [own, setOwn] = useState('')
  const code = codeDigits(controlled ? value : own).slice(0, size)
  const [focused, setFocused] = useState(false)
  // Перерисовка без смены кода: текст поля возвращается к набранному.
  const [, redraw] = useReducer((count) => count + 1, 0)

  // Ошибка видна, пока `danger` и после него не было ввода; новый `danger` показывает её снова.
  const [typedAfterError, setTypedAfterError] = useState(false)
  useEffect(() => {
    if (danger) setTypedAfterError(false)
  }, [danger])
  const showsError = danger && !typedAfterError && !disabled
  const message = typeof errorText === 'string' && errorText ? errorText : DEFAULT_ERROR_TEXT

  const latest = useRef(code)
  latest.current = code
  const handlers = useRef({ onChangeText, onComplete })
  handlers.current = { onChangeText, onComplete }

  const set = (next) => {
    if (!controlled) setOwn(next)
    if (handlers.current.onChangeText) handlers.current.onChangeText(next)
  }

  const input = useRef(null)
  useImperativeHandle(
    ref,
    () => ({
      focus: () => input.current && input.current.focus(),
      blur: () => input.current && input.current.blur(),
      clear: () => {
        setTypedAfterError(true)
        if (latest.current !== '') set('')
      },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [controlled],
  )

  const handleChange = (text) => {
    const previous = latest.current
    const next = codeFieldInput(previous, text, size)
    setTypedAfterError(true)
    if (next === previous) {
      // Лишняя цифра в полном поле или не цифра: текст поля возвращается к набранному.
      redraw()
      return
    }
    latest.current = next
    set(next)
    if (next.length === size && handlers.current.onComplete) handlers.current.onComplete(next)
  }

  const groups = codeFieldGroups(size)
  const border = (index) => {
    if (showsError) return colors.semanticDanger
    if (focused && !disabled && index === Math.min(code.length, size - 1)) return colors.lineInputFocus
    return colors.lineInput
  }
  const digit = [theme.typography.xl2Default, styles.digit, { fontFamily: fontFor(theme, '400') }]
  const digitColor = disabled ? colors.textHint : colors.textPrimary

  let index = 0
  return (
    <View style={[styles.root, style]}>
      <View style={styles.box}>
        <View style={styles.groups} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
          {groups.map((count, group) => (
            <View key={group} style={styles.group}>
              {Array.from({ length: count }, () => {
                const at = index++
                return (
                  <View
                    key={at}
                    testID={`code-cell-${at}`}
                    style={[
                      styles.cell,
                      {
                        borderRadius: theme.radius.buttonLg,
                        borderColor: border(at),
                        backgroundColor: disabled ? colors.backgroundInputDisabled : colors.backgroundInput,
                      },
                    ]}
                  >
                    {code[at] !== undefined ? (
                      <Text style={[digit, { color: digitColor }]}>{code[at]}</Text>
                    ) : (
                      <Text style={[digit, { color: colors.textHint }]}>{CODE_FIELD_PLACEHOLDER}</Text>
                    )}
                  </View>
                )
              })}
            </View>
          ))}
        </View>
        <TextInput
          ref={input}
          style={styles.input}
          value={code}
          onChangeText={handleChange}
          editable={!disabled}
          autoFocus={autoFocus}
          keyboardType="number-pad"
          textContentType="oneTimeCode"
          autoComplete={Platform.OS === 'android' ? 'sms-otp' : 'one-time-code'}
          importantForAutofill="yes"
          autoCorrect={false}
          caretHidden={Platform.OS !== 'android'}
          cursorColor={Platform.OS === 'android' ? 'transparent' : undefined}
          selectionHandleColor={Platform.OS === 'android' ? 'transparent' : undefined}
          selection={{ start: code.length, end: code.length }}
          accessibilityLabel={accessibilityLabel}
          accessibilityValue={Platform.OS === 'android' ? undefined : { text: code }}
          accessibilityState={{ disabled }}
          onFocus={() => {
            setFocused(true)
            if (onFocus) onFocus()
          }}
          onBlur={() => {
            setFocused(false)
            if (onBlur) onBlur()
          }}
        />
      </View>
      {showsError ? (
        <Text
          accessibilityLiveRegion="polite"
          style={[theme.typography.lgDefault, styles.message, { fontFamily: fontFor(theme, '400'), color: colors.semanticDanger }]}
        >
          {message}
        </Text>
      ) : null}
    </View>
  )
}

export default forwardRef(CodeField)

export const DEFAULT_LENGTH = 6
export const DEFAULT_ERROR_TEXT = 'Wrong code'
export const DEFAULT_LABEL = 'Confirmation code'
/** Пустая ячейка: «_» Text/Hint. */
export const CODE_FIELD_PLACEHOLDER = '_'

/** Ячейка 36 × 56, шаг ячеек 4, промежуток между группами 16, сообщение — через 16. */
export const CODE_FIELD_METRICS = Object.freeze({ cellWidth: 36, cellHeight: 56, cellGap: 4, groupGap: 16, messageGap: 16 })

/** Длина кода: целое не меньше 1; не число — 6. */
export function codeFieldLength(length) {
  return typeof length === 'number' && Number.isFinite(length) && length >= 1 ? Math.floor(length) : DEFAULT_LENGTH
}

/** Только цифры 0–9 строки. */
export function codeDigits(text) {
  return typeof text === 'string' ? text.replace(/[^0-9]/g, '') : ''
}

/** Группы ячеек: длина, кратная 3, — по 3; иначе одна группа. */
export function codeFieldGroups(length) {
  const size = codeFieldLength(length)
  if (size % 3 !== 0) return [size]
  return Array.from({ length: size / 3 }, () => 3)
}

/**
 * Код после ввода: `previous` — набранное, `text` — текст поля после ввода. Один знак, набранный не в
 * конце или стёртый где угодно (каретку сдвинули с конца), — как в конце: цифра дописывается, не цифра — ничего,
 * стирание убирает последнюю цифру. Дописанное в конец — только его цифры; дописано не меньше `length`
 * цифр — это весь код (вставка, код из SMS), он заменяет набранное. Иначе — цифры текста (автозаполнение
 * целого кода). Не длиннее `length`.
 */
export function codeFieldInput(previous, text, length) {
  const size = codeFieldLength(length)
  const before = codeDigits(previous).slice(0, size)
  const value = typeof text === 'string' ? text : ''
  const edit = singleEdit(before, value)
  if (edit === ERASED) return before.slice(0, -1)
  if (edit !== null) return /^[0-9]$/.test(edit) ? (before + edit).slice(0, size) : before
  if (value.length > before.length && value.startsWith(before)) {
    const added = codeDigits(value.slice(before.length))
    if (added.length >= size) return added.slice(0, size)
    return (before + added).slice(0, size)
  }
  return codeDigits(value).slice(0, size)
}

const ERASED = Symbol('erased')

/**
 * Один знак, вставленный в `before` не в конце, — сам знак; один стёртый где угодно — ERASED; иначе
 * `null` (ввод в конце — обычный ввод).
 */
function singleEdit(before, value) {
  if (Math.abs(value.length - before.length) !== 1) return null
  const shorter = Math.min(before.length, value.length)
  let at = 0
  while (at < shorter && before[at] === value[at]) at += 1
  if (value.length > before.length) return at < before.length && value.slice(at + 1) === before.slice(at) ? value[at] : null
  return before.slice(at + 1) === value.slice(at) ? ERASED : null
}

const styles = StyleSheet.create({
  root: { alignSelf: 'stretch', alignItems: 'center' },
  box: { alignSelf: 'stretch' },
  groups: { flexDirection: 'row', justifyContent: 'center', gap: CODE_FIELD_METRICS.groupGap },
  group: { flexDirection: 'row', flexShrink: 1, gap: CODE_FIELD_METRICS.cellGap },
  cell: {
    width: CODE_FIELD_METRICS.cellWidth,
    height: CODE_FIELD_METRICS.cellHeight,
    flexShrink: 1,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  digit: { textAlign: 'center' },
  // Поле ввода — над ячейками, невидимое: касание по ячейкам ставит в него фокус.
  input: { ...StyleSheet.absoluteFillObject, opacity: 0.01, color: 'transparent', fontSize: 1, padding: 0 },
  message: { marginTop: CODE_FIELD_METRICS.messageGap, alignSelf: 'stretch', textAlign: 'center' },
})
