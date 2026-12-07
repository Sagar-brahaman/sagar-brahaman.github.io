export type PaginationVariant = 'numbered' | 'compact'

export interface PaginationLabels {
  navigation?: string
  previous?: string
  next?: string
  page?: string
  of?: string
  status?: (page: number, total: number) => string
  pageLabel?: (page: number) => string
}

export interface PaginationProps {
  total: number
  modelValue?: number
  defaultPage?: number
  variant?: PaginationVariant
  animated?: boolean
  disabled?: boolean
  showPrevious?: boolean
  showNext?: boolean
  hrefForPage?: (page: number) => string
  labels?: PaginationLabels
}
