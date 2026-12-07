import { computed, toValue, type MaybeRefOrGetter } from 'vue'
import type { PlaygroundValues, PropValue } from './types'
export function usePreviewValues(source: MaybeRefOrGetter<Readonly<PlaygroundValues>>, update: (key: string, value: PropValue) => void) {
  const text = (key: string, fallback = '') => { const value = toValue(source)[key]; return typeof value === 'string' ? value : fallback }
  const number = (key: string) => { const value = toValue(source)[key]; return typeof value === 'number' && Number.isFinite(value) ? value : undefined }
  const flag = (key: string) => toValue(source)[key] === true
  function choice<const T extends string>(key: string, options: readonly T[], fallback: T): T { const value = text(key); return options.includes(value as T) ? value as T : fallback }
  const modelText = computed({ get: () => text('value'), set: (value: string) => update('value', value) })
  const modelFlag = computed({ get: () => flag('value'), set: (value: boolean) => update('value', value) })
  return { text, number, flag, choice, modelText, modelFlag, setModel: (value: PropValue | undefined) => update('value', value ?? null) }
}
