import type { Appearance, FieldSize } from '../types'
export type OtpInputType = 'numbers' | 'letters' | 'both'
export type OtpInputStatus = 'idle' | 'success' | 'error'
export interface OtpInputProps {
  id?: string
  name?: string
  form?: string
  label?: string
  hint?: string
  error?: string
  length?: number
  type?: OtpInputType
  status?: OtpInputStatus
  /** Hide glyphs like a PIN/password; does not change the string model. */
  mask?: boolean
  autofocus?: boolean
  required?: boolean
  disabled?: boolean
  readonly?: boolean
  appearance?: Appearance
  size?: FieldSize
  /** {index} and {length} are substituted, indices start at 1. */
  slotLabel?: string
}
