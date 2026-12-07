<script setup lang="ts">
import { computed } from 'vue'
import Avatar from '../ui/Avatar.vue'
import AvatarGroup from '../ui/AvatarGroup.vue'
import { avatarGroupLayouts, avatarShapes, avatarSizes } from '../ui/avatar.types'
import { useGalleryPreferences } from '../../data/galleryPreferences'
import { avatarGroupExample } from './avatarExample'
import { usePreviewValues } from './usePreviewValues'
import type { PlaygroundValues } from './types'

const props = defineProps<{ id: string; values: PlaygroundValues }>()
const { t } = useGalleryPreferences()
const { text, number, choice } = usePreviewValues(() => props.values, () => {})
const items = computed(() => avatarGroupExample(t))
const size = computed(() => choice('size', avatarSizes, 'md'))
const shape = computed(() => choice('shape', avatarShapes, 'circle'))
const moreLabel = (count: number) => t('Ещё {count}').replace('{count}', String(count))
</script>

<template>
  <Avatar v-if="id === 'avatar'" :name="text('name')" :src="text('src')" :fallback="text('fallback')"
    :size="size" :shape="shape" :tone="choice('tone', ['white', 'accent', 'green', 'yellow', 'red', 'blue'], 'accent')" />
  <AvatarGroup v-else :items="items" :label="text('label')" :size="size" :shape="shape"
    :max="number('max')" :layout="choice('layout', avatarGroupLayouts, 'stack')" :more-label="moreLabel" />
</template>
