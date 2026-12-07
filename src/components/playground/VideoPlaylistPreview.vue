<script setup lang="ts">
import { computed } from 'vue'
import { useGalleryPreferences } from '../../data/galleryPreferences'
import VideoPlaylist from '../ui/VideoPlaylist.vue'
import type { PlaygroundValues } from './types'
import { videoPlaylistExample } from './videoPlaylistExample'

const props = defineProps<{ values: PlaygroundValues }>()
const emit = defineEmits<{ update: [key: 'value', value: string] }>()
const { t, language } = useGalleryPreferences()
const example = computed(() => videoPlaylistExample(props.values))
const labels = computed(() => ({
  play: t('Воспроизвести видео'),
  loading: t('Загрузка видео…'),
  unavailable: t('Видео недоступно'),
  empty: t('Нет видео'),
}))
const formatCount = computed(() => language.value === 'ru' ? (count: number) => `${count} видео` : undefined)
</script>

<template>
  <VideoPlaylist v-bind="example" :labels="labels" :format-count="formatCount" @update:model-value="emit('update', 'value', $event)" />
</template>
