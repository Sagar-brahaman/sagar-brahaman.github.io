import { computed, shallowRef, watch, type Ref } from 'vue'
import { tagInputLabels, type TagInputLabels, type TagInputProps, type TagInputRejectReason } from './types'

const clean = (value: string) => value.trim().replace(/\s+/gu, ' ')
const matchKey = (value: string) => clean(value).normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase()

export function useTagInput(
  props: TagInputProps,
  model: Ref<readonly string[] | undefined>,
  reject: (value: string, reason: TagInputRejectReason) => void,
) {
  const initial = [...(model.value ?? props.defaultValue ?? [])]
  const values = computed(() => model.value ?? initial)
  const draft = shallowRef('')
  const editing = shallowRef<{ index: number; original: string }>()
  const issue = shallowRef('')
  const status = shallowRef('')
  const locked = computed(() => Boolean(props.disabled || props.readonly))
  const max = computed(() => props.max && Number.isFinite(props.max) ? Math.max(0, Math.floor(props.max)) : 0)
  const atLimit = computed(() => max.value > 0 && values.value.length >= max.value)
  const messages = computed(() => ({ ...tagInputLabels, ...props.labels }))
  const suggestions = computed(() => (props.suggestions ?? []).map(option => typeof option === 'string' ? { value: option } : option))
  const suggestionsByValue = computed(() => new Map(suggestions.value.map(option => [matchKey(option.value), option])))
  const keys = computed(() => new Set(values.value.map(matchKey)))
  const options = computed(() => {
    const query = matchKey(draft.value)
    const seen = new Set<string>()
    return suggestions.value.filter(option => {
      const key = matchKey(option.value)
      if (!key || seen.has(key) || (!props.allowDuplicates && keys.value.has(key))) return false
      seen.add(key)
      return [option.label, option.value, ...(option.keywords ?? [])].some(text => text && matchKey(text).includes(query))
    })
  })

  function message(key: keyof TagInputLabels, tag = '') {
    return messages.value[key].replace(/\{tag\}|\{max\}/g, token => token === '{tag}' ? tag : String(max.value))
  }

  function display(value: string) { return suggestionsByValue.value.get(matchKey(value))?.label ?? value }
  function indexOfTag(value: string) {
    const key = matchKey(value)
    return values.value.findIndex((tag, index) => index !== editing.value?.index && matchKey(tag) === key)
  }

  function setDraft(value: string) {
    draft.value = value
    issue.value = ''
  }

  function candidate(raw: string, current: readonly string[], seen: ReadonlySet<string>) {
    const prepared = clean(props.transform?.(clean(raw)) ?? raw)
    const suggestion = suggestionsByValue.value.get(matchKey(prepared))
      ?? suggestions.value.find(option => option.label && matchKey(option.label) === matchKey(prepared))
    const value = suggestion && !suggestion.disabled ? suggestion.value : prepared
    let reason: TagInputRejectReason | undefined
    let detail: string | undefined
    if (!prepared) reason = 'invalid'
    else if (props.restrictToSuggestions && (!suggestion || suggestion.disabled)) reason = 'notInList'
    else if (!props.allowDuplicates && seen.has(matchKey(value))) reason = 'duplicate'
    else if (max.value && current.length >= max.value) reason = 'limit'
    else {
      const valid = props.validate?.(value, current)
      if (valid === false || typeof valid === 'string') {
        reason = 'invalid'
        detail = typeof valid === 'string' ? valid : undefined
      }
    }
    if (reason) {
      issue.value = detail || message(reason, value || raw)
      reject(value || raw, reason)
      return { reason }
    }
    return { value }
  }

  function append(entries: readonly string[]) {
    const next = [...values.value]
    const seen = new Set(keys.value)
    const rejected: string[] = []
    const added: string[] = []
    issue.value = ''
    for (const raw of entries) {
      if (!clean(raw)) continue
      const result = candidate(raw, next, seen)
      if (result.value === undefined) {
        if (result.reason !== 'duplicate' || entries.length === 1) rejected.push(raw.trim())
      } else {
        next.push(result.value)
        seen.add(matchKey(result.value))
        added.push(result.value)
      }
    }
    if (added.length) {
      model.value = next
      status.value = message('added', added.map(display).join(', '))
      if (!rejected.length) issue.value = ''
    }
    return { rejected, added: added.length }
  }

  function remove(index: number) {
    const value = values.value[index]
    if (locked.value || value === undefined) return
    model.value = values.value.filter((_, position) => position !== index)
    issue.value = ''
    status.value = message('removed', display(value))
  }

  function startEdit(index: number) {
    const original = values.value[index]
    if (locked.value || !props.editable || original === undefined) return false
    issue.value = ''
    editing.value = { index, original }
    return true
  }

  function cancelEdit() {
    editing.value = undefined
    issue.value = ''
  }

  function saveEdit(text: string) {
    const current = editing.value
    if (!current || locked.value) return false
    if (!clean(text)) {
      cancelEdit()
      remove(current.index)
      return true
    }
    const rest = values.value.filter((_, index) => index !== current.index)
    const { value } = candidate(text, rest, new Set(rest.map(matchKey)))
    if (value === undefined) return false
    cancelEdit()
    if (value !== current.original) {
      model.value = values.value.map((tag, index) => index === current.index ? value : tag)
      status.value = message('added', display(value))
    }
    return true
  }

  function clear() {
    if (locked.value) return
    cancelEdit()
    setDraft('')
    model.value = []
    status.value = message('cleared')
  }

  function reset() {
    cancelEdit()
    setDraft('')
    model.value = [...initial]
    status.value = ''
  }

  watch(values, list => {
    const current = editing.value
    if (current && list[current.index] !== current.original) cancelEdit()
  })
  watch(locked, value => { if (value) cancelEdit() })

  return {
    values, draft, editing, issue, status, locked, atLimit, suggestions, options,
    message, display, indexOfTag, setDraft, append, remove, startEdit, cancelEdit, saveEdit, clear, reset,
  }
}
