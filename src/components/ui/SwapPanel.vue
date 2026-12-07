<script setup lang="ts">
import { computed, nextTick, useTemplateRef, watch, type ComponentPublicInstance } from 'vue'
import { IconArrowsUpDown } from '@tabler/icons-vue'
import IconButton from './IconButton.vue'

const { label = 'Поменять поля местами', disabled = false, animate = true } = defineProps<{
  label?: string
  disabled?: boolean
  animate?: boolean
}>()
const swapped = defineModel<boolean>('swapped', { default: false })
defineSlots<{ first(): unknown; second(): unknown }>()
const panel = useTemplateRef<ComponentPublicInstance>('panel')

const order = computed(() => swapped.value
  ? ['second', 'action', 'first'] as const
  : ['first', 'action', 'second'] as const)

watch(swapped, () => {
  const root = panel.value?.$el as HTMLElement | undefined
  if (!root) return
  const document = root.ownerDocument
  const focused = document.activeElement
  if (!(focused instanceof HTMLElement) || !root.contains(focused)) return

  // Reordering keyed DOM nodes can drop focus even when Vue reuses the node.
  void nextTick(() => {
    if (focused.isConnected && document.activeElement === document.body) {
      focused.focus({ preventScroll: true })
    }
  })
})
</script>

<template>
  <TransitionGroup
    ref="panel"
    tag="div"
    name="palm-ui-swap-panel"
    class="palm-ui-swap-panel"
    :data-swapped="swapped || undefined"
    :data-animate="animate || undefined"
  >
    <div
      v-for="part in order"
      :key="part"
      :class="part === 'action' ? 'palm-ui-swap-panel__action' : 'palm-ui-swap-panel__row'"
    >
      <IconButton
        v-if="part === 'action'"
        :label="label"
        :disabled="disabled"
        :aria-pressed="swapped"
        variant="secondary"
        type="button"
        @click="swapped = !swapped"
      >
        <IconArrowsUpDown class="palm-ui-swap-panel__icon" :size="18" />
      </IconButton>
      <slot v-else :name="part" />
    </div>
  </TransitionGroup>
</template>
