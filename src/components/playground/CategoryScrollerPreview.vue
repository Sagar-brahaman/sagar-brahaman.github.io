<script setup lang="ts">
import { computed, shallowRef, watch } from 'vue'
import { useGalleryPreferences } from '../../data/galleryPreferences'
import CategoryScroller from '../ui/CategoryScroller.vue'
import type { ChoiceChipValue } from '../ui'
import { categoryScrollerLabels, categoryScrollerOptions } from './categoryScrollerExample'
import type { PlaygroundValues } from './types'

const props = defineProps<{ values: PlaygroundValues }>()
const { t } = useGalleryPreferences()
const value = shallowRef<ChoiceChipValue | null>('all')
const options = computed(() => categoryScrollerOptions(props.values.example, t))
const scrollLabels = computed(() => categoryScrollerLabels(t))
watch(options, next => {
  if (!next.some(option => option.value === value.value)) value.value = 'all'
})
</script>

<template>
  <CategoryScroller v-model="value" class="category-scroller-preview" :options="options" :label="String(values.label ?? '') || t('Категории видео')"
    :scroll-labels="scrollLabels" :disabled="values.disabled === true" />
</template>
