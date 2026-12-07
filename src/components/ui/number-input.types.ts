import type { InputHTMLAttributes } from 'vue'
import type { Appearance, FieldSize } from './types'
import type { StepperAppearance, StepperOptions } from './steppers/types'

export type NumberInputWheel = boolean | 'focus' | 'hover'
type ClassValue = string | Readonly<Record<string, boolean | null | undefined>> | readonly ClassValue[] | false | null | undefined
// Expanding DOM AutoFill through defineProps exceeds the TS7 bridge's union limit.
type NativeAttributes = Pick<InputHTMLAttributes,
  'id' | 'name' | 'form' | 'placeholder' | 'tabindex' | 'dir' | 'lang' |
  'aria-label' | 'aria-labelledby' | 'aria-describedby' | 'aria-invalid'> & { autocomplete?: string }

export interface NumberInputProps extends /* @vue-ignore */ NativeAttributes, StepperOptions {
  form?: string
  min?: number
  max?: number
  wheel?: NumberInputWheel
  wheelLoop?: boolean
  controls?: boolean
  disabled?: boolean
  readonly?: boolean
  required?: boolean
  invalid?: boolean
  size?: FieldSize
  appearance?: Appearance
  stepperAppearance?: StepperAppearance
  inputmode?: InputHTMLAttributes['inputmode']
  ui?: Partial<Record<'root' | 'input' | 'decrement' | 'increment', ClassValue>>
}
