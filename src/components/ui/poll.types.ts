import type { FeedbackSize } from './feedback.types'

export interface PollOption {
  id: string
  label: string
  votes?: number
  disabled?: boolean
}

export interface PollLabels {
  results: string
  selected: string
  total: string
  pending: string
  empty: string
}

export interface PollProps {
  question: string
  options: readonly PollOption[]
  modelValue?: string | null
  defaultValue?: string | null
  showResults?: boolean
  disabled?: boolean
  pending?: boolean
  animate?: boolean
  locale?: string
  tone?: 'accent' | 'neutral'
  size?: FeedbackSize
  labels?: Partial<PollLabels>
}

export interface PollOptionSlot {
  option: PollOption
  result: boolean
  selected: boolean
}
