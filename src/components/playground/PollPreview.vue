<script setup lang="ts">
import { computed, shallowRef } from 'vue'
import { useGalleryPreferences } from '../../data/galleryPreferences'
import Poll from '../ui/Poll.vue'
import { pollExampleLabels, pollOptions, pollQuestion } from './pollExample'
import { usePreviewValues } from './usePreviewValues'
import type { PlaygroundValues } from './types'

const { values } = defineProps<{ values: PlaygroundValues }>()
const { t, language } = useGalleryPreferences()
const { text, choice, flag } = usePreviewValues(() => values, () => {})
const counts = shallowRef(pollOptions)
const options = computed(() => counts.value.map(option => ({ ...option, label: t(option.label) })))

function recordVote(id: string) {
  counts.value = counts.value.map(option => option.id === id
    ? { ...option, votes: (option.votes ?? 0) + 1 }
    : option)
}
</script>

<template>
  <Poll class="poll-preview" :question="t(text('question') || pollQuestion)" :options="options"
    :locale="language" :labels="pollExampleLabels(t)" :disabled="flag('disabled')" :show-results="flag('showResults')"
    :size="choice('size', ['sm', 'md', 'lg'], 'md')" :tone="choice('tone', ['accent', 'neutral'], 'accent')"
    :animate="flag('animate')" @vote="recordVote" />
</template>
