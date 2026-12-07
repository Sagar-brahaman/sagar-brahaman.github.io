import type { Tone } from '../types'

export type TonePickerValue = Tone | null
export interface TonePickerOption {
  value: TonePickerValue
  label: string
  disabled?: boolean
}
export interface TonePickerProps {
  label?: string
  options?: readonly TonePickerOption[]
  disabled?: boolean
  readonly?: boolean
}
export const DEFAULT_TONE_OPTIONS: readonly TonePickerOption[] = [
  { value: null, label: 'По умолчанию' },
  { value: 'white', label: 'White' },
  { value: 'blue', label: 'Blue' },
  { value: 'accent', label: 'Accent' },
  { value: 'green', label: 'Green' },
  { value: 'yellow', label: 'Yellow' },
  { value: 'red', label: 'Red' },
]
