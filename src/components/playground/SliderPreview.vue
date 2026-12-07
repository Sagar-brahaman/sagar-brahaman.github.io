<script setup lang="ts">
import { computed } from 'vue'
import { useGalleryPreferences } from '../../data/galleryPreferences'
import Slider from '../ui/Slider.vue'
import type { SliderValue } from '../ui'
import { sliderBounds, snapSliderValue } from '../ui/slider/range'
import { usePreviewValues } from './usePreviewValues'
import type { PlaygroundValues, PropValue } from './types'

const props = defineProps<{ values: PlaygroundValues }>()
const emit = defineEmits<{ update: [key: string, value: PropValue] }>()
const { language } = useGalleryPreferences()
const { text, number, flag, choice } = usePreviewValues(() => props.values, (key, value) => emit('update', key, value))
const bounds = computed(() => sliderBounds(number('min') ?? 16, number('max') ?? 120, number('step') ?? 1))
const value = computed(() => snapSliderValue(number('value') ?? 36, bounds.value))
const cell = computed(() => `${Math.max(2, value.value)}px`)
const variant = computed(() => choice('variant', ['track', 'elastic'], 'track'))
const track = computed(() => variant.value === 'track')
const model = computed<SliderValue>(() => track.value && flag('range')
  ? [number('value') ?? 36, number('endValue') ?? 92] : track.value ? number('value') ?? 36 : value.value)
function update(next: SliderValue | undefined) {
  if (typeof next === 'number') emit('update', 'value', next)
  else if (next?.length) {
    emit('update', 'value', next[0]!)
    emit('update', 'endValue', next.at(-1)!)
  }
}
</script>

<template>
  <div class="slider-preview" :class="{ 'slider-preview--track': track }">
    <div v-if="!track" class="slider-preview__grid" aria-hidden="true" :style="{ backgroundSize: `${cell} ${cell}` }"></div>
    <Slider
      v-bind="bounds"
      :model-value="model"
      :variant="variant"
      :label="text('label') || 'Box size'"
      :orientation="track ? choice('orientation', ['horizontal', 'vertical'], 'horizontal') : undefined"
      :inverted="track && flag('inverted')"
      :size="choice('size', ['sm', 'md', 'lg'], 'md')"
      :locale="language"
      :tone="choice('tone', ['accent', 'neutral', 'blue', 'green', 'yellow', 'red'], 'accent')"
      :show-value="choice('showValue', ['auto', 'always', 'never'], 'auto')"
      :show-value-label="flag('showValueLabel')"
      :marks="flag('marks')"
      :show-mark-labels="flag('showMarkLabels')"
      :min-steps-between-thumbs="number('minStepsBetweenThumbs')"
      :readonly="flag('readonly')"
      :disabled="flag('disabled')"
      @update:model-value="update"
    />
  </div>
</template>
