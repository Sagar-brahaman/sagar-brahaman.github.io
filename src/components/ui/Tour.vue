<script setup lang="ts">
import { computed, nextTick, shallowRef, useTemplateRef, watch } from 'vue'
import { IconX } from '@tabler/icons-vue'
import Button from './Button.vue'
import Dialog from './Dialog.vue'
import Progress from './Progress.vue'
import type { TourProgress, TourStep } from './feedback.types'

const open = defineModel<boolean>({ default: false })
const step = defineModel<number>('step', { default: 0 })
const { steps, progress = 'fraction', labels, spotlightPadding = 8 } = defineProps<{
  steps: readonly TourStep[]
  progress?: TourProgress
  spotlightPadding?: number
  labels?: Partial<{ back: string; next: string; finish: string; skip: string; close: string; progress: string }>
}>()
const emit = defineEmits<{ finish: []; skip: [] }>()
defineSlots<{ default?(props: { step: TourStep; index: number }): unknown }>()
const index = computed(() => Number.isFinite(step.value) ? Math.min(steps.length - 1, Math.max(0, Math.trunc(step.value))) : 0)
const current = computed(() => steps[index.value])
const visible = computed({ get: () => open.value && !!current.value, set: value => { open.value = value } })
const panel = useTemplateRef<HTMLElement>('card')
const bounds = shallowRef<DOMRectReadOnly>()
const position = shallowRef<{ x: number; y: number }>()
const padding = computed(() => Number.isFinite(spotlightPadding) ? Math.min(48, Math.max(0, spotlightPadding)) : 8)
const spotlight = computed(() => {
  const rect = bounds.value
  if (!rect) return
  return { left: `${rect.left - padding.value}px`, top: `${rect.top - padding.value}px`,
    width: `${rect.width + padding.value * 2}px`, height: `${rect.height + padding.value * 2}px` }
})

watch([visible, current, panel, padding], async ([show, item, card], _, onCleanup) => {
  bounds.value = undefined
  position.value = undefined
  if (!show || !item || !card) return
  const document = card.ownerDocument
  const view = document.defaultView
  if (!view) return
  const anchor = item.target
  let target: HTMLElement | null = null
  if (typeof anchor === 'string') {
    try { target = document.querySelector<HTMLElement>(anchor) } catch { target = null }
  } else target = typeof anchor === 'function' ? anchor() : anchor ?? null
  if (!target?.getClientRects().length) return

  let cancelled = false
  const viewport = view.visualViewport
  function update(): void {
    if (cancelled || !target?.isConnected || !target.getClientRects().length) {
      bounds.value = undefined
      position.value = undefined
      return
    }
    const rect = target.getBoundingClientRect()
    const width = viewport?.width ?? view!.innerWidth
    const height = viewport?.height ?? view!.innerHeight
    const left = viewport?.offsetLeft ?? 0
    const top = viewport?.offsetTop ?? 0
    if (rect.bottom <= top || rect.top >= top + height || rect.right <= left || rect.left >= left + width) {
      bounds.value = undefined
      position.value = undefined
      return
    }
    bounds.value = rect
    const gap = padding.value + 12
    const below = rect.bottom + gap
    const above = rect.top - card!.offsetHeight - gap
    const y = below + card!.offsetHeight <= top + height - 12 || above < top + 12 ? below : above
    position.value = {
      x: Math.max(left + 12, Math.min(rect.left, left + width - card!.offsetWidth - 12)),
      y: Math.max(top + 12, Math.min(y, top + height - card!.offsetHeight - 12)),
    }
  }
  const observer = new ResizeObserver(update)
  observer.observe(target)
  observer.observe(card)
  view.addEventListener('resize', update)
  view.addEventListener('scroll', update, true)
  viewport?.addEventListener('resize', update)
  onCleanup(() => {
    cancelled = true
    observer.disconnect()
    view.removeEventListener('resize', update)
    view.removeEventListener('scroll', update, true)
    viewport?.removeEventListener('resize', update)
  })
  await nextTick()
  if (cancelled) return
  const rect = target.getBoundingClientRect()
  if (rect.top < 0 || rect.bottom > (viewport?.height ?? view.innerHeight)) target.scrollIntoView({ block: 'center', behavior: 'instant' })
  update()
}, { flush: 'post' })

function back(): void { if (index.value > 0) step.value = index.value - 1 }
function next(): void {
  if (index.value < steps.length - 1) step.value = index.value + 1
  else { visible.value = false; emit('finish') }
}
function skip(): void { visible.value = false; emit('skip') }
function handleKeys(event: KeyboardEvent): void {
  if (event.altKey || event.ctrlKey || event.metaKey
    || event.target instanceof Element && event.target.closest('input, textarea, select, [contenteditable]')) return
  if (event.key === 'ArrowLeft') { event.preventDefault(); back() }
  if (event.key === 'ArrowRight') { event.preventDefault(); next() }
}
</script>

<template>
  <Dialog v-if="current" v-model="visible" :title="current.title" class="palm-ui-tour" :close-on-backdrop="false" :lock-scroll="false"
    initial-focus=".palm-ui-tour__next" @close="$event.reason === 'escape' && emit('skip')">
    <template #header><span hidden /></template>
    <div v-if="spotlight" class="palm-ui-tour__spotlight" :style="spotlight" aria-hidden="true" />
    <div v-else class="palm-ui-tour__shade" aria-hidden="true" />
    <section ref="card" class="palm-ui-tour__card" :data-anchored="!!position || undefined" @keydown="handleKeys"
      :style="{ '--palm-ui-tour-left': position ? `${position.x}px` : undefined, '--palm-ui-tour-top': position ? `${position.y}px` : undefined }">
      <header class="palm-ui-feedback-heading">
        <h2 aria-live="polite">{{ current.title }}</h2>
        <button type="button" class="palm-ui-dialog__close" :aria-label="labels?.close ?? 'Закрыть'" @click="skip"><IconX :size="18" aria-hidden="true" /></button>
      </header>
      <p v-if="current.description">{{ current.description }}</p>
      <slot :step="current" :index="index" />
      <Progress v-if="progress === 'bar'" :value="index + 1" :max="steps.length" :label="labels?.progress ?? 'Прогресс тура'" size="sm" />
      <span v-else-if="progress === 'dots'" class="palm-ui-tour__dots" :aria-label="`${index + 1} / ${steps.length}`">
        <span v-for="(_, i) in steps" :key="i" :data-current="i === index || undefined" aria-hidden="true" />
      </span>
      <div class="palm-ui-feedback-actions">
        <Button variant="ghost" size="sm" @click="skip">{{ labels?.skip ?? 'Пропустить' }}</Button>
        <span v-if="progress === 'fraction'" class="palm-ui-tour__fraction">{{ index + 1 }} / {{ steps.length }}</span>
        <Button v-if="index > 0" variant="ghost" size="sm" @click="back">{{ labels?.back ?? 'Назад' }}</Button>
        <Button class="palm-ui-tour__next" size="sm" @click="next">{{ index + 1 < steps.length ? labels?.next ?? 'Далее' : labels?.finish ?? 'Готово' }}</Button>
      </div>
    </section>
  </Dialog>
</template>
