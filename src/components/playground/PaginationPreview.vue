<script setup lang="ts">
import { computed } from 'vue'
import Pagination from '../ui/Pagination.vue'
import { useGalleryPreferences } from '../../data/galleryPreferences'
import type { PlaygroundValues } from './types'

const { values } = defineProps<{ values: PlaygroundValues }>()
const emit = defineEmits<{ update: [key: string, value: number] }>()
const { t } = useGalleryPreferences()
const labels = computed(() => ({
  navigation: t('Страницы'), previous: t('Назад'), next: t('Далее'), page: t('Страница'), of: t('из'),
}))
</script>

<template>
  <Pagination class="pagination-preview" :model-value="Number(values.page ?? 1)" :total="Number(values.total ?? 0)"
    :variant="values.variant === 'compact' ? 'compact' : 'numbered'" :animated="values.animated === true"
    :show-previous="values.showPrevious !== false" :show-next="values.showNext !== false"
    :disabled="values.disabled === true" :labels="labels" @update:model-value="emit('update', 'page', $event)" />
</template>

<style scoped>
.pagination-preview { max-inline-size: 40rem; }
</style>
