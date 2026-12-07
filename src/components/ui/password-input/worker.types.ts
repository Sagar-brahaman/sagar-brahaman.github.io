import type { PasswordStrengthScore } from './types'
export interface StrengthRequest { id: number; value: string; userInputs: readonly string[] }
export type StrengthResponse = { id: number; score: PasswordStrengthScore } | { id: number; error: true }
