import { computed, nextTick, onMounted, onScopeDispose, shallowRef, watch, watchEffect, type Ref } from 'vue'
import type { OtpInputProps } from './types'
import { useFormReset } from '../useFormReset'

export function useOtpInput(props: Readonly<OtpInputProps>, model: Ref<string>, inputs: Readonly<Ref<HTMLInputElement[] | null>>, hidden: Readonly<Ref<HTMLInputElement | null>>, complete: (value: string) => void) {
  const length = computed(() => Math.max(1, Math.min(32, Math.trunc(Number.isFinite(props.length) ? props.length! : 6))))
  function characters(value: string) {
    const pattern = props.type === 'letters' ? /^[a-z]$/i : props.type === 'both' ? /^[a-z0-9]$/i : /^[0-9]$/
    return [...value.normalize('NFKC')].map(char => {
      const code = char.charCodeAt(0)
      return code >= 0x660 && code <= 0x669 ? String(code - 0x660) : code >= 0x6f0 && code <= 0x6f9 ? String(code - 0x6f0) : char
    }).filter(char => pattern.test(char))
  }
  const normalize = (value: string) => characters(value).slice(0, length.value)
  const slots = shallowRef(Array.from({ length: length.value }, (_, i) => normalize(model.value)[i] ?? ''))
  const initial = model.value
  const active = shallowRef(0), focused = shallowRef(false)
  const composing = new Set<number>()
  let disposed = false, accepted: string | undefined, atEnd = false
  const full = computed(() => slots.value.length === length.value && slots.value.every(Boolean))
  const value = computed(() => slots.value.join(''))
  const field = (index: number) => inputs.value?.find(el => Number(el.dataset.index) === index)
  function restoreDOM() { inputs.value?.forEach(el => { el.value = slots.value[Number(el.dataset.index)] ?? '' }) }
  function focus(index = slots.value.findIndex(char => !char)): void {
    atEnd = false
    active.value = Math.max(0, Math.min(length.value - 1, index < 0 ? length.value - 1 : index))
    const el = field(active.value)
    el?.focus(); el?.select()
  }
  function publish(next: string[]): void {
    const wasFull = full.value, before = value.value
    slots.value = next
    accepted = value.value
    model.value = value.value
    if (hidden.value) hidden.value.value = value.value
    restoreDOM()
    if (full.value && (!wasFull || before !== value.value)) complete(value.value)
    void nextTick(() => { if (!disposed && accepted !== undefined && model.value !== accepted) sync(model.value) })
  }
  function edit(raw: string, index: number): void {
    if (props.disabled || props.readonly) { restoreDOM(); return }
    const chars = characters(raw)
    if (!chars.length && raw) { restoreDOM(); return }
    const start = chars.length >= length.value ? 0 : index
    const next = [...slots.value]
    if (!chars.length) next[index] = ''
    else chars.slice(0, length.value - start).forEach((char, offset) => { next[start + offset] = char })
    publish(next)
    focus(Math.min(length.value - 1, start + Math.max(chars.length, 0)))
    atEnd = full.value && start + chars.length >= length.value
  }
  function onInput(event: Event, index: number) {
    if (composing.has(index) || (event instanceof InputEvent && event.isComposing)) return
    edit((event.target as HTMLInputElement).value, index)
  }
  function paste(event: ClipboardEvent, index: number) {
    if (!event.clipboardData) return
    event.preventDefault(); edit(event.clipboardData.getData('text/plain'), index)
  }
  function keydown(event: KeyboardEvent, index: number) {
    if (event.isComposing || composing.has(index) || event.ctrlKey || event.metaKey || event.altKey) return
    const target = event.key === 'ArrowLeft' ? index - 1 : event.key === 'ArrowRight' ? index + 1 : event.key === 'Home' ? 0 : event.key === 'End' ? length.value - 1 : undefined
    if (target !== undefined) { event.preventDefault(); focus(target); return }
    if (props.disabled || props.readonly) return
    if (atEnd && index === length.value - 1 && event.key.length === 1) { event.preventDefault(); return }
    if (event.key === 'Backspace' || event.key === 'Delete') {
      event.preventDefault()
      if (event.key === 'Backspace' && !slots.value[index]) focus(index - 1)
      else { const next = [...slots.value]; next[index] = ''; publish(next); focus(index) }
    } else if (event.key.length === 1 && !characters(event.key).length) event.preventDefault()
  }
  function sync(raw: string) {
    const chars = normalize(raw)
    slots.value = Array.from({ length: length.value }, (_, i) => chars[i] ?? '')
    active.value = Math.min(active.value, length.value - 1)
    restoreDOM()
  }
  watch(model, raw => { if (raw !== accepted) sync(raw); accepted = undefined }, { flush: 'sync' })
  watch([length, () => props.type], () => {
    const refocus = inputs.value?.some(el => el === el.ownerDocument.activeElement)
    sync(value.value); model.value = value.value
    if (refocus) void nextTick(() => { if (!disposed && !props.disabled) focus(active.value) })
  })
  watch([() => props.disabled, () => props.readonly], ([disabled, readonly]) => {
    if (disabled || readonly) { composing.clear(); atEnd = false; restoreDOM() }
  }, { flush: 'sync' })
  watchEffect(() => {
    const unavailable = props.disabled || props.readonly
    const message = unavailable ? '' : !value.value ? props.required ? 'Введите код подтверждения.' : '' : full.value ? '' : `Введите код из ${length.value} символов.`
    field(0)?.setCustomValidity(message)
  }, { flush: 'sync' })
  useFormReset(() => field(0) ?? null, () => {
    sync(initial)
    model.value = initial
    void nextTick(() => { if (!disposed && model.value !== initial) sync(model.value) })
  }, () => props.form)
  onMounted(() => { if (props.autofocus && !props.disabled) focus(0) })
  onScopeDispose(() => { disposed = true; composing.clear() })
  return { length, slots, value, active, focused, focus, activate: (index: number) => { active.value = index; atEnd = false }, onInput, paste, keydown, compositionStart: (index: number) => composing.add(index), compositionEnd: (event: CompositionEvent, index: number) => { if (composing.delete(index)) onInput(event, index); else restoreDOM() } }
}
