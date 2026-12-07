import type { Appearance, FieldSize } from '../types'

export interface TagInputSuggestion {
  value: string
  label?: string
  description?: string
  keywords?: readonly string[]
  disabled?: boolean
}

export type TagInputBackspace = 'edit' | 'select' | 'remove'
export type TagInputRejectReason = 'invalid' | 'duplicate' | 'limit' | 'notInList'

export const tagInputLabels = {
  remove: 'Удалить {tag}',
  edit: 'Изменить {tag}',
  added: 'Добавлено: {tag}',
  removed: 'Удалено: {tag}',
  cleared: 'Теги удалены',
  clear: 'Очистить теги',
  suggestions: 'Подсказки для тегов',
  invalid: 'Недопустимый тег «{tag}»',
  duplicate: 'Тег «{tag}» уже добавлен',
  notInList: 'Выберите тег из подсказок',
  limit: 'Достигнут лимит тегов ({max})',
  required: 'Добавьте хотя бы один тег',
}

export type TagInputLabels = typeof tagInputLabels

export interface TagInputProps {
  label?: string
  hint?: string
  error?: string
  placeholder?: string
  name?: string
  form?: string
  defaultValue?: readonly string[]
  suggestions?: readonly (string | TagInputSuggestion)[]
  delimiters?: readonly string[]
  max?: number
  validate?: (tag: string, tags: readonly string[]) => boolean | string
  transform?: (tag: string) => string
  appearance?: Appearance
  size?: FieldSize
  chipVariant?: 'solid' | 'outline'
  backspace?: TagInputBackspace
  editable?: boolean
  addOnBlur?: boolean
  addOnPaste?: boolean
  allowDuplicates?: boolean
  restrictToSuggestions?: boolean
  openOnFocus?: boolean
  clearable?: boolean
  disabled?: boolean
  readonly?: boolean
  required?: boolean
  labels?: Partial<TagInputLabels>
}
