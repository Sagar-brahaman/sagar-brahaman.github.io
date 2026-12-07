export type TimelineVariant = 'simple' | 'activity' | 'feed' | 'tracking'
export type TimelineStatus = 'complete' | 'current' | 'upcoming' | 'error'

export interface TimelineEvent {
  id: string
  title: string
  description?: string
  date?: string | Date | number
  status?: TimelineStatus
  actor?: string
  avatar?: string
  details?: string
  expandable?: boolean
}

export interface TimelineLabels {
  empty: string
  loading: string
  loadMore: string
  complete: string
  current: string
  upcoming: string
  error: string
}

export interface TimelineProps {
  items: readonly TimelineEvent[]
  variant?: TimelineVariant
  groupByDay?: boolean
  stickyDays?: boolean
  timePosition?: 'inline' | 'side'
  locale?: string
  timeZone?: string
  now?: string | Date | number
  defaultExpandedKeys?: readonly string[]
  loading?: boolean
  hasMore?: boolean
  labels?: Partial<TimelineLabels>
}
