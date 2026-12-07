<script setup lang="ts">
import { shallowRef } from 'vue'
import { IconComponents, IconPalette, IconKeyboard, IconSettings, IconHistory, IconCheck } from '@tabler/icons-vue'
import Tabs from '../ui/Tabs.vue'
import Switch from '../ui/Switch.vue'
import { usePreviewValues } from './usePreviewValues'
import type { PlaygroundValues, PropValue } from './types'
import { useGalleryPreferences } from '../../data/galleryPreferences'
const { t } = useGalleryPreferences()
const props = defineProps<{ values: PlaygroundValues }>()
const emit = defineEmits<{ update: [key: string, value: PropValue] }>()
const { text, flag, choice, modelText } = usePreviewValues(() => props.values, (key, value) => emit('update', key, value))
const notifications = shallowRef(true), autosave = shallowRef(true)
const features = [{ icon: IconComponents, title: 'Компоненты Vue', detail: 'Поля, навигация и диалоги' }, { icon: IconPalette, title: 'Единые токены', detail: 'Тема, плотность и радиусы' }, { icon: IconKeyboard, title: 'Управление клавиатурой', detail: 'Фокус и доступные состояния' }]
const changes = ['Добавлены компоненты ввода', 'Обновлены токены оформления', 'Настроена клавиатурная навигация']
</script>
<template>
  <div class="tabs-preview"><Tabs v-model="modelText" :label="text('label')" :variant="choice('variant', ['underline', 'pill', 'segmented', 'segmented-flush'], 'underline')" :size="choice('size', ['sm', 'md', 'lg'], 'md')" :full-width="flag('fullWidth')" :animate-content="flag('animateContent')" :items="[{ value: 'overview', label: text('first') }, { value: 'settings', label: text('second') }, { value: 'history', label: text('third'), disabled: flag('disableLast') }]">
    <template #default="{ value }">
      <section v-if="value === 'overview'" class="demo-tab-content"><header><h2>{{ t('Обзор проекта') }}</h2><p>{{ text('text') }}</p></header><ul class="demo-tab-list"><li v-for="feature in features" :key="feature.title"><component :is="feature.icon" :size="18" aria-hidden="true" /><div><strong>{{ t(feature.title) }}</strong><span>{{ t(feature.detail) }}</span></div></li></ul></section>
      <section v-else-if="value === 'settings'" class="demo-tab-content"><header class="demo-tab-heading"><IconSettings :size="22" aria-hidden="true" /><div><h2>{{ t('Настройки проекта') }}</h2><p>{{ t('Выберите, как работает ваше пространство.') }}</p></div></header><div class="demo-tab-setting"><Switch v-model="notifications" :label="t('Уведомления')" /><p>{{ t('Обновления проекта') }}</p></div><div class="demo-tab-setting"><Switch v-model="autosave" :label="t('Автосохранение')" /><p>{{ t('Во время работы') }}</p></div></section>
      <section v-else class="demo-tab-content"><header class="demo-tab-heading"><IconHistory :size="22" aria-hidden="true" /><div><h2>{{ t('История изменений') }}</h2><p>{{ t('Последние обновления компонентов кита.') }}</p></div></header><ul class="demo-tab-list"><li v-for="change in changes" :key="change"><IconCheck :size="18" aria-hidden="true" /><span>{{ t(change) }}</span></li></ul></section>
    </template>
  </Tabs></div>
</template>
