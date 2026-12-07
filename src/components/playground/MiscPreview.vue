<script setup lang="ts">
import { IconCheck, IconBell, IconPlus } from '@tabler/icons-vue'
import { computed, useId } from 'vue'
import Avatar from '../ui/Avatar.vue'
import Button from '../ui/Button.vue'
import Badge from '../ui/Badge.vue'
import Checkbox from '../ui/Checkbox.vue'
import Radio from '../ui/Radio.vue'
import Switch from '../ui/Switch.vue'
import TonePicker from '../ui/TonePicker.vue'
import ColorPicker from '../ui/ColorPicker.vue'
import type { Tone, TonePickerValue } from '../ui'
import { tonePickerOptions } from './controls'
import TabsPreview from './TabsPreview.vue'
import { usePreviewValues } from './usePreviewValues'
import type { PlaygroundValues, PropValue } from './types'
import { useGalleryPreferences } from '../../data/galleryPreferences'
const { language, t } = useGalleryPreferences()
const props = defineProps<{ id: string; values: PlaygroundValues }>()
const emit = defineEmits<{ update: [key: string, value: PropValue]; notify: [message: string] }>()
const { text, flag, choice, modelText, modelFlag } = usePreviewValues(() => props.values, (key, value) => emit('update', key, value))
const tones: readonly Tone[] = ['white', 'accent', 'green', 'yellow', 'red', 'blue']
const toneOptions = computed(() => tonePickerOptions(props.values))
const modelTone = computed<TonePickerValue>({ get: () => choice('value', tones, 'accent'), set: value => emit('update', 'value', value) })
const modelColor = computed({ get: () => text('value') || null, set: (value: string | null) => emit('update', 'value', value) })
const radioName = useId()
</script>
<template>
  <TonePicker v-if="id === 'tone-picker'" v-model="modelTone" :label="text('label')" :options="toneOptions" :disabled="flag('disabled')" :readonly="flag('readonly')" />
  <div v-else-if="id === 'color-picker'" class="input-preview">
    <ColorPicker v-model="modelColor" :label="text('label')" :locale="language"
      :appearance="choice('appearance', ['subtle', 'filled', 'transparent', 'transparent-strong', 'borderless', 'borderless-raised'], 'filled')"
      :size="choice('size', ['sm', 'md', 'lg'], 'md')"
      :clearable="flag('clearable')" :disabled="flag('disabled')" :readonly="flag('readonly')" />
  </div>
  <Switch v-else-if="id === 'switcher'" v-model="modelFlag" :label="text('label')" :disabled="flag('disabled')" />
  <Checkbox v-else-if="id === 'checkbox'" v-model="modelFlag" :label="text('label')" :disabled="flag('disabled')"
    :variant="choice('variant', ['outline', 'bounce'], 'outline')" />
  <fieldset v-else-if="id === 'radio'" class="radio-preview">
    <legend>{{ text('label') }}</legend>
    <Radio v-for="(label, value) in { email: 'Email', push: 'Push', none: 'Не получать' }" :key="value"
      v-model="modelText" :name="radioName" :value="value" :label="t(label)" :disabled="flag('disabled')" />
  </fieldset>
  <template v-else-if="id === 'feedback'">
    <Badge v-if="text('control') === 'badge'" :tone="choice('tone', tones, 'accent')"><IconCheck v-if="flag('icon')" :size="14" aria-hidden="true" />{{ text('text') }}</Badge>
    <div v-else class="palm-ui-alert palm-ui-alert--tone" :class="`palm-ui-tone--${text('tone')}`" role="status"><IconBell v-if="flag('icon')" :size="20" aria-hidden="true" /><div><strong>{{ text('title') }}</strong><p>{{ text('text') }}</p></div></div>
  </template>
  <article v-else-if="id === 'cards'" class="palm-ui-card playground-card"><div class="preview-card-heading"><Avatar v-if="flag('showAvatar')" name="Palm UI" aria-hidden="true" /><Badge :tone="choice('tone', tones, 'accent')">{{ text('badge') }}</Badge></div><h2>{{ text('title') }}</h2><p>{{ text('description') }}</p><Button :variant="flag('following') ? 'secondary' : 'primary'" @click="emit('update', 'following', !flag('following'))"><IconCheck v-if="flag('following')" :size="16" aria-hidden="true" /><IconPlus v-else :size="16" aria-hidden="true" />{{ flag('following') ? t('Отслеживается') : text('action') }}</Button></article>
  <TabsPreview v-else-if="id === 'tabs'" :values="values" @update="(key, value) => emit('update', key, value)" />
</template>
