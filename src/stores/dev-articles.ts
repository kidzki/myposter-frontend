import { defineStore } from 'pinia'
import type Post from '@/interfaces/post.interface'
import type Filter from '@/interfaces/filter.interface'
import type ApiRequest from '@/interfaces/api-request.interface'

const API_URL = 'https://www.myposter.de/web-api/job-interview'

export const useArticlesStore = defineStore('devArticlesStore', {
  state: () => ({
    articles: [] as Post[],
    filteredArticles: [] as Post[]
  }),
  actions: {
    async fetchArticles() {
      try {
        const result = await fetch(API_URL, {
          headers: { Accept: 'application/json' }
        })
        if (!result.ok) {
          throw new Error(`API responded with HTTP ${result.status}`)
        }
        const response: ApiRequest = await result.json()
        const articles = response.payload?.data ?? []
        this.articles = articles
        this.filteredArticles = [...articles]
      } catch (error) {
        console.error('Failed to fetch articles', error)
      }
    },

    filterByText(query: string, data: Post[]): Post[] {
      const searchLower = query.toLowerCase()
      return data.filter((article) => {
        return (
          article.title.toLowerCase().includes(searchLower) ||
          article.author.toLowerCase().includes(searchLower)
        )
      })
    },

    filterByCurrentYear(data: Post[]): Post[] {
      const currentYear: string = new Date().getFullYear().toString()

      return data.filter((article) => article.dateAdded.startsWith(currentYear))
    },

    sortBy(query: string, input: Post[]): Post[] {
      // Sort a copy so the original API order stays intact for "All Results".
      const data = [...input]
      switch (query) {
        case 'author':
          return data
            .filter((article) => article.author)
            .sort((a, b) => a.author.localeCompare(b.author))
        case 'asce_date':
          return data.sort((a, b) => {
            const dateA = Number(new Date(a.dateAdded))
            const dateB = Number(new Date(b.dateAdded))
            return dateA - dateB
          })
        case 'desc_date':
          return data.sort((a, b) => {
            const dateA = Number(new Date(a.dateAdded))
            const dateB = Number(new Date(b.dateAdded))
            return dateB - dateA
          })
        default:
          return data
      }
    },

    getFilteredData(queryObject: Filter) {
      let filteredData: Post[] = [...this.articles]
      if (queryObject.filterByText) {
        filteredData = this.filterByText(queryObject.filterByText, filteredData)
      }

      if (queryObject.filterByCurrentYear) {
        filteredData = this.filterByCurrentYear(filteredData)
      }

      if (queryObject.sortBy) {
        filteredData = this.sortBy(queryObject.sortBy, filteredData)
      }

      this.$patch({ filteredArticles: filteredData })
    }
  }
})
