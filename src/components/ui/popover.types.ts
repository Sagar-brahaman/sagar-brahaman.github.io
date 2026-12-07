import type { ModalInitialFocus } from '@palmui/vue-modal'
import type { AnchoredPlacement } from './useAnchoredPopover'

export type PopoverSide = AnchoredPlacement
export type PopoverAlign = 'start' | 'center' | 'end'

export interface PopoverProps {
  label?: string
  title?: string
  description?: string
  side?: PopoverSide
  align?: PopoverAlign
  initialFocus?: ModalInitialFocus
  defaultOpen?: boolean
  disabled?: boolean
  closeOnOutside?: boolean
  showClose?: boolean
  closeLabel?: string
}

export interface PopoverControls {
  show: () => void
  close: () => void
  toggle: () => void
}

export interface PopoverTriggerProps {
  id: string
  type: 'button'
  disabled: boolean
  'aria-haspopup': 'dialog'
  'aria-expanded': boolean
  'aria-controls'?: string
  onClick: (event: MouseEvent) => void
}

export interface PopoverTriggerSlot extends PopoverControls {
  open: boolean
  triggerProps: PopoverTriggerProps
}

export interface PopoverContentSlot {
  close: () => void
}
