import type { Appearance, FieldSize } from './types'

export interface InputGroupProps {
  controlId?: string
  label: string
  hint?: string
  error?: string
  appearance?: Appearance
  size?: FieldSize
  showDividers?: boolean
  required?: boolean
  disabled?: boolean
  readonly?: boolean
}

export interface InputGroupSlotContext {
  id: string
  describedBy?: string
  invalid: boolean
  required: boolean
  disabled: boolean
  readonly: boolean
}
