<script setup lang="ts">
import { computed } from 'vue'
import VideoEmbed from '../ui/VideoEmbed.vue'
import { useGalleryPreferences } from '../../data/galleryPreferences'
import { videoEmbedExample } from './videoEmbedExample'
import type { PlaygroundValues } from './types'

const props = defineProps<{ values: PlaygroundValues }>()
const { t } = useGalleryPreferences()
const example = computed(() => videoEmbedExample(props.values))
const labels = computed(() => ({
  play: t('Воспроизвести видео'),
  loading: t('Загрузка видео…'),
  unavailable: t('Видео недоступно'),
}))
</script>

<template>
  <div class="video-embed-preview">
    <VideoEmbed v-bind="example" :labels="labels" />
  </div>
</template>
