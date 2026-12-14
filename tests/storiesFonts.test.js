import {
  STORY_TEXT_V3_FONT_SIZE,
  slideTextBlocks,
  storyFontFamilyName,
  storyTextBlockProps,
  storyV3FontSize,
} from '../components/design-system/storySupport'
import {
  rememberStoryFont,
  resetStoryFonts,
  storyFontAvailable,
  storyFontForType,
  storyFontMissing,
} from '../components/design-system/storyFonts'

// Шрифт проекта и кегль текст-блока сторис v3 (DEV-4947, `stories-text-block` JS SDK): разбор
// `font_family` / `font_size`, итог замера шрифта и одно предупреждение на имя. Слайд целиком —
// app/__tests__/storiesFonts.test.tsx.

describe('font_size 8–96', () => {
  test('any integer of the range; out of it — the nearest bound; none — the kit body text', () => {
    expect(storyV3FontSize('17')).toBe(17)
    expect(storyV3FontSize(96)).toBe(96)
    expect(storyV3FontSize('8')).toBe(8)
    expect(storyV3FontSize('120')).toBe(96)
    expect(storyV3FontSize('5')).toBe(8)
    expect(storyV3FontSize('17.6')).toBe(18)
    expect(storyV3FontSize(undefined)).toBe(STORY_TEXT_V3_FONT_SIZE)
    expect(storyV3FontSize('abc')).toBe(STORY_TEXT_V3_FONT_SIZE)
    expect(storyV3FontSize('0')).toBe(STORY_TEXT_V3_FONT_SIZE)
  })

  test('sizes that were not in the old list reach the block; the old feed keeps its sizes as they are', () => {
    for (const size of [9, 13, 17, 40, 64, 96]) {
      expect(storyTextBlockProps({ text_input: 'Hi', font_size: String(size) }, true).fontSize).toBe(size)
    }
    expect(storyTextBlockProps({ text_input: 'Hi', font_size: 120 }).fontSize).toBe(120)
  })
})

describe('font_family', () => {
  test('the name as the JS SDK takes it: without quotes and backslashes, trimmed', () => {
    expect(storyFontFamilyName('Tele2 Sans')).toBe('Tele2 Sans')
    expect(storyFontFamilyName('  Tele2_Sans-Bold.v2 ')).toBe('Tele2_Sans-Bold.v2')
    expect(storyFontFamilyName('"Bad\\\\Name\'')).toBe('BadName')
    expect(storyFontFamilyName('')).toBeUndefined()
    expect(storyFontFamilyName(' " ')).toBeUndefined()
    expect(storyFontFamilyName(5)).toBeUndefined()
  })

  test('v3 text blocks carry the name and the base family; the old feed has no project font', () => {
    const element = { type: 'text_block', text_input: 'Hi', font_family: 'Tele2 Sans', font_type: 'serif', font_size: '17' }
    expect(storyTextBlockProps(element, true)).toMatchObject({ fontFamily: 'Tele2 Sans', fontType: 'serif', fontSize: 17 })
    expect(storyTextBlockProps(element).fontFamily).toBeUndefined()
    expect(storyTextBlockProps({ text_input: 'Hi', font_type: 'serif' }, true).fontFamily).toBeUndefined()
    expect(slideTextBlocks({ type: 'image', elements: [element] }, true)[0]).toMatchObject({ fontFamily: 'Tele2 Sans' })
  })
})

describe('font availability', () => {
  let warn
  beforeEach(() => {
    resetStoryFonts()
    warn = jest.spyOn(console, 'warn').mockImplementation(() => {})
  })
  afterEach(() => warn.mockRestore())

  test('the same width as the system font — the font is missing', () => {
    expect(storyFontMissing(400, 400)).toBe(true)
    expect(storyFontMissing(400.2, 400)).toBe(true)
    expect(storyFontMissing(412, 400)).toBe(false)
  })

  test('one warning per missing name, none for a present font', () => {
    expect(storyFontAvailable('Tele2 Sans')).toBeUndefined()
    rememberStoryFont('Tele2 Sans', false)
    rememberStoryFont('Tele2 Sans', false)
    expect(storyFontAvailable('Tele2 Sans')).toBe(false)
    expect(warn).toHaveBeenCalledTimes(1)
    expect(warn.mock.calls[0][0]).toContain('"Tele2 Sans"')
    rememberStoryFont('Brand Serif', true)
    expect(storyFontAvailable('Brand Serif')).toBe(true)
    expect(warn).toHaveBeenCalledTimes(1)
    rememberStoryFont('Other', false)
    expect(warn).toHaveBeenCalledTimes(2)
  })

  test('a miss is not for good: the app registers the font later, the next probe finds it; found stays found', () => {
    rememberStoryFont('Late Sans', false)
    expect(storyFontAvailable('Late Sans')).toBe(false)
    rememberStoryFont('Late Sans', true)
    expect(storyFontAvailable('Late Sans')).toBe(true)
    rememberStoryFont('Late Sans', false)
    expect(storyFontAvailable('Late Sans')).toBe(true)
    rememberStoryFont('Late Sans', true)
    expect(warn).toHaveBeenCalledTimes(1)
  })

  test('the base family of font_type: serif, monospace, the theme font otherwise', () => {
    // Jest — iOS.
    expect(storyFontForType('serif')).toBe('Georgia')
    expect(storyFontForType('monospace')).toBe('Courier')
    expect(storyFontForType('monospaced')).toBe('Courier')
    expect(storyFontForType('sans-serif')).toBeUndefined()
    expect(storyFontForType(undefined)).toBeUndefined()
  })
})
