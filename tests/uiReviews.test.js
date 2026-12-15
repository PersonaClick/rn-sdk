import { defaultRowLabel, ratingRows } from '../components/design-system/RatingBars'
import { reviewSections } from '../components/design-system/ReviewContent'
import { clampPage, photoLabel } from '../components/design-system/Pager'

// Галерея товара и отзывы кита, без рендера. Сама отрисовка — app/__tests__/uiKitReviews.test.tsx.

describe('Pager', () => {
  test('the page stays within the pages', () => {
    expect([-1, 0, 2, 4, 5, undefined, NaN].map((index) => clampPage(index, 5))).toEqual([0, 0, 2, 4, 4, 0, 0])
    expect(clampPage(3, 0)).toBe(0)
  })

  test('the label of a page', () => {
    expect(photoLabel(2, 5)).toBe('Photo 2 of 5')
  })
})

describe('Review', () => {
  test('a section with nothing to show is not drawn', () => {
    const full = { title: 'Pros', text: 'Quiet' }
    expect(reviewSections([full, { title: 'Cons' }, { text: 'Text' }, {}, { title: '', text: '' }, null])).toEqual([full, { title: 'Cons' }, { text: 'Text' }])
    expect(reviewSections(undefined)).toEqual([])
  })
})

describe('Rating bars', () => {
  test('five rows from 5 stars, the share of the sum', () => {
    expect(ratingRows([11, 0, 1, 0, 0])).toEqual([
      { stars: 5, count: 11, share: 11 / 12 },
      { stars: 4, count: 0, share: 0 },
      { stars: 3, count: 1, share: 1 / 12 },
      { stars: 2, count: 0, share: 0 },
      { stars: 1, count: 0, share: 0 },
    ])
  })

  test('a zero sum and unfit numbers give empty bars', () => {
    expect(ratingRows([0, 0, 0, 0, 0]).map((row) => row.share)).toEqual([0, 0, 0, 0, 0])
    expect(ratingRows(undefined).map((row) => row.count)).toEqual([0, 0, 0, 0, 0])
    expect(ratingRows([-3, NaN, null, '2']).map((row) => row.count)).toEqual([0, 0, 0, 2, 0])
  })

  test('the label of a row', () => {
    expect([defaultRowLabel(5, 11), defaultRowLabel(1, 1), defaultRowLabel(4, 0)]).toEqual(['5 stars, 11 reviews', '1 star, 1 review', '4 stars, 0 reviews'])
  })
})
