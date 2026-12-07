<script setup lang="ts">
import { computed } from 'vue'
import { useGalleryPreferences } from '../../data/galleryPreferences'
import DatePicker from '../ui/DatePicker.vue'
import PeriodPicker from '../ui/PeriodPicker.vue'
import TimePicker from '../ui/TimePicker.vue'
import { datePickerFormat, datePickerOptions, datePickerValue, formatCalendarValue, formatLocalDate, periodPickerOptions, periodPickerValue, timePickerOptions, timePickerValue } from './datePickerExample'
import { usePreviewValues } from './usePreviewValues'
import type { PlaygroundValues, PropValue } from './types'

const props = defineProps<{ id: string; values: PlaygroundValues }>()
const emit = defineEmits<{ update: [key: string, value: PropValue] }>()
const { language } = useGalleryPreferences()
const { text, choice } = usePreviewValues(() => props.values, (key, value) => emit('update', key, value))
const field = computed(() => ({
  label: text('label'),
  appearance: choice('appearance', ['subtle', 'filled', 'transparent', 'transparent-strong', 'borderless', 'borderless-raised'], 'filled'),
  size: choice('size', ['sm', 'md', 'lg'], 'md'),
}))
const dateOptions = computed(() => datePickerOptions(props.values, language.value))
const timeOptions = computed(() => timePickerOptions(props.values, language.value))
const periodOptions = computed(() => periodPickerOptions(props.values, language.value))
const format = computed(() => datePickerFormat(props.values.format))
const dateModel = computed({
  get: () => datePickerValue(text('value'), dateOptions.value),
  set: value => emit('update', 'value', value instanceof Date ? formatLocalDate(value, dateOptions.value.enableTime) : formatCalendarValue(value)),
})
const timeModel = computed({
  get: () => timePickerValue(text('value'), timeOptions.value),
  set: value => emit('update', 'value', value ?? ''),
})
const periodModel = computed({
  get: () => periodPickerValue(text('value'), periodOptions.value),
  set: value => emit('update', 'value', value ?? ''),
})
</script>

<template>
  <div class="date-picker-preview" :class="{ 'date-picker-preview--time': id === 'time-picker', 'date-picker-preview--range': id === 'date-picker' && dateOptions.inline && dateOptions.months === 2 }">
    <DatePicker v-if="id === 'date-picker'" v-model="dateModel" v-bind="field" :format="format" :options="dateOptions" />
    <TimePicker v-else-if="id === 'time-picker'" v-model="timeModel" v-bind="field" :options="timeOptions" />
    <PeriodPicker v-else-if="id === 'period-picker'" v-model="periodModel" v-bind="field" :options="periodOptions" />
  </div>
</template>
