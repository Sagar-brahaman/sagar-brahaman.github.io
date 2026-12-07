<script setup lang="ts">
import RatingPicker from '../ui/RatingPicker.vue'
import { usePreviewValues } from './usePreviewValues'
import type { PlaygroundValues, PropValue } from './types'

const props = defineProps<{ values: PlaygroundValues }>()
const emit = defineEmits<{ update: [key: string, value: PropValue] }>()
const { text, flag, number, choice } = usePreviewValues(() => props.values, (key, value) => emit('update', key, value))
</script>

<template>
  <RatingPicker
    :model-value="number('value') ?? null"
    :label="text('label') || 'Оценка'"
    :variant="choice('variant', ['compact', 'nps'], 'compact')"
    :min-label="text('minLabel', 'Маловероятно')"
    :max-label="text('maxLabel', 'Очень вероятно')"
    :bordered="flag('bordered')"
    :disabled="flag('disabled')"
    @update:model-value="emit('update', 'value', $event)"
  />
</template>
