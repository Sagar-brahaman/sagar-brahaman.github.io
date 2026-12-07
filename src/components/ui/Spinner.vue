<script setup lang="ts">
import { onMounted, shallowRef, watch } from 'vue'
import type { FeedbackSize, FeedbackTone, SpinnerVariant } from './feedback.types'

const { active = true, variant = 'ring', size = 'md', tone = 'current', delay = 0, label = 'Загрузка', speed = 1 } = defineProps<{
  active?: boolean
  variant?: SpinnerVariant
  size?: FeedbackSize
  tone?: FeedbackTone
  delay?: number
  label?: string
  speed?: number
}>()
const visible = shallowRef(active && !(delay > 0))
onMounted(() => {
  watch([() => active, () => delay], ([running, wait], _, onCleanup) => {
    visible.value = running && !(Number.isFinite(wait) && wait > 0)
    if (!running || visible.value) return
    const timer = setTimeout(() => { visible.value = true }, wait)
    onCleanup(() => clearTimeout(timer))
  }, { immediate: true })
})
</script>

<template>
  <span v-if="visible" class="palm-ui-spinner" role="status" :aria-label="label" :data-variant="variant"
    :data-size="size" :data-tone="tone" :style="{ '--palm-ui-spinner-duration': `${1 / (Number.isFinite(speed) && speed > 0 ? speed : 1)}s` }">
    <svg v-if="variant === 'ring' || variant === 'youtube'" viewBox="0 0 40 40" aria-hidden="true">
      <circle v-if="variant === 'ring'" class="palm-ui-spinner__track" cx="20" cy="20" r="16" />
      <circle class="palm-ui-spinner__arc" cx="20" cy="20" r="16" pathLength="100" />
    </svg>
    <template v-else-if="variant === 'dots' || variant === 'bars' || variant === 'spokes'">
      <span v-for="index in variant === 'spokes' ? 8 : 3" :key="index" class="palm-ui-spinner__part"
        :style="{ '--palm-ui-spinner-index': index - 1 }" aria-hidden="true" />
    </template>
    <span v-else class="palm-ui-spinner__part" aria-hidden="true" />
  </span>
</template>
