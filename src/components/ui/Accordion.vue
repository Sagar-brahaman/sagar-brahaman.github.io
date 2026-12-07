<script setup lang="ts">
import { computed } from 'vue'
import Collapsible from './Collapsible.vue'
import type { AccordionItem, AccordionProps } from './disclosure.types'

const { items, variant = 'default', indicator, multiple = false, animate = true, headingLevel = 3 } = defineProps<AccordionProps>()
const model = defineModel<readonly string[]>({ default: () => [] })
defineSlots<{
  trigger?(context: { item: AccordionItem; open: boolean }): unknown
  item?(context: { item: AccordionItem; open: boolean }): unknown
}>()

const activeIndicator = computed(() => indicator ?? (variant === 'plus' ? 'plus' : 'chevron'))
const openValues = computed(() => {
  const known = new Set(items.map(item => item.value))
  const open = model.value.filter(value => known.has(value))
  return new Set(multiple ? open : open.slice(0, 1))
})

function update(item: AccordionItem, open: boolean) {
  if (item.disabled) return
  const next = new Set(openValues.value)
  if (open) {
    if (!multiple) next.clear()
    next.add(item.value)
  } else {
    next.delete(item.value)
  }
  model.value = [...next]
}

function navigate(event: KeyboardEvent) {
  if (event.defaultPrevented || !['ArrowUp', 'ArrowDown', 'Home', 'End'].includes(event.key)) return
  const host = event.currentTarget as HTMLElement
  const triggers = [...host.querySelectorAll<HTMLButtonElement>(':scope > .palm-ui-collapsible > .palm-ui-disclosure__heading > .palm-ui-disclosure__trigger:not(:disabled)')]
  const index = triggers.findIndex(trigger => trigger === event.target)
  if (index < 0) return
  event.preventDefault()
  const next = event.key === 'Home' ? 0
    : event.key === 'End' ? triggers.length - 1
    : (index + (event.key === 'ArrowDown' ? 1 : -1) + triggers.length) % triggers.length
  triggers[next]?.focus()
}
</script>

<template>
  <div class="palm-ui-accordion" :data-variant="variant" @keydown="navigate">
    <Collapsible
      v-for="item in items"
      :key="item.value"
      :label="item.label"
      :open="openValues.has(item.value)"
      :disabled="item.disabled"
      :animate="animate"
      :indicator="activeIndicator"
      :heading-level="headingLevel"
      @update:open="update(item, $event === true)"
    >
      <template v-if="$slots.trigger" #trigger="{ open }">
        <slot name="trigger" :item="item" :open="open" />
      </template>
      <template #default="{ open }">
        <slot name="item" :item="item" :open="open">{{ item.content }}</slot>
      </template>
    </Collapsible>
  </div>
</template>
