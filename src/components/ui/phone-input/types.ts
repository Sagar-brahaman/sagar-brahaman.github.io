import type { CountryCode } from 'libphonenumber-js'
import type { Appearance, FieldSize } from '../types'

export type PhoneCountry = CountryCode
export type PhoneInputVariant = 'plain' | 'split' | 'combined'
export type PhoneCountryDisplay = 'code' | 'flag'
export interface PhoneCountryOption {
  code: CountryCode
  name: string
  callingCode: string
}
export interface PhoneInputState {
  country: CountryCode
  callingCode: string
  nationalNumber: string
  value: string
  formatted: string
  isPossible: boolean
}
export interface PhoneInputProps {
  id?: string
  name?: string
  form?: string
  label?: string
  hint?: string
  error?: string
  variant?: PhoneInputVariant
  /** Include the dialing code in the number text. Defaults to true for plain, false otherwise. */
  showCallingCode?: boolean
  countryDisplay?: PhoneCountryDisplay
  countries?: readonly CountryCode[]
  locale?: string
  countryNames?: Partial<Record<CountryCode, string>>
  countryLabel?: string
  appearance?: Appearance
  size?: FieldSize
  placeholder?: string
  disabled?: boolean
  readonly?: boolean
  required?: boolean
  /** Validate number length using the country metadata, without rejecting future allocations. */
  validate?: boolean
}
