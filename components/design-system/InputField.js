import React, { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react'
import { View, Text, TextInput, Keyboard, Pressable, StyleSheet, useWindowDimensions } from 'react-native'
import { fontFor, usePersonalizationTheme } from '../../theme/personalization-theme'
import { PERSONALIZATION_ICONS } from '../../constants/icons.constants'
import FieldLabel from './FieldLabel'
import FieldMessage from './FieldMessage'
import { canStepFieldNumber, parseFieldNumber, settleFieldNumber, stepFieldNumber } from './numberFieldSupport'

/**
 * InputField — поле ввода дизайн-системы.
 *
 * Источник: Figma Mobile SDK UI Kit, секция Input (167:3746), фрейм Input Field (205:10194).
 * Матрица: 3 размера x 5 состояний x 5 типов.
 *
 * Состояния из макета не задаются снаружи, а выводятся из самого поля: Default — пусто,
 * Filled — есть текст, Focus — поле в фокусе, Disabled — disabled. Ошибку (Danger) задаёт хост:
 * `danger` — рамка Semantic/Danger (и в фокусе), подпись и сообщение того же цвета. Выключенное
 * поле ошибки не показывает.
 *
 * Типы: search — лупа и крестик очистки, input — текст, select — строка со стрелкой (список
 * открывает хост), number — минус, значение по центру и плюс, password — скрытый ввод с глазом.
 * У number нажатие на кнопку зовёт `onChangeText` со следующим значением и `onNumberChange` с ним
 * же числом; шаг — `step`, границы — `min` и `max` (на границе кнопка выключена). Набранное руками
 * приводится к границам и отдаётся в `onNumberChange`, когда ввод закончен. У password глаз открывает и прячет текст: пока
 * текст открыт, иконка Text/Brand (в макете это состояние не нарисовано).
 *
 * `multiline` — многострочный ввод у типа input: не ниже двух с половиной строк, растёт до шести и
 * дальше прокручивается внутри; текст сверху, «ввод» переносит строку.
 *
 * `label` — подпись над полем (FieldLabel), `message` — сообщение под ним (FieldMessage), того же
 * размера. Если сообщение появляется по ходу ввода, у поля без подписи до этого передаётся пустая
 * строка: с `undefined` обёртки нет, и её появление пересоздало бы поле.
 *
 * Клавиатура и автозаполнение — хоста: `keyboardType`, `autoComplete`, `textContentType`, `autoCapitalize`,
 * `autoCorrect`, `returnKeyType`, `submitBehavior` уходят в поле как есть (у number клавиатура числовая, у
 * password — без заглавных и автозамены, если хост не задал своё); не заданные — как у поля до них.
 * `onFocus` — поле получило фокус. ref: `focus()` и `blur()` поля ввода — цепочка «Next» от поля к полю
 * (`returnKeyType="next"`, `submitBehavior="submit"`, чтобы клавиатура не пряталась, и `onSubmitEditing`,
 * который зовёт `focus()` следующего).
 *
 * `iconEnd` — иконка в конце поля типа input (не кнопка: касание ставит фокус в поле, как касание
 * самого поля): размер иконок поля, цвет `iconEndColor` (по умолчанию Text/Hint); с `iconEndLabel`
 * скринридер читает её картинкой с этой подписью, без него она скрыта от него. Так экран персональных данных ставит галочку «подтверждено» в телефон и e-mail.
 *
 * Иконки: React Native не рисует SVG сам, исходники отдаются через renderIcon
 * (например SvgXml из react-native-svg). Без него место под иконку сохраняется.
 *
 * @param {{ value?: string, placeholder?: string, size?: 'lg'|'md'|'sm',
 *           type?: 'search'|'input'|'select'|'number'|'password', disabled?: boolean,
 *           label?: string, message?: string, danger?: boolean, multiline?: boolean,
 *           min?: number, max?: number, step?: number, onNumberChange?: (value: number) => void,
 *           onChangeText?: (text: string) => void, onSubmitEditing?: Function,
 *           onClear?: Function, onSelectPress?: Function, onFocus?: Function, onBlur?: Function, autoFocus?: boolean,
 *           keyboardType?: string, autoComplete?: string, textContentType?: string, autoCapitalize?: string,
 *           autoCorrect?: boolean, returnKeyType?: string, submitBehavior?: string,
 *           clearLabel?: string, decrementLabel?: string, incrementLabel?: string,
 *           showPasswordLabel?: string, hidePasswordLabel?: string, accessibilityLabel?: string,
 *           iconEnd?: string, iconEndColor?: string, iconEndLabel?: string,
 *           renderIcon?: (svg: string, color: string, size: number) => React.ReactNode,
 *           style?: object }} props
 * @param {object} ref `focus()`, `blur()` — см. PersonalizationInputFieldHandle в ui.d.ts
 */
function InputField(
  {
    value = '',
    placeholder,
    size = 'lg',
    type = 'search',
    disabled = false,
    label,
    message,
    danger = false,
    multiline = false,
    min,
    max,
    step = 1,
    onNumberChange,
    onChangeText,
    onSubmitEditing,
    onClear,
    onSelectPress,
    onFocus,
    onBlur,
    autoFocus = false,
    keyboardType,
    autoComplete,
    textContentType,
    autoCapitalize,
    autoCorrect,
    returnKeyType,
    submitBehavior,
    clearLabel = 'Clear',
    decrementLabel = 'Decrease',
    incrementLabel = 'Increase',
    showPasswordLabel = 'Show password',
    hidePasswordLabel = 'Hide password',
    accessibilityLabel,
    iconEnd,
    iconEndColor,
    iconEndLabel,
    renderIcon,
    style,
  },
  ref,
) {
  const theme = usePersonalizationTheme()
  const { colors } = theme
  const metrics = INPUT_FIELD_SIZES[size] || INPUT_FIELD_SIZES.lg
  const [focused, setFocused] = useState(false)
  const [revealed, setRevealed] = useState(false)

  const filled = typeof value === 'string' && value.length > 0
  const paint = inputFieldColors(colors, { filled, focused, danger, disabled })
  const text = [metrics.text, styles.field, { fontFamily: fontFor(theme, '400'), color: paint.value }]
  const spoken = accessibilityLabel || label || undefined

  const number = type === 'number'
  const password = type === 'password'
  const select = type === 'select'
  const lines = multiline && type === 'input'
  const { fontScale } = useWindowDimensions()
  const limits = { min, max, step }
  const wrapped = label != null || message != null

  const emitNumber = (next) => {
    if (onChangeText) onChangeText(String(next))
    if (onNumberChange) onNumberChange(next)
  }

  /** Иконка-кнопка внутри поля: нарисована 32 или 24, касание — 44. */
  const iconButton = (svg, color, onPress, props) => (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      hitSlop={Math.max(0, (TOUCH_TARGET - metrics.iconSize) / 2)}
      style={{ width: metrics.iconSize, height: metrics.iconSize }}
      {...props}
    >
      {renderIcon ? renderIcon(svg, color, metrics.iconSize) : null}
    </Pressable>
  )

  const stepButton = (direction) => {
    const off = disabled || !canStepFieldNumber(value, direction, limits)
    return iconButton(
      direction < 0 ? PERSONALIZATION_ICONS.minusLarge : PERSONALIZATION_ICONS.plusLarge,
      off ? colors.textHint : colors.textSecondary,
      () => emitNumber(stepFieldNumber(value, direction, limits)),
      { disabled: off, accessibilityLabel: direction < 0 ? decrementLabel : incrementLabel },
    )
  }

  // Набранное руками число приводится к границам, когда ввод закончен: посреди ввода «1» из «12»
  // ещё может быть меньше минимума.
  const input = useRef(null)
  useImperativeHandle(ref, () => ({
    focus: () => input.current && input.current.focus(),
    blur: () => input.current && input.current.blur(),
  }))
  const typedFrom = useRef(value)
  const settle = () => {
    const settled = settleFieldNumber(value, limits)
    const typed = parseFieldNumber(value)
    if (settled !== null) emitNumber(settled)
    else if (onNumberChange && typed !== null && value !== typedFrom.current) onNumberChange(typed)
  }

  // «Назад» на Android прячет клавиатуру, не снимая фокус: ввод числа закончен и так.
  const typing = number && focused
  useEffect(() => {
    if (!typing) return undefined
    const subscription = Keyboard.addListener('keyboardDidHide', () => input.current?.blur())
    return () => subscription.remove()
  }, [typing])

  const body = (
    <View
      style={[
        styles.container,
        inputFieldPadding(type, metrics),
        {
          borderRadius: theme.radius[metrics.radius],
          backgroundColor: paint.background,
          borderColor: paint.border,
        },
        // У select тело лежит в Pressable, и стиль хоста (например flex: 1 в ряду) должен
        // попасть на обёртку: иначе она не растянется, а текст внутри схлопнется в ноль. С
        // подписью или сообщением обёртка — вся колонка.
        select || wrapped ? undefined : style,
      ]}
    >
      {type === 'search' ? (
        <View style={{ width: metrics.iconSize, height: metrics.iconSize }}>
          {renderIcon ? renderIcon(PERSONALIZATION_ICONS.magnifier, colors.textSecondary, metrics.iconSize) : null}
        </View>
      ) : null}
      {number ? stepButton(-1) : null}

      {select ? (
        <Text style={text} numberOfLines={1}>
          {filled ? value : placeholder}
        </Text>
      ) : (
        <TextInput
          ref={input}
          style={[...text, number ? styles.centered : null, lines ? [styles.lines, multilineHeights(metrics, fontScale)] : null]}
          multiline={lines}
          value={value}
          placeholder={placeholder}
          placeholderTextColor={colors.textHint}
          editable={!disabled}
          autoFocus={autoFocus}
          secureTextEntry={password && !(revealed && !disabled)}
          autoCapitalize={autoCapitalize ?? (password ? 'none' : undefined)}
          autoCorrect={autoCorrect ?? (password ? false : undefined)}
          keyboardType={number ? 'numeric' : keyboardType}
          autoComplete={autoComplete}
          textContentType={textContentType}
          accessibilityLabel={spoken}
          accessibilityState={{ disabled }}
          onChangeText={onChangeText}
          onSubmitEditing={onSubmitEditing}
          returnKeyType={lines ? undefined : returnKeyType ?? (type === 'search' ? 'search' : 'done')}
          submitBehavior={lines ? undefined : submitBehavior}
          onFocus={() => {
            typedFrom.current = value
            setFocused(true)
            if (onFocus) onFocus()
          }}
          onBlur={() => {
            setFocused(false)
            if (number && !disabled) settle()
            if (onBlur) onBlur()
          }}
        />
      )}

      {number ? stepButton(1) : null}
      {/* Касание иконки — фокус в поле, как касание самого поля; у выключенного поля — ничего. */}
      {type === 'input' && iconEnd ? (
        <Pressable
          onPress={disabled ? undefined : () => input.current && input.current.focus()}
          disabled={disabled}
          focusable={false}
          accessible={!!iconEndLabel}
          accessibilityRole={iconEndLabel ? 'image' : undefined}
          accessibilityLabel={iconEndLabel || undefined}
          accessibilityElementsHidden={!iconEndLabel}
          importantForAccessibility={iconEndLabel ? 'yes' : 'no-hide-descendants'}
          style={{ width: metrics.iconSize, height: metrics.iconSize }}
        >
          {renderIcon ? renderIcon(iconEnd, iconEndColor || colors.textHint, metrics.iconSize) : null}
        </Pressable>
      ) : null}
      {/* Крестик — это очистка, поэтому он появляется только когда есть что чистить. */}
      {type === 'search' && filled && !disabled
        ? iconButton(PERSONALIZATION_ICONS.cross, colors.textHint, onClear, { accessibilityLabel: clearLabel })
        : null}
      {password
        ? iconButton(
            PERSONALIZATION_ICONS.eyeSlash,
            revealed && !disabled ? colors.textBrand : colors.textHint,
            () => setRevealed((current) => !current),
            { disabled, accessibilityLabel: revealed && !disabled ? hidePasswordLabel : showPasswordLabel },
          )
        : null}
      {select ? (
        <View style={{ width: metrics.iconSize, height: metrics.iconSize }}>
          {renderIcon ? renderIcon(PERSONALIZATION_ICONS.angleDown, colors.textHint, metrics.iconSize) : null}
        </View>
      ) : null}
    </View>
  )

  // Select — не поле ввода: список открывает потребитель по нажатию на всю строку.
  const field = select ? (
    <Pressable
      onPress={disabled ? undefined : onSelectPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={spoken || placeholder}
      accessibilityValue={filled ? { text: value } : undefined}
      accessibilityState={{ disabled }}
      style={wrapped ? undefined : style}
    >
      {body}
    </Pressable>
  ) : (
    body
  )
  if (!wrapped) return field

  const state = disabled ? 'disabled' : danger ? 'danger' : 'default'
  return (
    <View style={style}>
      {label ? <FieldLabel label={label} size={size} state={state} /> : null}
      {field}
      {message ? <FieldMessage message={message} size={size} state={state} /> : null}
    </View>
  )
}

export default forwardRef(InputField)

/** Цвета поля из набора `colors` (уже под схему). Выключенное — без рамки ошибки и фокуса. */
export function inputFieldColors(colors, { filled = false, focused = false, danger = false, disabled = false } = {}) {
  let border = colors.lineInput
  if (!disabled && danger) border = colors.semanticDanger
  else if (!disabled && focused) border = colors.lineInputFocus
  return {
    background: disabled ? colors.backgroundInputDisabled : colors.backgroundInput,
    border,
    value: filled && !disabled ? colors.textPrimary : colors.textHint,
  }
}

/**
 * Отступы поля типа `type`. Рамка добавляется к размеру сверх отступов, поэтому отступ уменьшен
 * на её толщину: иначе поле выходит на 2px выше макета. Со стороны иконки отступ равен
 * вертикальному, со стороны текста — свой.
 */
export function inputFieldPadding(type, metrics) {
  const icon = metrics.paddingVertical - BORDER
  const text = metrics.paddingInput - BORDER
  const start = { input: text, password: text, select: metrics.paddingSelectStart - BORDER }[type] ?? icon
  const end = type === 'input' ? text : icon
  return { paddingTop: icon, paddingBottom: icon, paddingLeft: start, paddingRight: end }
}

/** Высота многострочного текста: от 2.5 строк до 6, с крупным шрифтом — крупнее. */
export function multilineHeights(metrics, fontScale = 1) {
  const line = metrics.text.lineHeight * (fontScale || 1)
  return { minHeight: line * 2.5, maxHeight: line * 6 }
}

const BORDER = 1
const TOUCH_TARGET = 44

export const INPUT_FIELD_SIZES = {
  // LG берёт кегль со ступени lg, а интерлиньяж со ступени xl: в макете 18/32,
  // тогда как ступень lg — это 18/28. SM так же смешан: 14/24 против 14/20.
  lg: {
    text: { fontSize: 18, lineHeight: 32, letterSpacing: 0, fontWeight: '400' },
    radius: 'buttonLg',
    paddingVertical: 12,
    paddingInput: 16,
    paddingSelectStart: 16,
    iconSize: 32,
  },
  md: {
    text: { fontSize: 16, lineHeight: 24, letterSpacing: 0, fontWeight: '400' },
    radius: 'buttonMd',
    paddingVertical: 8,
    paddingInput: 12,
    paddingSelectStart: 12,
    iconSize: 24,
  },
  sm: {
    text: { fontSize: 14, lineHeight: 24, letterSpacing: 0.05, fontWeight: '400' },
    radius: 'buttonSm',
    paddingVertical: 4,
    paddingInput: 12,
    paddingSelectStart: 8,
    iconSize: 24,
  },
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderWidth: BORDER,
  },
  field: { flex: 1, padding: 0 },
  centered: { textAlign: 'center' },
  lines: { textAlignVertical: 'top' },
})
