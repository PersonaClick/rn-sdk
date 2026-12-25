import React, { forwardRef, useImperativeHandle, useRef, useState } from 'react'
import { View, ScrollView, StyleSheet } from 'react-native'
import { usePersonalizationTheme } from '../../theme/personalization-theme'
import { PERSONALIZATION_SPACING } from '../../constants/spacing.constants'
import PageTitle from '../design-system/PageTitle'
import InputField from '../design-system/InputField'
import Link from '../design-system/Link'
import ToastPresenter from '../design-system/ToastPresenter'
import { AuthCodeStep, AuthNote, BusyButton, NO_INSETS, useAuthScreen, useKeepInView, useKeyboardRoom, useMissingSourceWarning, useStepBack } from './AuthParts'
import { LOGIN_SCREEN_NAME, askAuthSource, isAuthSource, loginTexts, phoneError, shownPhone } from './authSupport'

/**
 * LoginScreen — вход покупателя по телефону и SMS-коду. Макет Figma PersonalAccount / «Login / Form»
 * (651:8250, «Form fill» 679:23466) и шаг кода «Registration» (678:20330); собран из готового: PageTitle,
 * InputField, Button, Link, CodeField, ToastPresenter. Пароля и «Забыли пароль?» из макета нет: вход —
 * только по коду, как в приложении лояльности.
 *
 * Шаг «телефон»: заголовок «Log in», поле «Phone» (телефонная клавиатура, автозаполнение номера),
 * «Get code» и «Create an account» — только с `onRegister`. Телефон без пробелов по краям проверяет
 * `validatePhone` хоста (текст ошибки или `null`); без неё пустой — Danger «Enter your phone number».
 * Ошибка — под полем, снимается правкой. Потом `source.sendCode(phone, 'login')`: пока он идёт, кнопка с
 * загрузчиком, «Create an account» неактивна; ушёл — шаг «код» (`formatPhone(phone)` в тексте, по умолчанию телефон как есть); после
 * `ok` проверки — `onSignedIn(phone)`, один раз на экран. Экрана успеха у входа нет: после `ok` экран
 * закончен — шаг кода заперт (поле, «Confirm» и повтор выключены), «назад» (стрелка, системная кнопка,
 * `goBack()`) больше ничего не делает и хосту не уходит, пока хост уводит с экрана. Войти ещё раз — новый
 * экран.
 *
 * «Назад» на шаге кода (стрелка заголовка и системная кнопка Android через `BackHandler`, пока экран
 * `active`) возвращает к телефону; на шаге телефона стрелка — `onBack` хоста (без него стрелки нет), а
 * системная кнопка остаётся хосту. Свайп назад iOS и любое своё «назад» хоста — у его навигатора, кит их
 * не перехватывает: хост сначала зовёт `ref.current.goBack()` — `true`, если экран сам сделал шаг назад
 * (с кода к телефону), `false` — уходить с экрана хосту. Код, который хост получил сам (SMS Retriever,
 * User Consent), — `ref.current.fillCode(code)`: на шаге кода это то же, что ввод (целый код сразу на
 * проверку), на других шагах — ничего; колбэки поля кода экран держит сам.
 *
 * Коды — только от хоста (`source`): OTP лояльности требует секрет магазина, кит его не держит и сервер
 * PersonaClick сам не зовёт. Ответ `error` — тост сверху (`message`, без него `errorText`) и `onError`; ответ,
 * пришедший после ухода с шага или с экрана, не читается. Без источника экран показывает поле, кнопка
 * неактивна, в лог — одно предупреждение. `noteText` — подпись хоста мелким текстом под шагом. Цифр в
 * коде — `codeLength` (по умолчанию 6): столько ячеек у поля, «Confirm» и проверка — на всех набранных.
 *
 * Показ — монтирование и каждый переход `active` в `true`: `PersonalizationPopups.of(sdk).screenOpened(
 * screenName)` (`login` по умолчанию, `null` — не сообщать); без инстанса SDK экран работает. Клавиатура
 * не закрывает поле в фокусе и кнопку шага: прокрутка сдвигается сама; на Android, где окно рисуется от
 * края до края и клавиатура его не сжимает, экран, пока она открыта, оставляет под собой место на свою
 * часть под ней — до кнопки и подписи можно докрутить. Безопасную зону экран не держит — его рамкой
 * занимается хост.
 *
 * @param {object} props см. PersonalizationLoginScreenProps в ui.d.ts
 * @param {object} ref `goBack()` — см. PersonalizationAuthScreenHandle в ui.d.ts
 */
function LoginScreen(
  {
    sdk,
    shopId,
    screenName = LOGIN_SCREEN_NAME,
    active = true,
    source,
    onSignedIn,
    onRegister,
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
  const texts = loginTexts(rest)
  const { alive, toast, fail } = useAuthScreen({ sdk, shopId, screenName, active, onError, errorText: texts.errorText, tag: 'Login' })
  const usable = isAuthSource(source)
  useMissingSourceWarning(usable, 'Login')
  const keeper = useKeepInView()
  const room = useKeyboardRoom()

  // Шаг кода — у телефона, на который код ушёл; новый уход — новый шаг (отсчёт с начала).
  const [sent, setSent] = useState(null)
  const [phone, setPhone] = useState('')
  const [phoneMessage, setPhoneMessage] = useState(null)
  const [sending, setSending] = useState(false)
  const run = useRef(0)

  const getCode = () => {
    if (!usable || sending) return
    const value = phone.trim()
    const error = phoneError(value, validatePhone, texts.emptyPhoneText)
    setPhoneMessage(error)
    if (error) return
    const current = ++run.current
    setSending(true)
    askAuthSource(() => source.sendCode(value, 'login'), false).then((result) => {
      if (!alive.current || current !== run.current) return
      setSending(false)
      if (result.type === 'ok') setSent({ phone: value, key: current })
      else fail(result)
    })
  }

  // Шаг назад хоста (`goBack`) читает шаг сейчас, а не с последней отрисовки: два вызова подряд — один шаг.
  // После входа экран закончен: «назад» взято и ничего не делает.
  const signedIn = useRef(false)
  const codeStep = useRef(null)
  const onCode = useRef(false)
  onCode.current = sent !== null
  const backToPhone = () => {
    if (signedIn.current) return
    onCode.current = false
    setSent(null)
  }
  useStepBack(active && sent !== null, backToPhone)
  useImperativeHandle(ref, () => ({
    goBack: () => {
      if (signedIn.current) return true
      if (!onCode.current) return false
      backToPhone()
      return true
    },
    fillCode: (code) => {
      if (codeStep.current) codeStep.current.fill(code)
    },
  }))

  const phoneBox = useRef(null)
  const getCodeBox = useRef(null)

  let body
  if (sent) {
    body = (
      <AuthCodeStep
        key={sent.key}
        ref={codeStep}
        active={active}
        source={usable ? source : null}
        purpose="login"
        length={codeLength}
        phone={sent.phone}
        phoneText={shownPhone(sent.phone, formatPhone)}
        texts={texts}
        onOk={() => {
          if (signedIn.current) return
          signedIn.current = true
          if (onSignedIn) onSignedIn(sent.phone)
        }}
        onFailure={fail}
        keep={keeper.keep}
        renderIcon={renderIcon}
      />
    )
  } else {
    body = (
      <View style={styles.form}>
        <View ref={phoneBox} collapsable={false}>
          <InputField
            type="input"
            size="lg"
            label={texts.phoneLabel}
            placeholder={texts.phonePlaceholder || undefined}
            value={phone}
            message={phoneMessage || undefined}
            danger={!!phoneMessage}
            keyboardType="phone-pad"
            autoComplete="tel"
            textContentType="telephoneNumber"
            returnKeyType="done"
            onChangeText={(text) => {
              setPhone(text)
              setPhoneMessage(null)
            }}
            onSubmitEditing={getCode}
            onFocus={() => keeper.keep(phoneBox, getCodeBox)}
          />
        </View>
        <BusyButton ref={getCodeBox} label={texts.getCodeText} disabled={!usable} busy={sending} onPress={getCode} />
        {onRegister ? <Link label={texts.registerText} onPress={onRegister} disabled={sending} style={styles.link} /> : null}
      </View>
    )
  }

  return (
    <View ref={room.ref} onLayout={room.onLayout} collapsable={false} style={[styles.screen, { backgroundColor: colors.backgroundGeneric }, style, room.style]}>
      <ScrollView {...keeper.scrollProps} contentContainerStyle={styles.content}>
        <View ref={keeper.contentRef} collapsable={false} style={styles.inner}>
          <PageTitle
            title={texts.title}
            onBack={sent ? backToPhone : onBack}
            backLabel={texts.backLabel}
            renderIcon={renderIcon}
            style={styles.title}
          />
          <View style={[styles.body, sent ? styles.codeBody : styles.formBody]}>{body}</View>
          <AuthNote text={noteText} />
        </View>
      </ScrollView>
      <ToastPresenter ref={toast} insets={NO_INSETS} />
    </View>
  )
}

export default forwardRef(LoginScreen)

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { flexGrow: 1 },
  inner: { paddingBottom: PERSONALIZATION_SPACING.xl3 },
  title: { paddingHorizontal: PERSONALIZATION_SPACING.paddingX },
  body: { paddingHorizontal: PERSONALIZATION_SPACING.paddingX },
  // Шаг кода — в 16 под заголовком (иконка, как в макете), форма — в 24.
  codeBody: { paddingTop: PERSONALIZATION_SPACING.xl },
  formBody: { paddingTop: PERSONALIZATION_SPACING.xl3 },
  form: { gap: PERSONALIZATION_SPACING.xl3 },
  link: { alignSelf: 'center' },
})
