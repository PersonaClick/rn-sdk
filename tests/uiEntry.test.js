import fs from 'fs'
import path from 'path'

// Кит — публичная точка входа '@personaClick/react-native-sdk/ui' (карта `exports`). Корень пакета UI не
// экспортирует, как и сторис ('./stories'): приложение без своего UI кит не собирает.

const root = require('../index.js')
const ui = require('../ui')
const pkg = require('../package.json')

const exists = (file) => fs.existsSync(path.join(__dirname, '..', file))

describe('UI kit entry', () => {
  test('package.json maps ./ui to the kit files, internal/ui is gone', () => {
    expect(pkg.exports['./ui']).toEqual({ types: './ui.d.ts', default: './ui.js' })
    expect(pkg.exports['./internal/ui']).toBeUndefined()
    expect(['ui.js', 'ui.d.ts'].filter(exists)).toEqual(['ui.js', 'ui.d.ts'])
    expect(['internal/ui.js', 'internal/ui.d.ts'].filter(exists)).toEqual([])
  })

  test('the kit exports tokens, theme, components and widgets; the root none of them', () => {
    ;[
      'PERSONALIZATION_COLORS',
      'PersonalizationThemeProvider',
      'PersonalizationButton',
      'PersonalizationStoryViewer',
      'PersonalizationSearchResultsScreen',
      'PersonalizationStories',
    ].forEach((name) => {
      expect({ name, kit: ui[name] !== undefined }).toEqual({ name, kit: true })
      expect({ name, root: root[name], personaClick: root.default[name] }).toEqual({ name, root: undefined, personaClick: undefined })
    })
  })

  test('the typings declare exactly what the kit exports', () => {
    const typings = fs.readFileSync(path.join(__dirname, '..', 'ui.d.ts'), 'utf8')
    const declared = [...typings.matchAll(/^export (?:const|function) (\w+)/gm)].map((match) => match[1])
    expect([...new Set(declared)].sort()).toEqual(Object.keys(ui).sort())
  })

  test('the base components are part of the kit', () => {
    ;[
      'Toggle', 'Radio', 'RadioWithLabel', 'RadioGroup', 'FieldLabel', 'FieldMessage', 'InputField', 'HeartBadge', 'RatingFull', 'ReviewStars',
      'Status', 'Avatar', 'Dropdown', 'Drawer', 'Header', 'ProgressBar', 'State', 'MenuItem', 'PageTitle', 'SectionTitle',
      'MessageDate', 'ModalBar', 'AlertBar', 'CartItem', 'OrderProduct', 'OrderCard', 'ProfileCard', 'MessageGroup', 'Message',
      'CategoryCard', 'CartBar', 'ProductGallery', 'ReviewedProduct', 'ReviewPhotos', 'ReviewPhotoViewer', 'UserReview',
      'ProductReview', 'RatingSummary', 'RatingBars',
    ].forEach((name) => expect({ name, type: componentType(ui[`Personalization${name}`]) }).toEqual({ name, type: 'component' }))
  })
})

/** A React component: a function, or one made with forwardRef (the input field gives its focus through a ref). */
function componentType(value) {
  if (typeof value === 'function') return 'component'
  if (value && value.$$typeof === Symbol.for('react.forward_ref') && typeof value.render === 'function') return 'component'
  return typeof value
}
