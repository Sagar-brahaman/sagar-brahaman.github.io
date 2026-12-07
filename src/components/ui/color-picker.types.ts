import type { Appearance, FieldSize } from './types'

export interface ColorPickerProps {
  label?: string
  appearance?: Appearance
  size?: FieldSize
  radius?: 'soft' | 'sharp' | 'smooth' | 'rounded'
  clearable?: boolean
  disabled?: boolean
  readonly?: boolean
  locale?: 'en' | 'ru'
}
