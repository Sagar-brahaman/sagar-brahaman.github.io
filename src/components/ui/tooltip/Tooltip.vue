<script setup lang="ts">
import { cloneVNode, withDirectives, type VNode } from 'vue'
import { vTooltip } from './vTooltip'
import type { TooltipOptions } from './types'

defineOptions({ inheritAttrs: false })
const props = defineProps<TooltipOptions>()
const slots = defineSlots<{ default(): VNode[] }>()

// A single-root trigger keeps its native focus, layout and events.
const Trigger = () => {
  const children = slots.default()
  const elements = children.filter(child => ['string', 'object', 'function'].includes(typeof child.type))
  if (elements.length !== 1) return children
  return withDirectives(cloneVNode(elements[0]!), [[vTooltip, { ...props }]])
}
</script>

<template>
  <Trigger />
</template>
