import { setActivePinia, createPinia } from 'pinia'
import { describe, it, expect, beforeEach, vi } from 'vitest'
import { useArticlesStore } from '@/stores/dev-articles'
import ApiResponseMock from '@/assets/mocks/api-response.json'

globalThis.fetch = vi.fn()

function createFetchResponse(data) {
  return { ok: true, json: () => Promise.resolve(structuredClone(data)) }
}

beforeEach(() => {
  globalThis.fetch.mockReset()
  // fresh pinia per test so no store state leaks between tests
  setActivePinia(createPinia())
})

describe('Articles Store', () => {
  it('should fetch articles', async () => {
    const store = useArticlesStore()
    const ArticlesApiResponse = ApiResponseMock

    fetch.mockResolvedValue(createFetchResponse(ArticlesApiResponse))
    await store.fetchArticles()
    expect(store.articles).toHaveLength(9)
  })
})

describe('Filtering', () => {
  it('should filter by text', async () => {
    const store = useArticlesStore()
    const ArticlesApiResponse = ApiResponseMock
    const filter = {
      filterByText: 'cypress',
      filterByCurrentYear: false,
      sortBy: ''
    }
    fetch.mockResolvedValue(createFetchResponse(ArticlesApiResponse))
    await store.fetchArticles()
    store.getFilteredData(filter)
    expect(store.filteredArticles).toHaveLength(2)
  }),
    it('should filter by latest Date', async () => {
      const store = useArticlesStore()
      const ArticlesApiResponse = ApiResponseMock
      const filter = {
        filterByText: '',
        filterByCurrentYear: true,
        sortBy: ''
      }
      fetch.mockResolvedValue(createFetchResponse(ArticlesApiResponse))
      await store.fetchArticles()
      store.getFilteredData(filter)
      expect(store.filteredArticles).toHaveLength(0)
    }),
    it('should sort by author name', async () => {
      const store = useArticlesStore()
      const ArticlesApiResponse = ApiResponseMock
      const filter = {
        filterByText: '',
        filterByCurrentYear: false,
        sortBy: 'author'
      }
      fetch.mockResolvedValue(createFetchResponse(ArticlesApiResponse))
      await store.fetchArticles()
      store.getFilteredData(filter)
      expect(store.filteredArticles).toHaveLength(9)
      expect(store.filteredArticles[0].author).toBe('Andreas FrontendOps')
    }),
    it('should sort by asce date', async () => {
      const store = useArticlesStore()
      const ArticlesApiResponse = ApiResponseMock
      const filter = {
        filterByText: '',
        filterByCurrentYear: false,
        sortBy: 'asce_date'
      }
      fetch.mockResolvedValue(createFetchResponse(ArticlesApiResponse))
      await store.fetchArticles()
      store.getFilteredData(filter)
      expect(store.filteredArticles).toHaveLength(9)
      expect(store.filteredArticles[0].dateAdded).toBe('2019-02-25')
      expect(store.filteredArticles[8].dateAdded).toBe('2022-01-21')
    })
  it('should sort by desc date', async () => {
    const store = useArticlesStore()
    const ArticlesApiResponse = ApiResponseMock
    const filter = {
      filterByText: '',
      filterByCurrentYear: false,
      sortBy: 'desc_date'
    }
    fetch.mockResolvedValue(createFetchResponse(ArticlesApiResponse))
    await store.fetchArticles()
    store.getFilteredData(filter)
    expect(store.filteredArticles).toHaveLength(9)
    expect(store.filteredArticles[0].dateAdded).toBe('2022-01-21')
    expect(store.filteredArticles[8].dateAdded).toBe('2019-02-25')
  })

  it('should combine text filter and latest filter', async () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2022-06-01'))
    const store = useArticlesStore()
    fetch.mockResolvedValue(createFetchResponse(ApiResponseMock))
    await store.fetchArticles()
    store.getFilteredData({ filterByText: 'cypress', filterByCurrentYear: true, sortBy: '' })
    vi.useRealTimers()
    expect(store.filteredArticles.map((a) => a.id)).toEqual([3])
    expect(store.filteredArticles.every((a) => a.dateAdded.startsWith('2022'))).toBe(true)
    expect(
      store.filteredArticles.every((a) =>
        `${a.title} ${a.author}`.toLowerCase().includes('cypress')
      )
    ).toBe(true)
  })

  it('should restore original order after sorting is reset', async () => {
    const store = useArticlesStore()
    fetch.mockResolvedValue(createFetchResponse(ApiResponseMock))
    await store.fetchArticles()
    const originalIds = store.articles.map((a) => a.id)
    store.getFilteredData({ filterByText: '', filterByCurrentYear: false, sortBy: 'desc_date' })
    store.getFilteredData({ filterByText: '', filterByCurrentYear: false, sortBy: '' })
    expect(store.filteredArticles.map((a) => a.id)).toEqual(originalIds)
  })

  it('should keep the list empty when the API request fails', async () => {
    const store = useArticlesStore()
    vi.spyOn(console, 'error').mockImplementation(() => {})
    fetch.mockResolvedValue({ ok: false, status: 500, json: () => Promise.resolve({}) })
    await store.fetchArticles()
    expect(store.articles).toHaveLength(0)
  })
})
