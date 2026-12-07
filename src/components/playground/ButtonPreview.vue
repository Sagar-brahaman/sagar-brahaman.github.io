<script setup lang="ts">
import { IconPlus, IconArrowRight, IconDownload, IconSearch, IconX, IconSettings } from '@tabler/icons-vue'
import Button from '../ui/Button.vue'
import IconButton from '../ui/IconButton.vue'
import type { Tone } from '../ui'
import { buttonEffects, iconButtonEffects } from '../ui/button.types'
import { usePreviewValues } from './usePreviewValues'
import type { PlaygroundValues } from './types'
const props = defineProps<{ id: string; values: PlaygroundValues }>()
const emit = defineEmits<{ notify: [message: string] }>()
const { text, flag, choice } = usePreviewValues(() => props.values, () => {})
const tones: readonly Tone[] = ['white', 'accent', 'green', 'yellow', 'red', 'blue']
const iconComponents = { plus: IconPlus, search: IconSearch, close: IconX, settings: IconSettings, download: IconDownload }
</script>
<template>
  <div class="button-preview" :class="{ 'is-full': flag('fullWidth') }">
    <IconButton v-if="id === 'icon-buttons'" :label="text('label')" :variant="choice('variant', ['primary', 'secondary', 'outline', 'ghost', 'danger'], 'ghost')" :tone="text('variant') === 'primary' && tones.includes(text('tone') as Tone) ? text('tone') as Tone : undefined" :effect="choice('effect', iconButtonEffects, 'none')" :size="choice('size', ['sm', 'md', 'lg'], 'md')" :loading="flag('loading')" :disabled="flag('disabled')" @click="emit('notify', 'Действие выполнено')"><component :is="iconComponents[choice('icon', ['plus', 'search', 'close', 'settings', 'download'], 'plus')]" :size="18" /></IconButton>
    <Button v-else :variant="choice('variant', ['primary', 'secondary', 'outline', 'ghost', 'danger', 'text'], 'primary')" :tone="text('variant') === 'primary' && tones.includes(text('tone') as Tone) ? text('tone') as Tone : undefined" :effect="choice('effect', buttonEffects, 'none')" :size="choice('size', ['sm', 'md', 'lg'], 'md')" :loading="flag('loading')" :disabled="flag('disabled')" @click="emit('notify', 'Действие выполнено')">
      <template v-if="['plus', 'download', 'both'].includes(text('icon'))" #leading><IconDownload v-if="text('icon') === 'download'" :size="18" /><IconPlus v-else :size="18" /></template>{{ text('text') }}<template v-if="['arrow', 'both'].includes(text('icon'))" #trailing><IconArrowRight :size="18" /></template>
    </Button>
  </div>
</template>
