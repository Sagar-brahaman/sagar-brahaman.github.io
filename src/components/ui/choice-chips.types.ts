import type { Component } from 'vue'

export type ChoiceChipValue = string | number
export type ChoiceChipsValue = ChoiceChipValue | readonly ChoiceChipValue[] | null
export type ChoiceChipsMode = 'single' | 'multiple'
export type ChoiceChipsVariant = 'solid' | 'soft' | 'outline'

export interface ChoiceChipOption {
  value: ChoiceChipValue
  label: string
  icon?: Component
  disabled?: boolean
}

export interface ChoiceChipsProps {
  options: readonly ChoiceChipOption[]
  label: string
  mode?: ChoiceChipsMode
  variant?: ChoiceChipsVariant
  disabled?: boolean
  animate?: boolean
}
