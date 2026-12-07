<script setup lang="ts">
import { computed } from 'vue'
import { useGalleryPreferences } from '../../data/galleryPreferences'
import PlaygroundCode from './PlaygroundCode.vue'
import { exampleCode } from './code'
import type { PlaygroundDefinition, PlaygroundValues, PreviewEnvironment } from './types'

const { definition, values, radius } = defineProps<{ definition: PlaygroundDefinition; values: PlaygroundValues; radius: PreviewEnvironment['radius'] }>()
const emit = defineEmits<{ notify: [message: string] }>()
const { t, language } = useGalleryPreferences()
const source = computed(() => exampleCode(definition, values, t, language.value, radius))
</script>

<template>
  <PlaygroundCode :source="source" :language="definition.family === 'overlay' && values.renderer === 'vanilla' ? 'javascript' : 'vue'" @notify="emit('notify', $event)" />
</template>
