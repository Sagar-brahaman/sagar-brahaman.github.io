import type { Appearance, FieldSize, FieldVariant, UnderlineOrigin, FieldCounterMode } from '../types'
import type { InputAdornmentContext } from '../input/types'

export type PasswordStrengthScore = 0 | 1 | 2 | 3 | 4
export type PasswordStrengthVariant = 'segments' | 'progress'
export interface PasswordStrengthState {
  status: 'idle' | 'pending' | 'ready' | 'error'
  /** Latest completed assessment. Only ready describes the exact current value. */
  score: PasswordStrengthScore | null
}
export interface PasswordStrengthContext { signal: AbortSignal; userInputs: readonly string[] }
export type PasswordStrengthEstimator = (value: string, context: PasswordStrengthContext) => PasswordStrengthScore | Promise<PasswordStrengthScore>
export interface PasswordInputSlotContext extends InputAdornmentContext { visible: boolean; toggleVisibility(): void }
export interface PasswordInputProps {
  id?: string
  name?: string
  form?: string
  label?: string
  hint?: string
  error?: string
  placeholder?: string
  autocomplete?: string
  disabled?: boolean
  readonly?: boolean
  required?: boolean
  maxlength?: number
  counter?: FieldCounterMode
  appearance?: Appearance
  size?: FieldSize
  variant?: FieldVariant
  underlineOrigin?: UnderlineOrigin
  showIcon?: boolean
  showToggle?: boolean
  showStrength?: boolean
  strengthVariant?: PasswordStrengthVariant
  /** Optional debounce in milliseconds. Defaults to 0 for evaluation during input. */
  strengthDebounce?: number
  /** Optional local evaluator. Replaced/removed evaluations receive an aborted signal. */
  strengthEstimator?: PasswordStrengthEstimator
  /** Names, email or product words the default estimator should consider guessable. */
  userInputs?: readonly string[]
  strengthLabels?: Partial<Record<PasswordStrengthScore | Exclude<PasswordStrengthState['status'], 'ready'>, string>>
  strengthLabel?: string
  showPasswordLabel?: string
  hidePasswordLabel?: string
}
