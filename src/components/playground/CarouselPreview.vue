<script setup lang="ts">
import { computed } from 'vue'
import { useGalleryPreferences } from '../../data/galleryPreferences'
import Carousel from '../ui/Carousel.vue'
import { carouselLabel, carouselLabels, carouselSettings, localizedCarouselItems } from './carouselExample'
import type { PlaygroundValues } from './types'

const props = defineProps<{ values: PlaygroundValues }>()
const { t } = useGalleryPreferences()
const items = computed(() => localizedCarouselItems(t))
const settings = computed(() => carouselSettings(props.values))
const labels = computed(() => carouselLabels(t))
</script>

<template>
  <Carousel
    class="carousel-preview"
    :items="items"
    :label="t(carouselLabel)"
    :labels="labels"
    v-bind="settings"
  />
</template>
