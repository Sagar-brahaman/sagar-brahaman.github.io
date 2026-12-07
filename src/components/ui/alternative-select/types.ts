import type { Appearance, FieldSize } from '../types'
import type { SelectValue } from '../select/types'

export interface AlternativeSelectOption {
  value: SelectValue
  label: string
  disabled?: boolean
}
export interface AlternativeSelectGroup<T extends AlternativeSelectOption = AlternativeSelectOption> {
  label?: string
  options: readonly T[]
}
export interface AlternativeSelectProps<T extends AlternativeSelectOption = AlternativeSelectOption> {
  options?: readonly T[]
  groups?: readonly AlternativeSelectGroup<T>[]
  label?: string
  id?: string
  name?: string
  placeholder?: string
  disabled?: boolean
  required?: boolean
  clearable?: boolean
  clearAriaLabel?: string
  error?: boolean
  size?: FieldSize
  appearance?: Appearance
  /** Align the selected row over the trigger, in the classic item-aligned layout. */
  alignItemWithTrigger?: boolean
  /** Show the placeholder as an option that clears the selection. */
  nullable?: boolean
  dir?: 'ltr' | 'rtl'
}
