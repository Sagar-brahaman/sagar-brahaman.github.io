<script setup lang="ts">
import { shallowRef } from 'vue'
import { useGalleryPreferences } from '../../data/galleryPreferences'
import Button from '../ui/Button.vue'
import Popover from '../ui/Popover.vue'
import Switch from '../ui/Switch.vue'
import { usePreviewValues } from './usePreviewValues'
import type { PlaygroundValues } from './types'

const { values } = defineProps<{ values: PlaygroundValues }>()
const { t } = useGalleryPreferences()
const { text, choice, flag } = usePreviewValues(() => values, () => {})
const compact = shallowRef(false)
const separators = shallowRef(true)
</script>

<template>
  <div class="popover-preview">
    <Popover :label="t(text('label') || 'Настроить вид')" :title="t(text('title'))" :description="t(text('description'))"
      :side="choice('side', ['top', 'right', 'bottom', 'left'], 'bottom')" :align="choice('align', ['start', 'center', 'end'], 'center')"
      :disabled="flag('disabled')" :show-close="flag('showClose')" :close-on-outside="flag('closeOnOutside')"
      :close-label="t('Закрыть панель')">
      <div class="popover-preview__options">
        <Switch v-model="compact" :label="t('Компактные строки')" />
        <Switch v-model="separators" :label="t('Разделители строк')" />
      </div>
      <template #footer="{ close }">
        <Button size="sm" @click="close">{{ t('Готово') }}</Button>
      </template>
    </Popover>
    <output class="popover-preview__summary">{{ t(compact ? 'Компактная плотность' : 'Обычная плотность') }} · {{ t(separators ? 'С разделителями' : 'Без разделителей') }}</output>
  </div>
</template>
