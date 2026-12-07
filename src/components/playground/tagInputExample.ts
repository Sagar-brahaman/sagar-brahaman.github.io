import { tagInputLabels } from '../ui/tag-input/types'
import type { PropValue } from './types'

export function tagInputItems(value: PropValue | undefined): string[] {
  if (typeof value === 'string') return value.split(/[,;]/).map(tag => tag.trim()).filter(Boolean)
  return Array.isArray(value) ? value.filter((tag): tag is string => typeof tag === 'string' && Boolean(tag)) : []
}

export function localizedTagInputLabels(t: (message: string) => string) {
  return Object.fromEntries(Object.entries(tagInputLabels).map(([key, message]) => [key, t(message)]))
}
