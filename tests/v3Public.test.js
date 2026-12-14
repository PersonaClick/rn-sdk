import fs from 'fs'
import path from 'path'
import { activeStoriesShow, attachStoriesShowHost } from '../components/widgets/storiesShow'

// API v3 публичен (DEV-4960): попапы v3 и сторис на API v3 (лента v3, «Поделиться», опросы,
// handleLink) — в ките, '@personaClick/react-native-sdk/ui', с типами в ui.d.ts. Прежний вход internal/v3 —
// совместимый алиас тех же объектов. Корень пакета UI по-прежнему не тянет.

const root = require('../index.js')
const ui = require('../ui')
const v3 = require('../internal/v3')
const pkg = require('../package.json')

const read = (file) => fs.readFileSync(path.join(__dirname, '..', file), 'utf8')

/** Тело `export interface <name> … { … }` из d.ts. */
const block = (text, name) => {
  const start = text.indexOf(`export interface ${name} `)
  return start < 0 ? '' : text.slice(start, text.indexOf('\n}', start) + 2)
}

describe('API v3 — public exports', () => {
  test('the kit exports popups v3 and the stories with v3 statics', () => {
    expect(typeof ui.PersonalizationPopups.of).toBe('function')
    expect(ui.PersonalizationStories.$$typeof).toBe(Symbol.for('react.forward_ref'))
    expect(typeof ui.PersonalizationStories.handleLink).toBe('function')
    expect(typeof ui.PersonalizationStories.show).toBe('function')
    expect(Object.keys(ui.PersonalizationStories)).toContain('apiV3Domain')
    expect(typeof ui.PersonalizationStoryViewer).toBe('function')
  })

  test('internal/v3 is an alias: the same objects as the kit', () => {
    expect(v3.PersonalizationPopups).toBe(ui.PersonalizationPopups)
    expect(v3.PersonalizationStories).toBe(ui.PersonalizationStories)
    expect(v3.PersonalizationStoryViewer).toBe(ui.PersonalizationStoryViewer)
    expect(pkg.exports['./internal/v3']).toEqual({ types: './internal/v3.d.ts', default: './internal/v3.js' })
  })

  test('the package root still exports no UI', () => {
    ;['PersonalizationPopups', 'PersonalizationStories', 'PersonalizationStoryViewer'].forEach((name) => {
      expect(root[name]).toBeUndefined()
      expect(root.default[name]).toBeUndefined()
    })
  })

  test('handleLink: a stories link is not taken without an explicit host of API v3', () => {
    const link = 'https://shop.test/?r46_stories=a&r46_story=1&r46_slide=2'
    ui.PersonalizationStories.apiV3Domain = null
    expect(ui.PersonalizationStories.handleLink(link)).toBe(false)
    expect(ui.PersonalizationStories.handleLink('https://shop.test/page')).toBe(false)
  })
})

describe('API v3 — typings', () => {
  test('ui.d.ts types the v3 statics, props and popups; internal/v3.d.ts re-exports them', () => {
    const kit = read('ui.d.ts')
    ;[
      'export const PersonalizationPopups',
      'export interface PersonalizationPopupsController',
      'handleLink(url: string, options?: PersonalizationStoriesLinkOptions): boolean',
      'apiV3Domain: string | null',
      'show(options: PersonalizationStoriesV3ShowOptions): Promise<void>',
      'PersonalizationStoriesV3Props & RefAttributes<PersonalizationStoriesHandle>',
      'export const PersonalizationStoryViewer: ComponentType<PersonalizationStoryViewerV3Props>',
    ].forEach((text) => expect({ text, typed: kit.includes(text) }).toEqual({ text, typed: true }))
    const alias = read('internal/v3.d.ts')
    ;['PersonalizationPopups', 'PersonalizationStories', 'PersonalizationStoryViewer', 'PersonalizationStoryPollTransport'].forEach(
      (name) => expect(alias).toContain(name),
    )
    expect(alias).toContain("from '../ui'")
  })

  test('every v3 prop of the viewer is typed', () => {
    const typings = read('ui.d.ts')
    const typed = block(typings, 'PersonalizationStoryViewerV3Props') + block(typings, 'PersonalizationStoriesV3Texts')
    const { STORY_VIEWER_V3_PROPS } = require('../components/design-system/StoryViewer')
    STORY_VIEWER_V3_PROPS.forEach((name) => expect({ name, typed: typed.includes(`  ${name}?:`) }).toEqual({ name, typed: true }))
  })
})

describe('API v3 — show()', () => {
  test('show() keeps the v3 options and drops the internal ones of the link', () => {
    const detach = attachStoriesShowHost(() => {})
    try {
      ui.PersonalizationStories.show({ code: 'c', startStoryId: 1, apiV3Domain: 'app.personaClick.ru', pollSubmitText: 'Send', preloaded: {}, shared: 'k' })
      const options = activeStoriesShow().options
      expect(options).toMatchObject({ code: 'c', startStoryId: 1, apiV3Domain: 'app.personaClick.ru', pollSubmitText: 'Send' })
      expect(options).not.toHaveProperty('preloaded')
      expect(options).not.toHaveProperty('shared')
      activeStoriesShow().finish()
    } finally {
      detach()
    }
  })
})
