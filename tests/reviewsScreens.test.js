import * as ui from '../ui'
import {
  EMPTY_REVIEW_DRAFT,
  NEW_REVIEW_SCREEN_NAME,
  NEW_REVIEW_TEXTS,
  PersonalizationReviewSubmitResult,
  REVIEWS_SCREEN_NAME,
  REVIEWS_TEXTS,
  appendReviews,
  editReviewDraft,
  loadReviewsPage,
  moveReviewForm,
  newReviewTexts,
  openReviewForm,
  reviewDraftOf,
  reviewFormOf,
  reviewItemsOf,
  reviewPhotosLimit,
  reviewProduct,
  reviewsTexts,
  sameReviews,
  userReviewOf,
} from '../components/widgets/reviewsSupport'

// The kit's reviews screens without UI: the host's pages, the form's products and drafts, what goes to the
// host. Only mocks; the rendered screens — app/__tests__/reviewsScreens.test.tsx.

const review = (id, extra = {}) => ({ id, name: `Product ${id}`, rating: 4, ...extra })
const items = (ids) => [...ids].map((id) => ({ id, name: `Product ${id}` }))
const ids = (list) => list.map((item) => item.id)

describe('Reviews — the kit', () => {
  test('exports both screens and the answers; the popups codes are "reviews" and "new_review"', () => {
    expect(typeof ui.PersonalizationReviewsScreen).toBe('object')
    expect(typeof ui.PersonalizationNewReviewScreen).toBe('function')
    expect(ui.PersonalizationReviewSubmitResult).toBe(PersonalizationReviewSubmitResult)
    expect(PersonalizationReviewSubmitResult.ok).toEqual({ type: 'ok' })
    expect([PersonalizationReviewSubmitResult.error(), PersonalizationReviewSubmitResult.error('No')]).toEqual([{ type: 'error' }, { type: 'error', message: 'No' }])
    expect([REVIEWS_SCREEN_NAME, NEW_REVIEW_SCREEN_NAME]).toEqual(['reviews', 'new_review'])
  })

  test('the texts of the kit; the host replaces any with a non-empty string', () => {
    expect(REVIEWS_TEXTS).toEqual({
      title: 'Reviews',
      waitingText: 'Waiting for your reviews',
      yourReviewsText: 'Your reviews',
      countPrefix: 'Showed',
      countSeparator: 'from',
      loadMoreText: 'Load more',
      loadMoreErrorText: 'Could not load more reviews. Try again.',
      emptyText: 'You have not left any reviews yet.',
      startShoppingText: 'Start shopping',
      errorText: 'Could not load the reviews.',
      retryText: 'Retry',
      backLabel: 'Back',
    })
    expect(NEW_REVIEW_TEXTS).toMatchObject({
      title: 'New review',
      recommendPlaceholder: 'Would you recommend this product?',
      recommendText: 'I recommend this product',
      notRecommendText: 'I do not recommend this product',
      advantagesLabel: 'Advantages',
      disadvantagesLabel: 'Disadvantages',
      commentLabel: 'Comment',
      photosTitle: 'Product photos',
      photosHintFormat: 'Up to %s photos',
      sendText: 'Send review',
      previousText: 'Previous',
      nextText: 'Next',
      sentText: 'Thank you! Your review has been sent.',
      sendErrorText: 'Could not send the review. Try again.',
      finishedText: 'You have reviewed everything.',
    })
    expect(reviewsTexts({ title: 'Отзывы', emptyText: '', other: 'x' })).toEqual({ ...REVIEWS_TEXTS, title: 'Отзывы' })
    expect(newReviewTexts({ sendText: 'Go', title: null })).toEqual({ ...NEW_REVIEW_TEXTS, sendText: 'Go' })
  })
})

describe('Reviews — the pages', () => {
  test('a page of the host: repeats and records without an id go, the numbers are whole and not below 0', async () => {
    const loader = jest.fn(async () => ({ reviews: [review('a'), review('a'), null, { name: 'x' }, review('b')], hasMore: true, total: 55.9, waitingCount: 3 }))
    const page = await loadReviewsPage(loader, 2)
    expect(loader).toHaveBeenCalledWith(2)
    expect([ids(page.reviews), page.hasMore, page.total, page.waitingCount]).toEqual([['a', 'b'], true, 55, 3])
    const bare = await loadReviewsPage(() => ({ reviews: [review('a')], total: -1, waitingCount: 'x' }), 1)
    expect([bare.hasMore, bare.total, bare.waitingCount]).toEqual([false, null, 0])
  })

  test('an empty page is the end even with hasMore; a throw, a rejection and an answer without reviews are errors', async () => {
    expect((await loadReviewsPage(async () => ({ reviews: [], hasMore: true }), 3)).hasMore).toBe(false)
    const failure = new Error('offline')
    await expect(loadReviewsPage(() => { throw failure }, 1)).rejects.toBe(failure)
    await expect(loadReviewsPage(() => Promise.reject(failure), 1)).rejects.toBe(failure)
    await expect(loadReviewsPage(async () => null, 1)).rejects.toThrow(TypeError)
    await expect(loadReviewsPage(async () => [review('a')], 1)).rejects.toThrow(TypeError)
  })

  test('the next page goes after the known, without repeats', () => {
    expect(ids(appendReviews([review('a'), review('b')], [review('b'), review('c')]))).toEqual(['a', 'b', 'c'])
  })

  test('the same page: the same ids in the same order with the same content; one gone from it is another page', () => {
    const first = [review('a', { statusText: 'On moderation', sections: [{ title: 'Comment', text: 'Good' }] }), review('b')]
    expect(sameReviews(first, first.map((each) => ({ ...each, brand: null })))).toBe(true)
    expect(sameReviews(first, [{ ...first[0], statusText: 'Published' }, first[1]])).toBe(false)
    expect(sameReviews(first, [{ ...first[0], sections: [{ title: 'Comment', text: 'Bad' }] }, first[1]])).toBe(false)
    expect(sameReviews(first, [first[1], first[0]])).toBe(false)
    expect(sameReviews(first, [first[0]])).toBe(false)
    expect(sameReviews([], [])).toBe(true)
  })

  test('a record as the card takes it; the picture by its source, else by the address', () => {
    expect(userReviewOf(review('a', { date: '', sections: null, photos: undefined }))).toEqual({
      product: { source: undefined, brand: undefined, name: 'Product a' },
      rating: 4,
      date: undefined,
      time: undefined,
      recommendation: undefined,
      sections: [],
      photos: [],
      statusText: undefined,
      status: 'info',
    })
    expect(reviewProduct({ name: 'N', imageUrl: 'https://x.test/a.png' }).source).toEqual({ uri: 'https://x.test/a.png' })
    expect(reviewProduct({ name: 'N', imageUrl: 'https://x.test/a.png', source: 7 }).source).toBe(7)
  })
})

describe('Reviews — the form', () => {
  test('the products: with an id, no repeats, none already sent; the start one, else the first', () => {
    const list = reviewItemsOf([...items('abca'), {}, null], new Set(['b']))
    expect(ids(list)).toEqual(['a', 'c'])
    expect([openReviewForm(list, 'c').currentId, openReviewForm(list, 'z').currentId, openReviewForm([], 'c').currentId]).toEqual(['c', 'a', null])
  })

  test.each([
    ['the shown one stays', 'abc', 'b', 'cb', 'b'],
    ['gone — the next after it', 'abcd', 'b', 'ad', 'd'],
    ['no next — the nearest before', 'abcd', 'c', 'ab', 'b'],
    ['nobody of before — the same place', 'abc', 'b', 'xyz', 'y'],
    ['the same place is beyond the end — the last', 'abc', 'c', 'x', 'x'],
    ['nothing left', 'abc', 'b', '', null],
  ])('a new list: %s', (_, before, current, after, expected) => {
    const form = { ...openReviewForm(items(before), current), drafts: { [current]: { ...EMPTY_REVIEW_DRAFT, rating: 3 } } }
    const next = moveReviewForm(form, items(after))
    expect(next.currentId).toBe(expected)
    expect(Object.keys(next.drafts)).toEqual(after.includes(current) ? [current] : [])
  })

  test('products that come to an empty form: the start one', () => {
    expect(moveReviewForm(openReviewForm([], 'b'), items('abc'), 'b').currentId).toBe('b')
  })

  test('a draft per product; an edit of a gone one changes nothing', () => {
    const form = editReviewDraft(openReviewForm(items('ab')), 'a', { rating: 5 })
    expect([reviewDraftOf(form, 'a').rating, reviewDraftOf(form, 'b')]).toEqual([5, EMPTY_REVIEW_DRAFT])
    expect(editReviewDraft(form, 'z', { rating: 1 })).toBe(form)
  })

  test('what goes to the host: the texts trimmed, the recommendation as chosen, photos only with the block', () => {
    const draft = { rating: 4, recommended: null, advantages: '  Light \n', disadvantages: ' ', comment: 'a\n\nb', photos: [{ uri: 'p' }] }
    expect(reviewFormOf(draft, true)).toEqual({ rating: 4, recommended: null, advantages: 'Light', disadvantages: '', comment: 'a\n\nb', photos: [{ uri: 'p' }] })
    expect(reviewFormOf(draft, false).photos).toEqual([])
    expect([undefined, 0, NaN, 3.7].map(reviewPhotosLimit)).toEqual([5, 5, 5, 3])
  })
})
