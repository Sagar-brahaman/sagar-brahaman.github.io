import type { FieldSize, Tone } from '../types'

export type SliderValue = number | readonly number[]
export type SliderOrientation = 'horizontal' | 'vertical'
export interface SliderMark { value: number; label?: string }

export interface SliderProps<Value extends SliderValue = SliderValue> {
  label?: string
  hint?: string
  error?: string
  invalid?: boolean
  required?: boolean
  min?: number
  max?: number
  step?: number
  minStepsBetweenThumbs?: number
  defaultValue?: Value
  variant?: 'elastic' | 'track'
  orientation?: SliderOrientation
  inverted?: boolean
  size?: FieldSize
  tone?: Tone | 'neutral'
  color?: string
  marks?: boolean | readonly (number | SliderMark)[]
  showMarkLabels?: boolean
  showValue?: 'auto' | 'always' | 'never'
  showValueLabel?: boolean
  formatValue?: (value: number) => string
  formatValueLabel?: (values: readonly number[]) => string
  locale?: string
  formatOptions?: Intl.NumberFormatOptions
  thumbLabels?: readonly string[]
  disabled?: boolean
  readonly?: boolean
  name?: string
  form?: string
}
