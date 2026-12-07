import type { Appearance, FieldSize } from '../types'
import type { StepperOptions } from '../steppers/types'
export type CurrencyPosition = 'auto' | 'start' | 'end'
export type CurrencyDisplay = 'symbol' | 'narrowSymbol' | 'code'
type ClassValue = string | Readonly<Record<string, boolean | null | undefined>> | readonly ClassValue[] | false | null | undefined
export interface CurrencyFormatOptions {
  currency?: string
  locale?: string
  currencyDisplay?: CurrencyDisplay
  precision?: number
  useGrouping?: boolean
}
export interface CurrencyInputProps extends CurrencyFormatOptions, StepperOptions {
  id?: string
  name?: string
  form?: string
  label?: string
  hint?: string
  error?: string
  placeholder?: string
  currencyPosition?: CurrencyPosition
  allowNegative?: boolean
  min?: number
  max?: number
  disabled?: boolean
  readonly?: boolean
  required?: boolean
  invalid?: boolean
  size?: FieldSize
  appearance?: Appearance
  ui?: Partial<Record<'root' | 'control' | 'input' | 'currency' | 'decrement' | 'increment', ClassValue>>
}
