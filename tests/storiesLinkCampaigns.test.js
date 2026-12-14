import axios from 'axios'
import {
  isLinkCampaign,
  playableStories,
  storyCampaignLink,
  storyLinkSlideId,
} from '../components/design-system/storySupport'
import { STORY_VIEWER_CLOSED, storyViewerReducer } from '../components/design-system/storyViewerState'
import { fetchSavedStoriesV3, fetchSharedStoryV3, fetchStoriesFeedV3, storiesV3EventBody, unwrapStoriesV3 } from '../components/widgets/storiesApiV3'

// Кампании-ссылки (DEV-4942, `stories-link` JS SDK): параметр ленты, ссылка платформы, скрытие без
// ссылки, виртуальный слайд событий, пропуск в плеере. Тап по обложке — app/__tests__/storiesLinkCampaigns.test.tsx.

jest.mock('axios', () => jest.fn())

const linkStory = (fields) => ({ id: 42, type: 'link', name: 'Тарифы', slides: [], link: '', link_ios: '', link_android: '', ...fields })
const slide = (id) => ({ id, type: 'image', background: 'https://img/1.jpg', duration: 1, elements: [] })

describe('the feed', () => {
  beforeEach(() => axios.mockReset())

  test('only the feed asks for link campaigns: campaign_types=link; the shared story and the folder do not', async () => {
    axios.mockResolvedValue({ data: { status: 'success', payload: { id: 1, stories: [linkStory({ link: 'https://s/t' })] } } })
    const sdk = { shop_id: 'shop', getDeviceId: async () => 'did' }
    const feed = await fetchStoriesFeedV3(sdk, 'c', 'h')
    await fetchSharedStoryV3(sdk, { code: 'c', storyId: 1, slideId: null }, 'h')
    await fetchSavedStoriesV3(sdk, 'c', 'h')
    expect(axios.mock.calls.map(([config]) => config.params.campaign_types)).toEqual(['link', undefined, undefined])
    expect(feed.stories[0]).toMatchObject({ type: 'link', slides: [], link: 'https://s/t' })
  })

  test('the link of the platform: own deeplink, without it the site link; other campaigns have none', () => {
    const story = linkStory({ link: ' https://s/t ', link_ios: 't2app://tariff/1' })
    expect(storyCampaignLink(story, 'ios')).toBe('t2app://tariff/1')
    expect(storyCampaignLink(story, 'android')).toBe('https://s/t')
    expect(storyCampaignLink(story)).toBe('https://s/t')
    expect(storyCampaignLink({ id: 1, type: 'default', link: 'https://s' }, 'ios')).toBe('')
    expect(isLinkCampaign(story)).toBe(true)
    expect(isLinkCampaign({ id: 1, slides: [] })).toBe(false)
    expect(storyLinkSlideId(story)).toBe('42_0')
  })

  test('a link campaign without a link for the platform is not shown; others keep the old rules', () => {
    const stories = unwrapStoriesV3({
      status: 'success',
      payload: {
        stories: [
          { id: 1, type: 'default', slides: [slide(10)] },
          linkStory({ id: 2, link_ios: 'app://a' }),
          linkStory({ id: 3, link_android: 'app://b' }),
          linkStory({ id: 4 }),
          { id: 5, type: 'default', slides: [] },
        ],
      },
    }).stories
    expect(playableStories(stories, 'ios').map((story) => story.id)).toEqual([1, 2])
    expect(playableStories(stories, 'android').map((story) => story.id)).toEqual([1, 3])
  })

  test('the events of the tap: the virtual slide as a string', () => {
    expect(storiesV3EventBody({ did: 'd' }, 'click', 42, storyLinkSlideId({ id: 42 }))).toEqual({ did: 'd', event: 'click', story_id: 42, slide_id: '42_0' })
  })
})

describe('the player skips link campaigns', () => {
  const stories = [{ id: 1, slides: [slide(10)] }, linkStory({ id: 2, link: 'https://s' }), { id: 3, slides: [slide(30)] }]
  const act = (state, action) => storyViewerReducer(state, { ...action, stories, v3: true, canPlayVideo: true })

  test('forward and back, by the clock and by swipes', () => {
    let state = act(STORY_VIEWER_CLOSED, { type: 'open', index: 0 })
    state = act(state, { type: 'ended' })
    expect(state.story).toBe(2)
    state = act(state, { type: 'tap', zone: 'previous' })
    expect(state.story).toBe(0)
    state = act(state, { type: 'swipe', direction: 'next' })
    expect(state.story).toBe(2)
    state = act(state, { type: 'swipe', direction: 'previous' })
    expect(state.story).toBe(0)
  })

  test('opening on a link campaign starts with the next one the player can show', () => {
    expect(act(STORY_VIEWER_CLOSED, { type: 'open', index: 1 }).story).toBe(2)
    const only = [linkStory({ link: 'https://s' })]
    expect(storyViewerReducer(STORY_VIEWER_CLOSED, { type: 'open', index: 0, stories: only, v3: true })).toMatchObject({ open: false, closing: true })
  })
})
