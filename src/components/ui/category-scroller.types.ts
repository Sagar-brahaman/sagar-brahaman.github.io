import type { ChoiceChipOption } from './choice-chips.types'

export interface CategoryScrollerProps {
  options: readonly ChoiceChipOption[]
  label: string
  disabled?: boolean
  scrollLabels?: { left?: string; right?: string }
}
