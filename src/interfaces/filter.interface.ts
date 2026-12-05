export default interface Filter {
  filterByText: string
  filterByCurrentYear: boolean
  sortBy: '' | 'author' | 'asce_date' | 'desc_date' | string
}
