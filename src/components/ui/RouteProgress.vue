<script setup lang="ts">
import { computed, onMounted, shallowRef, watch } from 'vue'
import Progress from './Progress.vue'
import type { FeedbackTone } from './feedback.types'

const active = defineModel<boolean>('active', { default: false })
const { value, delay = 150, finishDelay = 220, label = 'Загрузка страницы', tone = 'accent', position = 'fixed' } = defineProps<{
  value?: number
  delay?: number
  finishDelay?: number
  label?: string
  tone?: FeedbackTone
  position?: 'fixed' | 'inline'
}>()
const shown = shallowRef(active.value && delay <= 0)
const estimate = shallowRef(8)
const current = computed(() => active.value ? (Number.isFinite(value) ? value : estimate.value) : 100)
const duration = (ms: number) => Number.isFinite(ms) ? Math.max(0, ms) : 0
onMounted(() => {
  watch(active, (loading, _, onCleanup) => {
    if (!loading) {
      if (!shown.value) return
      const timer = setTimeout(() => { shown.value = false }, duration(finishDelay))
      onCleanup(() => clearTimeout(timer))
      return
    }
    estimate.value = 8
    let tick: ReturnType<typeof setInterval> | undefined
    const reveal = () => {
      shown.value = true
      tick = setInterval(() => {
        if (!Number.isFinite(value)) estimate.value += (92 - estimate.value) * .12
      }, 180)
    }
    const timer = setTimeout(reveal, shown.value ? 0 : duration(delay))
    onCleanup(() => { clearTimeout(timer); if (tick !== undefined) clearInterval(tick) })
  }, { immediate: true })
})
defineExpose({ start: () => { active.value = true }, finish: () => { active.value = false } })
</script>

<template>
  <div class="palm-ui-route-progress" :data-position="position">
    <Progress v-if="shown" :value="current" :label="label" :tone="tone" size="sm" />
  </div>
</template>
