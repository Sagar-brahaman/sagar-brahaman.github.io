import type { Tone, FieldSize } from './types'
export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'text'

export const underlineButtonEffects = ['underline-left', 'underline-right', 'underline-center'] as const
export const iconButtonEffects = [
  'none', 'bloom', 'volt', 'fill-up', 'fill-down', 'fill-left', 'fill-right', 'fill-x', 'fill-y',
  'shadow-grow', 'glow', 'border-draw', 'pulse', 'hard-shadow', 'brutalist', 'shadow-slide', 'ring-pulse',
] as const
export const buttonEffects = [...iconButtonEffects, 'phenomenon', ...underlineButtonEffects] as const
export type ButtonEffect = typeof buttonEffects[number]
export type IconButtonEffect = typeof iconButtonEffects[number]
export function isUnderlineButtonEffect(value: unknown): value is typeof underlineButtonEffects[number] {
  return underlineButtonEffects.some(effect => effect === value)
}
export interface ButtonProps {
  variant?: ButtonVariant
  size?: FieldSize
  tone?: Tone
  effect?: ButtonEffect
  loading?: boolean
  disabled?: boolean
  type?: 'button' | 'submit' | 'reset'
}
export interface ButtonSlotContext { loading: boolean; disabled: boolean }
export interface IconButtonProps extends Omit<ButtonProps, 'effect'> { label: string; effect?: IconButtonEffect }
