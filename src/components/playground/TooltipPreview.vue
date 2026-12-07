<script setup lang="ts">
import { computed } from 'vue'
import Button from '../ui/Button.vue'
import Tooltip from '../ui/tooltip/Tooltip.vue'
import { vTooltip } from '../ui/tooltip/vTooltip'
import type { TooltipOptions } from '../ui'
import type { PlaygroundValues } from './types'
import { useGalleryPreferences } from '../../data/galleryPreferences'
const { t } = useGalleryPreferences()

const { values } = defineProps<{ values: PlaygroundValues }>()
const options = computed<TooltipOptions>(() => {
  const placement = values.placement
  return {
    text: String(values.text ?? ''),
    placement: placement === 'right' || placement === 'bottom' || placement === 'left' ? placement : 'top',
    openDelay: typeof values.openDelay === 'number' ? values.openDelay : undefined,
    closeDelay: typeof values.closeDelay === 'number' ? values.closeDelay : undefined,
    disabled: values.disabled === true,
  }
})
</script>

<template>
  <button v-if="values.api === 'directive'" v-tooltip="options" class="palm-ui-button palm-ui-button--secondary" type="button">
    {{ t('Показать подсказку') }}
  </button>
  <Tooltip v-else v-bind="options">
    <Button variant="secondary">{{ t('Показать подсказку') }}</Button>
  </Tooltip>
</template>
