import { onMounted, onScopeDispose, shallowRef, toValue, watch, type MaybeRefOrGetter } from 'vue'
import type { PasswordInputProps, PasswordStrengthEstimator, PasswordStrengthState } from './types'
import type { createPasswordEstimator } from './worker-client'

type Options = Pick<PasswordInputProps, 'showStrength' | 'strengthDebounce' | 'strengthEstimator' | 'userInputs'>
/** Owns debounce, stale-result cancellation and client-only estimation. */
export function usePasswordStrength(value: MaybeRefOrGetter<string>, options: MaybeRefOrGetter<Readonly<Options>>) {
  const state = shallowRef<PasswordStrengthState>({ status: 'idle', score: null })
  let client: ReturnType<typeof createPasswordEstimator> | undefined
  let disposed = false, generation = 0
  function progress(score: PasswordStrengthState['score'], requestGeneration: number) {
    const current = toValue(options)
    if (disposed || requestGeneration !== generation || current.showStrength === false || current.strengthEstimator || !toValue(value) || state.value.status !== 'pending') return
    if (score !== null && Number.isInteger(score) && score >= 0 && score <= 4) state.value = { status: 'pending', score }
  }
  const defaultEstimator: PasswordStrengthEstimator = async (password, context) => {
    const requestGeneration = generation
    const { createPasswordEstimator } = await import('./worker-client')
    if (disposed || context.signal.aborted) throw new DOMException('Password estimate canceled', 'AbortError')
    client ??= createPasswordEstimator(progress)
    return client.estimate(password, { ...context, generation: requestGeneration })
  }
  onScopeDispose(() => { disposed = true; client?.dispose() })
  onMounted(() => {
    watch([() => toValue(value), () => toValue(options).showStrength, () => toValue(options).strengthEstimator, () => toValue(options).strengthDebounce, () => [...(toValue(options).userInputs ?? [])]],
      ([password, enabled, estimator, debounce, userInputs], previous, onCleanup) => {
        const changed = enabled !== previous[1] || estimator !== previous[2] || debounce !== previous[3] || userInputs.length !== (previous[4]?.length ?? 0) || userInputs.some((word, index) => word !== previous[4]?.[index])
        if (changed || !password) generation++
        if (enabled === false) { client?.dispose(); client = undefined }
        if (enabled === false || !password) { state.value = { status: 'idle', score: null }; return }
        const controller = new AbortController()
        let timer: ReturnType<typeof setTimeout> | undefined
        onCleanup(() => { controller.abort(); if (timer !== undefined) clearTimeout(timer) })
        state.value = { status: 'pending', score: changed ? null : state.value.score }
        const delay = Number.isFinite(debounce) ? Math.max(0, Math.min(5000, debounce ?? 0)) : 0
        const evaluate = async () => {
          timer = undefined
          try {
            const score = await (estimator ?? defaultEstimator)(password, { signal: controller.signal, userInputs })
            if (controller.signal.aborted) return
            if (!Number.isInteger(score) || score < 0 || score > 4) throw new RangeError('Invalid password strength score')
            state.value = { status: 'ready', score }
          } catch {
            if (!controller.signal.aborted) state.value = { status: 'error', score: null }
          }
        }
        if (delay === 0) void evaluate()
        else timer = setTimeout(() => { void evaluate() }, delay)
      }, { immediate: true })
  })
  return state
}
