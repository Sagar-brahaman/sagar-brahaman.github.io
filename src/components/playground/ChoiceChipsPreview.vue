<script setup lang="ts">
import { computed, shallowRef } from 'vue'
import ChoiceChips from '../ui/ChoiceChips.vue'
import type { ChoiceChipsValue } from '../ui'
import { choiceChipsExample } from './choiceChipsExample'
import { usePreviewValues } from './usePreviewValues'
import type { PlaygroundValues } from './types'

const props = defineProps<{ values: PlaygroundValues }>()
const { text, flag, choice } = usePreviewValues(() => props.values, () => {})
const mode = computed(() => choice('mode', ['single', 'multiple'], 'multiple'))
const variant = computed(() => choice('variant', ['solid', 'soft', 'outline'], 'solid'))
const value = shallowRef<ChoiceChipsValue>(mode.value === 'single' ? 'glide' : ['glide'])
const options = computed(() => choiceChipsExample(flag('disableBounce')))
</script>

<template>
  <ChoiceChips
    v-model="value"
    class="choice-chips-preview"
    :options="options"
    :label="text('label') || 'Эффекты'"
    :mode="mode"
    :variant="variant"
    :animate="flag('animate')"
    :disabled="flag('disabled')"
  />
</template>
