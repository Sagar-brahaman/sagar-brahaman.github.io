<script setup lang="ts">
import { computed, useId } from 'vue'
import ChoiceChips from './ChoiceChips.vue'
import type { ChoiceChipsValue } from './choice-chips.types'

const {
  label = 'Оценка',
  disabled = false,
  bordered = false,
  variant = 'compact',
  minLabel = 'Маловероятно',
  maxLabel = 'Очень вероятно',
} = defineProps<{
  label?: string
  disabled?: boolean
  bordered?: boolean
  variant?: 'compact' | 'nps'
  minLabel?: string
  maxLabel?: string
}>()
const model = defineModel<number | null>({ default: null })
const labelId = useId()
const endpointsId = `${labelId}-endpoints`
const nps = computed(() => variant === 'nps')
const showEndpoints = computed(() => nps.value && !!(minLabel || maxLabel))
const scale = Array.from({ length: 11 }, (_, value) => ({ value, label: String(value) }))
const compactScale = scale.slice(1)
const options = computed(() => nps.value ? scale : compactScale)
const ratingTone = computed(() => {
  const score = model.value
  if (score === null) return
  if (score <= 4) return 'low'
  if (score <= 6) return 'medium'
  return 'high'
})

function select(value: ChoiceChipsValue) {
  if (typeof value === 'number') model.value = value
}
</script>

<template>
  <div class="palm-ui-rating-picker" :data-scale="variant">
    <span :id="labelId" class="palm-ui-rating-picker__label">{{ label }}</span>
    <ChoiceChips
      class="palm-ui-rating-picker__options"
      :data-bordered="bordered || undefined"
      :data-rating-tone="ratingTone"
      mode="single"
      :options="options"
      :label="label"
      :aria-labelledby="labelId"
      :aria-describedby="showEndpoints ? endpointsId : undefined"
      :model-value="model"
      :disabled="disabled"
      :animate="false"
      @update:model-value="select"
    />
    <div v-if="showEndpoints" :id="endpointsId" class="palm-ui-rating-picker__endpoints">
      <span>{{ minLabel }}</span>
      <span>{{ maxLabel }}</span>
    </div>
  </div>
</template>
