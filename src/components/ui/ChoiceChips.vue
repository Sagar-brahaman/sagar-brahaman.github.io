<script setup lang="ts">
import { computed, onMounted, onScopeDispose, useTemplateRef, watch } from 'vue'
import { IconCheck, IconPlus } from '@tabler/icons-vue'
import type { ChoiceChipOption, ChoiceChipsProps, ChoiceChipsValue } from './choice-chips.types'

const { options, label, mode = 'multiple', variant = 'solid', disabled = false, animate = true } =
  defineProps<ChoiceChipsProps>()
const model = defineModel<ChoiceChipsValue>({ default: null })
defineSlots<{ icon?(props: { option: ChoiceChipOption; selected: boolean }): unknown }>()

const root = useTemplateRef<HTMLDivElement>('root')
const single = computed(() => mode === 'single')
const selected = computed(() => {
  const value = model.value
  if (value === null) return new Set<ChoiceChipOption['value']>()
  if (typeof value === 'string' || typeof value === 'number') return new Set([value])
  return new Set(single.value ? value.slice(0, 1) : value)
})
const enabled = computed(() => disabled ? [] : options.flatMap((option, index) => option.disabled ? [] : [index]))
const tabStop = computed(() => enabled.value.find(index => selected.value.has(options[index]!.value)) ?? enabled.value[0])

function choose(option: ChoiceChipOption) {
  if (disabled || option.disabled) return
  if (single.value) {
    if (model.value !== option.value) model.value = option.value
    return
  }

  const next = new Set(selected.value)
  if (next.has(option.value)) next.delete(option.value)
  else next.add(option.value)
  model.value = [...next]
}

function keyboard(event: KeyboardEvent, index: number) {
  if (!single.value || !['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'].includes(event.key)) return
  const indices = enabled.value
  const position = indices.indexOf(index)
  if (position < 0) return
  event.preventDefault()
  const rtl = getComputedStyle(event.currentTarget as Element).direction === 'rtl'
  const backwards = event.key === 'ArrowUp' || event.key === (rtl ? 'ArrowRight' : 'ArrowLeft')
  const next = event.key === 'Home' ? indices[0]
    : event.key === 'End' ? indices.at(-1)
    : indices[(position + (backwards ? -1 : 1) + indices.length) % indices.length]
  if (next === undefined) return
  choose(options[next]!)
  root.value?.querySelectorAll<HTMLButtonElement>('.palm-ui-choice-chip')[next]?.focus()
}

const animationId = 'palm-ui-choice-chip-pop'
function stopPop(element: HTMLElement) {
  for (const animation of element.getAnimations()) if (animation.id === animationId) animation.cancel()
}

let disposeMotion: (() => void) | undefined
onMounted(() => {
  const host = root.value
  const view = host?.ownerDocument.defaultView
  if (!host || !view || typeof host.animate !== 'function') return
  const preference = view.matchMedia('(prefers-reduced-motion: reduce)')
  const stopAll = () => host.querySelectorAll<HTMLButtonElement>('.palm-ui-choice-chip').forEach(stopPop)
  const preferenceChanged = () => { if (preference.matches) stopAll() }
  preference.addEventListener('change', preferenceChanged)

  const stop = watch([selected, () => animate, () => disabled], ([next, motion, groupDisabled], [previous]) => {
    if (!motion || groupDisabled || preference.matches) {
      stopAll()
      return
    }
    const css = view.getComputedStyle(host)
    const time = css.getPropertyValue('--palm-choice-chip-motion-duration').trim()
    const duration = Number.parseFloat(time) * (time.endsWith('ms') ? 1 : 1000)
    if (!Number.isFinite(duration) || duration <= 0) return
    const easing = css.getPropertyValue('--palm-motion-easing-standard').trim() || 'ease-out'
    host.querySelectorAll<HTMLButtonElement>('.palm-ui-choice-chip').forEach((button, index) => {
      const option = options[index]
      if (!option || button.disabled || next.has(option.value) === previous.has(option.value)) return
      stopPop(button)
      const animation = button.animate([
        { scale: '1', easing },
        { scale: '1.12', offset: .35, easing },
        { scale: '1' },
      ], { duration })
      animation.id = animationId
    })
  }, { flush: 'post' })

  disposeMotion = () => {
    stop()
    stopAll()
    preference.removeEventListener('change', preferenceChanged)
  }
})
onScopeDispose(() => disposeMotion?.())
</script>

<template>
  <div
    ref="root"
    class="palm-ui-choice-chips"
    :role="single ? 'radiogroup' : 'group'"
    :aria-label="label"
    :aria-disabled="disabled || undefined"
    :data-variant="variant"
  >
    <button
      v-for="(option, index) in options"
      :key="option.value"
      class="palm-ui-choice-chip"
      type="button"
      :role="single ? 'radio' : undefined"
      :aria-checked="single ? selected.has(option.value) : undefined"
      :aria-pressed="single ? undefined : selected.has(option.value)"
      :disabled="disabled || option.disabled"
      :tabindex="single ? (index === tabStop ? 0 : -1) : undefined"
      :data-selected="selected.has(option.value) || undefined"
      @click="choose(option)"
      @keydown="keyboard($event, index)"
    >
      <span v-if="option.icon || $slots.icon" class="palm-ui-choice-chip__icon" aria-hidden="true">
        <slot name="icon" :option="option" :selected="selected.has(option.value)">
          <component :is="option.icon" v-if="option.icon" :size="16" />
        </slot>
      </span>
      <span class="palm-ui-choice-chip__label">{{ option.label }}</span>
      <component
        :is="selected.has(option.value) ? IconCheck : IconPlus"
        v-if="variant !== 'solid'"
        class="palm-ui-choice-chip__mark"
        :size="14"
        aria-hidden="true"
      />
    </button>
  </div>
</template>
