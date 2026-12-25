import React, { forwardRef, useImperativeHandle, useRef, useState } from 'react'
import { View, ScrollView, StyleSheet } from 'react-native'
import { usePersonalizationTheme } from '../../theme/personalization-theme'
import { PERSONALIZATION_ICONS } from '../../constants/icons.constants'
import { PERSONALIZATION_SPACING } from '../../constants/spacing.constants'
import PageTitle from '../design-system/PageTitle'
import InputField from '../design-system/InputField'
import CheckboxWithLabel from '../design-system/CheckboxWithLabel'
import State from '../design-system/State'
import ToastPresenter from '../design-system/ToastPresenter'
import {
  AuthCodeStep,
  AuthNote,
  BusyButton,
  NO_INSETS,
  authIconColor,
  useAuthScreen,
  useKeepInView,
  useKeyboardRoom,
  useMissingSourceWarning,
  useStepBack,
} from './AuthParts'
import {
  REGISTRATION_SCREEN_NAME,
  askAuthSource,
  isAuthSource,
  registrationErrors,
  registrationForm,
  registrationTexts,
  shownPhone,
} from './authSupport'

const NO_ERRORS = Object.freeze({})

/**
 * RegistrationScreen — регистрация покупателя: анкета, SMS-код и успех. Макет Figma PersonalAccount /
 * «Registration / Form» (651:8252), «Registration / Form error» (665:15879), шаг кода «Registration»
 * (678:20330) и «Registration / Success» (730:12511); собран из готового: PageTitle, InputField,
 * CheckboxWithLabel, Button, CodeField, State, ToastPresenter.
 *
 * Анкета: «Name», «Phone» (телефонная клавиатура), «E-mail» (необязательный), согласие на обработку данных
 * (обязательное: без него «Sign up» неактивна) и рассылки (по желанию), «Sign up». По «Sign up» —
 * проверка: пустое имя — «Enter your name», телефон — `validatePhone` хоста или «пусто / не пусто», e-mail
 * — только если введён (`x@y.z`, иначе «Enter a valid e-mail»). Ошибки — под полями (Danger и Message, как
 * «Form error»), снимаются правкой поля. «Next» клавиатуры ведёт Name → Phone → E-mail, клавиатура не
 * прячется; «Done» у E-mail её закрывает. Подписи чекбоксов заменяемые; ссылки в подписи чекбокс кита не
 * умеет.
 *
 * Потом `source.sendCode(phone, 'registration')`, шаг кода (общий со входом) — `checkCode(phone, code,
 * 'registration', form)`: анкета идёт хосту вместе с кодом. После `ok` — успех: `check-rosette` 80
 * (Semantic/Success, как на шаге кода), «You are registered» и «Continue» → `onRegistered(form)`: `{ name,
 * phone, email (null — не введён), newsletter }`, без пробелов по краям. В макете успеха («Registration /
 * Success») только иконка; текст и «Continue» — наши: без кнопки с успеха не уйти.
 *
 * «Назад» на шаге кода (стрелка и системная кнопка Android через `BackHandler`, пока экран `active`) — к
 * анкете; на успехе системная кнопка — «Continue» (без `onRegistered` она остаётся хосту). На анкете
 * стрелка — `onBack` хоста. «Continue» срабатывает один раз на экран: после него и кнопка, и «назад»
 * (системная кнопка, `goBack()`) взяты и ничего не делают — хост уже уводит с экрана, второго
 * `onRegistered` и второго ухода нет. Свайп назад iOS и своё «назад» хоста — у его навигатора: хост сначала зовёт
 * `ref.current.goBack()` — `true`, если экран сделал шаг сам (с кода к анкете; на успехе — «Continue»),
 * `false` — уходить с экрана хосту. `ref.current.fillCode(code)` — код, который хост получил сам, на шаге
 * кода — как ввод (целый — на проверку с анкетой), на анкете и на успехе — ничего.
 *
 * Остальное — как у LoginScreen: коды только от хоста, ошибка — тост сверху и `onError`, поздние ответы
 * не читаются, без источника кнопка неактивна и одно предупреждение в лог, `noteText` под шагом, цифр в
 * коде — `codeLength` (по умолчанию 6), код экрана `registration` на каждый показ, клавиатура не закрывает
 * поле в фокусе и кнопку.
 *
 * @param {object} props см. PersonalizationRegistrationScreenProps в ui.d.ts
 * @param {object} ref `goBack()` — см. PersonalizationAuthScreenHandle в ui.d.ts
 */
function RegistrationScreen(
  {
    sdk,
    shopId,
    screenName = REGISTRATION_SCREEN_NAME,
    active = true,
    source,
    onRegistered,
    onBack,
    onError,
    validatePhone,
    formatPhone,
    codeLength,
    noteText,
    renderIcon,
    style,
    ...rest
  },
  ref,
) {
  const { colors } = usePersonalizationTheme()
  const texts = registrationTexts(rest)
  const { alive, toast, fail } = useAuthScreen({ sdk, shopId, screenName, active, onError, errorText: texts.errorText, tag: 'Registration' })
  const usable = isAuthSource(source)
  useMissingSourceWarning(usable, 'Registration')
  const keeper = useKeepInView()
  const room = useKeyboardRoom()

  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')
  const [consent, setConsent] = useState(false)
  const [newsletter, setNewsletter] = useState(false)
  const [errors, setErrors] = useState(NO_ERRORS)
  const [sending, setSending] = useState(false)
  // Шаг кода — у анкеты, с которой код ушёл; новый уход — новый шаг. Успех — анкета после `ok`.
  const [sent, setSent] = useState(null)
  const [registered, setRegistered] = useState(null)
  const run = useRef(0)

  const signUp = () => {
    if (!usable || !consent || sending) return
    const found = registrationErrors({ name, phone, email }, { validatePhone, texts })
    setErrors(Object.keys(found).length > 0 ? found : NO_ERRORS)
    if (found.name || found.phone || found.email) return
    const form = registrationForm({ name, phone, email, newsletter })
    const current = ++run.current
    setSending(true)
    askAuthSource(() => source.sendCode(form.phone, 'registration'), false).then((result) => {
      if (!alive.current || current !== run.current) return
      setSending(false)
      if (result.type === 'ok') setSent({ form, key: current })
      else fail(result)
    })
  }

  // «Continue» — один раз на экран: второе нажатие, «назад» и `goBack()` после него ничего не делают.
  const finished = useRef(false)
  const finish = () => {
    if (finished.current || !registered || typeof onRegistered !== 'function') return
    finished.current = true
    onRegistered(registered)
  }
  // Шаг назад хоста (`goBack`) читает шаг сейчас, а не с последней отрисовки: два вызова подряд — один шаг.
  const codeStep = useRef(null)
  const onCode = useRef(false)
  onCode.current = sent !== null && registered === null
  const backToForm = () => {
    onCode.current = false
    setSent(null)
  }
  useStepBack(active && sent !== null && registered === null, backToForm)
  useStepBack(active && registered !== null && (typeof onRegistered === 'function' || finished.current), finish)
  useImperativeHandle(ref, () => ({
    goBack: () => {
      if (registered !== null) {
        if (finished.current) return true
        if (typeof onRegistered !== 'function') return false
        finish()
        return true
      }
      if (!onCode.current) return false
      backToForm()
      return true
    },
    fillCode: (code) => {
      if (codeStep.current) codeStep.current.fill(code)
    },
  }))

  const edit = (key, setter) => (text) => {
    setter(text)
    if (errors[key]) setErrors((current) => ({ ...current, [key]: undefined }))
  }

  const boxes = { name: useRef(null), phone: useRef(null), email: useRef(null), button: useRef(null) }
  const inputs = { name: useRef(null), phone: useRef(null), email: useRef(null) }
  // «Next» — фокус в следующее поле анкеты, клавиатура остаётся.
  const next = (key) => ({
    returnKeyType: 'next',
    submitBehavior: 'submit',
    onSubmitEditing: () => inputs[key].current && inputs[key].current.focus(),
  })
  const field = (key, label, value, setter, input) => (
    <View ref={boxes[key]} collapsable={false}>
      <InputField
        ref={inputs[key]}
        type="input"
        size="lg"
        label={label}
        value={value}
        message={errors[key] || undefined}
        danger={!!errors[key]}
        onChangeText={edit(key, setter)}
        onFocus={() => keeper.keep(boxes[key], boxes.button)}
        {...input}
      />
    </View>
  )

  let body
  let back = onBack
  if (registered) {
    body = (
      <State
        icon={PERSONALIZATION_ICONS.checkRosette}
        view="success"
        title={texts.successText}
        actionText={onRegistered ? texts.continueText : undefined}
        onAction={finish}
        renderIcon={renderIcon ? (svg, _color, size) => renderIcon(svg, authIconColor(colors), size) : undefined}
        style={styles.success}
      />
    )
    back = undefined
  } else if (sent) {
    body = (
      <AuthCodeStep
        key={sent.key}
        ref={codeStep}
        active={active}
        source={usable ? source : null}
        purpose="registration"
        length={codeLength}
        phone={sent.form.phone}
        form={sent.form}
        phoneText={shownPhone(sent.form.phone, formatPhone)}
        texts={texts}
        onOk={() => setRegistered(sent.form)}
        onFailure={fail}
        keep={keeper.keep}
        renderIcon={renderIcon}
      />
    )
    back = backToForm
  } else {
    body = (
      <View style={styles.form}>
        {field('name', texts.nameLabel, name, setName, {
          placeholder: texts.namePlaceholder || undefined,
          autoComplete: 'name',
          textContentType: 'name',
          autoCapitalize: 'words',
          ...next('phone'),
        })}
        {field('phone', texts.phoneLabel, phone, setPhone, {
          placeholder: texts.phonePlaceholder || undefined,
          keyboardType: 'phone-pad',
          autoComplete: 'tel',
          textContentType: 'telephoneNumber',
          ...next('email'),
        })}
        {field('email', texts.emailLabel, email, setEmail, {
          placeholder: texts.emailPlaceholder || undefined,
          keyboardType: 'email-address',
          autoComplete: 'email',
          textContentType: 'emailAddress',
          autoCapitalize: 'none',
          autoCorrect: false,
          returnKeyType: 'done',
        })}
        <View style={styles.checks}>
          <CheckboxWithLabel label={texts.consentText} state={consent ? 'checked' : 'unchecked'} onChange={(next) => setConsent(next === 'checked')} />
          <CheckboxWithLabel label={texts.newsletterText} state={newsletter ? 'checked' : 'unchecked'} onChange={(next) => setNewsletter(next === 'checked')} />
        </View>
        <BusyButton ref={boxes.button} label={texts.signUpText} disabled={!usable || !consent} busy={sending} onPress={signUp} />
      </View>
    )
  }

  return (
    <View ref={room.ref} onLayout={room.onLayout} collapsable={false} style={[styles.screen, { backgroundColor: colors.backgroundGeneric }, style, room.style]}>
      <ScrollView {...keeper.scrollProps} contentContainerStyle={styles.content}>
        <View ref={keeper.contentRef} collapsable={false} style={[styles.inner, registered ? styles.fill : null]}>
          <PageTitle title={texts.title} onBack={back} backLabel={texts.backLabel} renderIcon={renderIcon} style={styles.title} />
          <View style={[styles.body, registered ? styles.fill : sent ? styles.codeBody : styles.formBody]}>{body}</View>
          {registered ? null : <AuthNote text={noteText} />}
        </View>
      </ScrollView>
      <ToastPresenter ref={toast} insets={NO_INSETS} />
    </View>
  )
}

export default forwardRef(RegistrationScreen)

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { flexGrow: 1 },
  inner: { paddingBottom: PERSONALIZATION_SPACING.xl3 },
  fill: { flexGrow: 1 },
  title: { paddingHorizontal: PERSONALIZATION_SPACING.paddingX },
  body: { paddingHorizontal: PERSONALIZATION_SPACING.paddingX },
  // Шаг кода — в 16 под заголовком (иконка, как в макете), анкета — в 24.
  codeBody: { paddingTop: PERSONALIZATION_SPACING.xl },
  formBody: { paddingTop: PERSONALIZATION_SPACING.xl3 },
  form: { gap: PERSONALIZATION_SPACING.xl3 },
  checks: { gap: PERSONALIZATION_SPACING.xl },
  // Успех — по центру остатка экрана.
  success: { flexGrow: 1 },
})
