import type { Appearance, FieldSize } from '../types'

export type EmailInputVariant = 'plain' | 'combined'
export interface EmailInputState {
  value: string
  localPart: string
  domain: string
  isValid: boolean
}
export interface EmailInputProps {
  id?: string
  name?: string
  form?: string
  label?: string
  hint?: string
  error?: string
  variant?: EmailInputVariant
  /** Domain suggestions, with or without @. Never rewrites an existing address. */
  domains?: readonly string[]
  /** Offer preset completions after @ in plain mode. Defaults to true. */
  suggestDomains?: boolean
  /** Combined mode: align the local part toward the domain, or the field start. */
  localPartAlign?: 'start' | 'end'
  /** Initial domain for an empty composed input. Otherwise the first suggestion is used. */
  defaultDomain?: string
  domainLabel?: string
  showIcon?: boolean
  appearance?: Appearance
  size?: FieldSize
  placeholder?: string
  disabled?: boolean
  readonly?: boolean
  required?: boolean
}
