import React, { useEffect, useMemo, useRef, useState } from 'react'
import { View, ScrollView, Keyboard, StyleSheet } from 'react-native'
import { usePersonalizationTheme } from '../../theme/personalization-theme'
import { PERSONALIZATION_ICONS } from '../../constants/icons.constants'
import { PERSONALIZATION_SPACING } from '../../constants/spacing.constants'
import PageTitle from '../design-system/PageTitle'
import Avatar from '../design-system/Avatar'
import InputField from '../design-system/InputField'
import Button from '../design-system/Button'
import ToastPresenter from '../design-system/ToastPresenter'
import { BusyButton, NO_INSETS, useAuthScreen, useKeepInView, useKeyboardRoom } from './AuthParts'
import {
  PROFILE_FIELDS,
  PROFILE_SCREEN_NAME,
  askProfileSave,
  profileChanged,
  profileConfirmsEmail,
  profileEffectiveFields,
  profileErrorOf,
  profileErrors,
  profileFailureKind,
  profileFieldsOf,
  profileFormOf,
  profileInitials,
  profilePhoneUntouched,
  profileShownPhone,
  profileTexts,
  profileVerified,
} from './profileSupport'

const NO_ERRORS = Object.freeze({})
/** «Changes saved» и ошибка — сверху: внизу «Save». */
const TOAST_POSITION = 'top'

/**
 * ProfileEditScreen — персональные данные покупателя: аватар, имя, фамилия, телефон и e-mail, «Save».
 * Макет Figma PersonalAccount / Profile edit (670:19919); собран из готового: PageTitle, Avatar LG,
 * InputField MD с подписью, Button, ToastPresenter. Пароля нет: вход в ките — только по SMS-коду, поля
 * «Пароль» и «Изменить пароль» макета не рисуются.
 *
 * Данные — только от хоста: имя и телефон покупателя без секрета API не отдаёт, кит их не грузит.
 * `profile` — начальные значения полей (`firstName`, `lastName`, `phone`, `email`), `phoneVerified` и
 * `emailVerified` — подтверждены ли телефон и e-mail. Телефон в поле — `formatPhone` хоста, но телефон,
 * который покупатель не менял (в поле он, как его показал `formatPhone`, или как его дал хост), уходит в
 * `save`, `onSaved` и `validatePhone` ровно как его дал хост; «изменено» и галочка решаются так же. Новый
 * `profile` хоста (другие значения — не просто новый объект и не другой вывод `formatPhone`) заменяет поля
 * и сбрасывает правки покупателя: это явное действие хоста. Сменившийся `phoneVerified` или `emailVerified`
 * меняет только свой признак: поля, правки, ошибки и исходные остаются; сменился во время сохранения — после
 * `ok` признак хоста, а не тот, что вывел бы экран, сохранённое всё равно становится исходными. `formatPhone`, который стал
 * показывать иначе, меняет только нетронутый телефон. Тот же телефон, набранный в другом виде и равный
 * записи хоста после его нормализации, остаётся в поле как набран (без галочки), пока экран не откроют снова.
 *
 * Аватар 80 по центру: инициалы — правило карточки профиля (первые буквы имени и фамилии, по мере
 * ввода), картинка — `avatar.source`, как у карточки. Поля: «First name» (обязательное — «Enter your
 * name»), «Last name», «Phone» (пустой допустим; непустой проверяет `validatePhone` хоста, без неё —
 * любой), «E-mail» (необязательный, `x@y.z`). Ошибки — под полями, снимаются правкой поля; фокус — в
 * первое поле с ошибкой, прокрутка держит его и текст ошибки над клавиатурой. Галочка
 * `check-rosette-fill` Semantic/Success в конце телефона и e-mail — признак хоста, пока значение не
 * изменено. «Confirm e-mail» (Secondary MD на всю ширину под e-mail) — только с `onConfirmEmail`, у
 * верного непустого e-mail, который не подтверждён или изменён; API подтверждения e-mail у PersonaClick нет —
 * это действие хоста. «Next» клавиатуры ведёт First name → Last name → Phone → E-mail, «Done» у e-mail
 * её закрывает.
 *
 * Панель снизу закреплена: «Save» (Primary LG). Активна, только если что-то изменено (без пробелов по
 * краям) и есть `save` хоста. Нажатие: проверка полей — с ошибками ничего не уходит; иначе
 * `save(form)`: кнопка с загрузчиком, поля и «Confirm e-mail» выключены и правок не берут (и текста, что
 * клавиатура отдала после нажатия), второго вызова нет; у имени и фамилии автозамены нет. `ok` —
 * тост «Changes saved», сохранённое — новые исходные (кнопка снова неактивна; признаки подтверждения
 * остаются у неизменённых значений, признак, сменённый хостом во время сохранения, — его), `onSaved(form)`. `error(message)` — тост с сообщением (без него —
 * «Could not save the changes. Try again.») и `onError`; поля — как ввёл покупатель. Ответ, пришедший
 * после ухода с экрана (размонтирован), не читается. Хост дал новые данные, пока шло сохранение (например,
 * сам записал сохранённое до ответа), — тост и колбэки те же, а на экране остаются его данные. Колбэки
 * (`onSaved`, `onError`) и тексты — те, что у экрана к моменту ответа. Исключение колбэка хоста (и
 * `onConfirmEmail`) экран не ломает; текст ошибки хоста — только на экране, в лог — вид ошибки.
 *
 * С открытой клавиатурой поле в фокусе, текст ошибки под ним и «Confirm e-mail», что появился по ходу
 * ввода, прокручиваются над закреплённой панелью; на Android, где окно рисуется от края до края и не
 * сжимается клавиатурой (targetSdk 35+), экран сам оставляет снизу место под ней — «Save» стоит над
 * клавиатурой.
 *
 * «Назад» в заголовке — `onBack` хоста, без вопроса о несохранённом. Показ — монтирование и каждый
 * переход `active` в `true`: на каждый — `PersonalizationPopups.of(sdk).screenOpened(screenName)`
 * (`profile` по умолчанию, `null` — не сообщать). Инстанс SDK нужен только для этого: `sdk` явно, иначе
 * `shopId` через `awaitInstance` фасада. Безопасную зону экран не держит — её держит рамка хоста.
 *
 * @param {object} props см. PersonalizationProfileEditScreenProps в ui.d.ts
 */
export default function ProfileEditScreen({
  sdk,
  shopId,
  screenName = PROFILE_SCREEN_NAME,
  active = true,
  profile = null,
  phoneVerified = false,
  emailVerified = false,
  avatar,
  save: saveProfile,
  onSaved,
  onConfirmEmail,
  onBack,
  onError,
  validatePhone,
  formatPhone,
  renderIcon,
  style,
  ...rest
}) {
  const { colors } = usePersonalizationTheme()
  const texts = profileTexts(rest)
  const { alive, toast } = useAuthScreen({ sdk, shopId, screenName, active, onError, errorText: texts.saveErrorText, tag: 'Profile' })
  const keeper = useKeepInView()
  // Android от края до края: панель «Save» и конец прокрутки — над клавиатурой.
  const room = useKeyboardRoom()
  const usable = typeof saveProfile === 'function'
  useMissingSave(usable)

  // Данные хоста по значению и как их дал хост (телефон — до formatPhone): тот же профиль в новом объекте
  // (новая отрисовка хоста) и другой вывод formatPhone правок не трогают.
  const given = profileFieldsOf(profile)
  const givenVerified = { phone: phoneVerified === true, email: emailVerified === true }
  const givenKey = JSON.stringify([given.firstName, given.lastName, given.phone, given.email])
  // Признаки подтверждения — отдельно: сменившийся признак меняет только себя, поля, правки, ошибки и
  // исходные остаются (подтверждённый e-mail не стирает несохранённую фамилию).
  const givenMarksKey = JSON.stringify([givenVerified.phone, givenVerified.email])
  const [hostKey, setHostKey] = useState(givenKey)
  const [hostMarksKey, setHostMarksKey] = useState(givenMarksKey)
  // Исходные: значения хоста (телефон — как дал хост) и его признаки; после ok — сохранённая анкета.
  const [base, setBase] = useState(() => ({ form: given, verified: givenVerified }))
  const shownBasePhone = useMemo(() => profileShownPhone(base.form.phone, formatPhone), [base.form.phone, formatPhone])
  const [fields, setFields] = useState(() => ({ ...given, phone: shownBasePhone }))
  const [shownPhone, setShownPhone] = useState(shownBasePhone)
  const [errors, setErrors] = useState(NO_ERRORS)
  if (hostKey !== givenKey) {
    const shown = profileShownPhone(given.phone, formatPhone)
    setHostKey(givenKey)
    setHostMarksKey(givenMarksKey)
    setBase({ form: given, verified: givenVerified })
    setFields({ ...given, phone: shown })
    setShownPhone(shown)
    setErrors(NO_ERRORS)
  } else if (hostMarksKey !== givenMarksKey) {
    setHostMarksKey(givenMarksKey)
    setBase((current) => ({ ...current, verified: givenVerified }))
  } else if (shownPhone !== shownBasePhone) {
    // formatPhone показал телефон исходных иначе (пришёл позже, сменился): меняется только нетронутый телефон.
    setShownPhone(shownBasePhone)
    if (profilePhoneUntouched(fields.phone, base.form.phone, shownPhone)) setFields((current) => ({ ...current, phone: shownBasePhone }))
  }
  const latestHostKey = useRef(givenKey)
  latestHostKey.current = givenKey
  const latestMarks = useRef(givenVerified)
  latestMarks.current = givenVerified

  const [saving, setSaving] = useState(false)
  const busy = useRef(false)
  // Телефон, который покупатель не менял, — как дал хост: «изменено», галочка и анкета решаются по нему.
  const effective = profileEffectiveFields(fields, base.form.phone, shownBasePhone)
  const changed = profileChanged(base.form, effective)

  // Колбэки и тексты хоста — те, что есть к моменту ответа, а не нажатия.
  const latest = useRef(null)
  latest.current = { onSaved, onError, texts }
  const report = (result) => {
    try {
      if (latest.current.onError) latest.current.onError(profileErrorOf(result))
    } catch (e) {
      // Колбэк хоста не ломает экран.
    }
  }

  const save = () => {
    if (!usable || busy.current || !changed) return
    const form = profileFormOf(fields, base.form.phone, shownBasePhone)
    // validatePhone получает тот телефон, что уйдёт в save.
    const found = profileErrors({ ...fields, phone: form.phone }, { validatePhone, texts })
    if (Object.keys(found).length > 0) {
      setErrors(found)
      // Фокус — в первое поле с ошибкой, прокрутка доводит его до виду над клавиатурой.
      const first = PROFILE_FIELDS.find((key) => found[key])
      keeper.keep(boxes[first], boxes[first])
      const node = inputs[first].current
      if (node && typeof node.focus === 'function') node.focus()
      return
    }
    setErrors(NO_ERRORS)
    const startedFor = latestHostKey.current
    const startedMarks = latestMarks.current
    busy.current = true
    setSaving(true)
    Keyboard.dismiss()
    askProfileSave(() => saveProfile(form)).then((result) => {
      busy.current = false
      if (!alive.current) return
      setSaving(false)
      const { onSaved: saved, texts: shown } = latest.current
      if (result.type === 'ok') {
        // Хост дал новые данные, пока шло сохранение (например, сам записал сохранённое): на экране — они.
        if (latestHostKey.current === startedFor) {
          // Сохранённое — новые исходные; признак, который хост сменил, пока шло сохранение, — его.
          const marks = latestMarks.current
          setBase((previous) => ({
            form,
            verified: {
              phone: marks.phone !== startedMarks.phone ? marks.phone : previous.verified.phone && form.phone.trim() === previous.form.phone.trim(),
              email: marks.email !== startedMarks.email ? marks.email : previous.verified.email && form.email === previous.form.email.trim(),
            },
          }))
        }
        if (toast.current) toast.current.show(shown.savedText, TOAST_POSITION)
        try {
          if (typeof saved === 'function') saved(form)
        } catch (e) {
          // Колбэк хоста не ломает экран.
        }
      } else {
        // Текст хоста — на экран, в лог — только вид: в тексте могут быть телефон или e-mail.
        console.log('[Profile] save failed', profileFailureKind(result))
        if (toast.current) toast.current.show(typeof result.message === 'string' && result.message ? result.message : shown.saveErrorText, TOAST_POSITION)
        report(result)
      }
    })
  }

  const confirmEmail = () => {
    try {
      onConfirmEmail(fields.email.trim())
    } catch (e) {
      // Колбэк хоста не ломает экран.
    }
  }

  const edit = (key) => (text) => {
    // Пока идёт сохранение, поля правок не берут — и текст, что клавиатура отдала после нажатия (автозамена
    // при уходе фокуса на iOS).
    if (busy.current) return
    setFields((current) => ({ ...current, [key]: text }))
    if (errors[key]) setErrors((current) => ({ ...current, [key]: undefined }))
  }

  const boxes = { firstName: useRef(null), lastName: useRef(null), phone: useRef(null), email: useRef(null), confirm: useRef(null) }
  const inputs = { firstName: useRef(null), lastName: useRef(null), phone: useRef(null), email: useRef(null) }
  // «Next» — фокус в следующее поле, клавиатура остаётся.
  const next = (key) => ({
    returnKeyType: 'next',
    submitBehavior: 'submit',
    onSubmitEditing: () => inputs[key].current && inputs[key].current.focus(),
  })
  const badge = (verified) =>
    verified ? { iconEnd: PERSONALIZATION_ICONS.checkRosetteFill, iconEndColor: colors.semanticSuccess, iconEndLabel: texts.verifiedLabel } : null
  const confirms = profileConfirmsEmail({ onConfirmEmail, email: fields.email, baseline: base.form.email, verified: base.verified.email })
  const field = (key, label, input, below) => (
    <View ref={boxes[key]} collapsable={false}>
      <InputField
        ref={inputs[key]}
        type="input"
        size="md"
        label={label}
        value={fields[key]}
        message={errors[key] || undefined}
        danger={!!errors[key]}
        disabled={saving}
        onChangeText={edit(key)}
        onFocus={() => keeper.keep(boxes[key], below || boxes[key])}
        renderIcon={renderIcon}
        {...input}
      />
    </View>
  )

  return (
    <View ref={room.ref} onLayout={room.onLayout} collapsable={false} style={[styles.screen, { backgroundColor: colors.backgroundGeneric }, style, room.style]}>
      <ScrollView {...keeper.scrollProps} contentContainerStyle={styles.content}>
        {/* Содержимое выросло (ошибка под полем, «Confirm e-mail») — поле в фокусе снова над клавиатурой. */}
        <View ref={keeper.contentRef} collapsable={false} onLayout={keeper.relayout}>
          <PageTitle title={texts.title} onBack={onBack} backLabel={texts.backLabel} renderIcon={renderIcon} style={styles.title} />
          <View style={styles.body}>
            {/* Имя рядом скринридер прочитает сам. */}
            <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={styles.avatar}>
              <Avatar
                size="lg"
                initials={profileInitials(fields)}
                source={avatar && avatar.source ? avatar.source : undefined}
                view={avatar && avatar.view ? avatar.view : undefined}
              />
            </View>
            {field('firstName', texts.firstNameLabel, {
              placeholder: texts.firstNamePlaceholder || undefined,
              autoComplete: 'given-name',
              textContentType: 'givenName',
              autoCapitalize: 'words',
              autoCorrect: false,
              ...next('lastName'),
            })}
            {field('lastName', texts.lastNameLabel, {
              placeholder: texts.lastNamePlaceholder || undefined,
              autoComplete: 'family-name',
              textContentType: 'familyName',
              autoCapitalize: 'words',
              autoCorrect: false,
              ...next('phone'),
            })}
            {field('phone', texts.phoneLabel, {
              placeholder: texts.phonePlaceholder || undefined,
              keyboardType: 'phone-pad',
              autoComplete: 'tel',
              textContentType: 'telephoneNumber',
              ...badge(profileVerified(base.verified.phone, base.form.phone, effective.phone)),
              ...next('email'),
            })}
            {field(
              'email',
              texts.emailLabel,
              {
                placeholder: texts.emailPlaceholder || undefined,
                keyboardType: 'email-address',
                autoComplete: 'email',
                textContentType: 'emailAddress',
                autoCapitalize: 'none',
                autoCorrect: false,
                returnKeyType: 'done',
                ...badge(profileVerified(base.verified.email, base.form.email, fields.email)),
              },
              // «Confirm e-mail», что появится по ходу ввода, тоже держится над клавиатурой.
              boxes.confirm,
            )}
            {confirms ? (
              <View ref={boxes.confirm} collapsable={false}>
                <Button
                  label={texts.confirmEmailText}
                  size="md"
                  view="secondary"
                  disabled={saving}
                  onPress={confirmEmail}
                  style={styles.stretch}
                />
              </View>
            ) : null}
          </View>
        </View>
      </ScrollView>
      <View style={[styles.panel, { backgroundColor: colors.backgroundGeneric }]}>
        <BusyButton label={texts.saveText} disabled={!usable || !changed} busy={saving} onPress={save} />
      </View>
      {/* Последним в корне экрана: тост поверх всего, касаний не берёт. */}
      <ToastPresenter ref={toast} insets={NO_INSETS} />
    </View>
  )
}

/** Без обработчика сохранения «Save» неактивна, в лог — одно предупреждение. */
function useMissingSave(usable) {
  const warned = useRef(false)
  useEffect(() => {
    if (usable || warned.current) return
    warned.current = true
    console.warn('[Profile] no save: saving is the host\'s — pass `save` that returns PersonalizationProfileSaveResult')
  }, [usable])
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { flexGrow: 1 },
  title: { paddingHorizontal: PERSONALIZATION_SPACING.paddingX },
  // Аватар в 16 под заголовком, поля и кнопка — через 16, снизу до конца прокрутки — 16.
  body: { padding: PERSONALIZATION_SPACING.paddingX, gap: PERSONALIZATION_SPACING.gapY },
  avatar: { alignSelf: 'center' },
  stretch: { alignSelf: 'stretch' },
  // Под прокруткой, не поверх неё: 16 + Save 48 + 16 = 80.
  panel: { padding: PERSONALIZATION_SPACING.paddingX },
})
