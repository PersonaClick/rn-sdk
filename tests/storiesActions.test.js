import axios from 'axios'
import { PERSONALIZATION_ICONS } from '../constants/icons.constants'
import {
  STORY_ACTION_ACTIVE_COLOR,
  STORY_ACTION_COLOR,
  storyActionActive,
  storyActionColor,
  storyActionIcon,
} from '../components/design-system/StoryActions'
import { PinnedBadge, FavoritesBadge } from '../components/design-system'
import {
  fetchSavedStoriesV3,
  nextStoryReaction,
  storiesSavedCount,
  storiesSavedFolderShown,
  storiesV3SavedUrl,
  storiesV3Settings,
  storyPlayerActions,
  trackStoriesV3,
} from '../components/widgets/storiesApiV3'

// Кнопки плеера и папка «Сохранённые» (DEV-4937, `stories-actions` JS SDK): какие кнопки включены, нажатое
// состояние, цвета, `saved_count`, запрос папки. Плеер и виджет целиком — app/__tests__/storiesActions.test.tsx.

jest.mock('axios', () => jest.fn())

describe('player buttons — the theme of the block', () => {
  test('each button is on by its own key, in the order like, dislike, save; hidden by default', () => {
    expect(storyPlayerActions(storiesV3Settings(null))).toEqual([])
    expect(storyPlayerActions(storiesV3Settings({ like_button: 'hidden', save_button: 'hidden' }))).toEqual([])
    expect(
      storyPlayerActions(storiesV3Settings({ save_button: 'visible', like_button: 'visible', dislike_button: 'visible' })),
    ).toEqual(['like', 'dislike', 'save'])
    expect(storyPlayerActions(storiesV3Settings({ dislike_button: 'visible' }))).toEqual(['dislike'])
    expect(storyPlayerActions(null)).toEqual([])
  })

  test('the pressed state: save — favorite, reactions — reaction', () => {
    const story = { reaction: 'like', favorite: true }
    expect(storyActionActive('like', story)).toBe(true)
    expect(storyActionActive('dislike', story)).toBe(false)
    expect(storyActionActive('save', story)).toBe(true)
    expect(storyActionActive('save', { favorite: false })).toBe(false)
    expect(storyActionActive('like', null)).toBe(false)
  })

  test('a second tap removes the reaction, the other one switches it', () => {
    expect(nextStoryReaction(null, 'like')).toBe('like')
    expect(nextStoryReaction('like', 'like')).toBeNull()
    expect(nextStoryReaction('like', 'dislike')).toBe('dislike')
  })

  test('icons: outline, the pressed one is filled', () => {
    expect(storyActionIcon('like', false)).toBe(PERSONALIZATION_ICONS.heart)
    expect(storyActionIcon('like', true)).toBe(PERSONALIZATION_ICONS.heartFill)
    expect(storyActionIcon('dislike', true)).toBe(PERSONALIZATION_ICONS.thumbDownFill)
    expect(storyActionIcon('save', false)).toBe(PERSONALIZATION_ICONS.bookmark)
  })

  test('colors of the theme as they came; unknown or empty — the JS SDK defaults', () => {
    const parsed = storiesV3Settings({ action_color: ' #112233 ', action_active_color: 'rgba(255, 0, 0, 0.5)' })
    expect(storyActionColor(parsed.actionColor, STORY_ACTION_COLOR)).toBe('#112233')
    expect(storyActionColor(parsed.actionActiveColor, STORY_ACTION_ACTIVE_COLOR)).toBe('rgba(255, 0, 0, 0.5)')
    expect(storyActionColor(null, STORY_ACTION_COLOR)).toBe('#FFFFFF')
    expect(storyActionColor('var(--x)', STORY_ACTION_ACTIVE_COLOR)).toBe('#FD7C50')
  })
})

describe('the "Saved" folder', () => {
  beforeEach(() => axios.mockReset())

  test('saved_count of the feed: a non-negative integer', () => {
    expect(storiesSavedCount({ saved_count: 3 })).toBe(3)
    expect(storiesSavedCount({ saved_count: '2' })).toBe(2)
    expect(storiesSavedCount({ saved_count: -1 })).toBe(0)
    expect(storiesSavedCount({})).toBe(0)
    expect(storiesSavedCount(null)).toBe(0)
  })

  test('shown with the "Save" button and saved campaigns only', () => {
    const on = storiesV3Settings({ save_button: 'visible' })
    expect(storiesSavedFolderShown(on, 1)).toBe(true)
    expect(storiesSavedFolderShown(on, 0)).toBe(false)
    expect(storiesSavedFolderShown(storiesV3Settings({ like_button: 'visible' }), 5)).toBe(false)
    expect(storiesSavedFolderShown(null, 5)).toBe(false)
  })

  test('GET …/saved with the identity of the feed, after the events of the block', async () => {
    let release
    axios.mockImplementation((config) =>
      config.method === 'POST'
        ? new Promise((resolve) => {
            release = () => resolve({ status: 200, data: {} })
          })
        : Promise.resolve({ data: { status: 'success', payload: { id: 1, stories: [{ id: 5, favorite: true, slides: [] }] } } }),
    )
    const sdk = { shop_id: 'shop', getDeviceId: async () => 'did1' }
    const event = trackStoriesV3(sdk, 'code1', 'favorite', 5, 50, 'h')
    const saved = fetchSavedStoriesV3(sdk, 'code1', 'h')
    for (let i = 0; i < 5; i += 1) await Promise.resolve()
    expect(axios.mock.calls.map(([config]) => config.method)).toEqual(['POST'])
    release()
    await event
    const response = await saved
    expect(response.stories.map((story) => story.id)).toEqual([5])
    const [config] = axios.mock.calls[1]
    expect(config).toMatchObject({ method: 'GET', url: 'https://h/api/v3/storefront/stories/code1/saved', withCredentials: false })
    expect(config.params).toMatchObject({ shop_id: 'shop', did: 'did1' })
    expect(storiesV3SavedUrl('h', 'a b')).toBe('https://h/api/v3/storefront/stories/a%20b/saved')
  })
})

test('pinned is not "Save": PinnedBadge, FavoritesBadge is its deprecated alias', () => {
  expect(FavoritesBadge).toBe(PinnedBadge)
  const ui = require('../ui')
  expect(ui.PersonalizationFavoritesBadge).toBe(ui.PersonalizationPinnedBadge)
})
