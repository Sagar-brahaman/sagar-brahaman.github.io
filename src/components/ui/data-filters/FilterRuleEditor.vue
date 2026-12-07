<script setup lang="ts">
import { computed, shallowRef, useId, watch } from 'vue'
import Input from '../Input.vue'
import NumberInput from '../NumberInput.vue'
import CurrencyInput from '../CurrencyInput.vue'
import DatePicker from '../DatePicker.vue'
import type { DatePickerOptions, DatePickerValue } from '../date-picker/types'
import Select from '../select/Select.vue'
import type { ModelValue } from '../select/types'
import type { FieldSize } from '../types'
import type { DataFiltersLabels, FilterField, FilterRule, FilterValue, FilterValueSlot } from './types'
import { filterDateKey, localFilterDate } from './model'

const { rule, field, labels, size, locale, disabled } = defineProps<{
  rule: FilterRule; field: FilterField; labels: DataFiltersLabels;
  size: FieldSize; locale: string; disabled: boolean;
}>()
const emit = defineEmits<{ update: [rule: FilterRule]; cancel: [] }>()
const slots = defineSlots<{ value?(props: FilterValueSlot): unknown }>()
const hasValue = computed(() => rule.operator !== 'empty' && rule.operator !== 'notEmpty')
const between = computed(() => rule.operator === 'between')
const valueControls = computed(() => between.value ? [labels.lower, labels.upper] : [labels.value])
const calendarOptions = computed(() => ({
  view: 'calendar', inline: true, locale, showToday: true, clearable: true, disabled,
}) satisfies DatePickerOptions)
const rangeOptions = computed(() => ({ ...calendarOptions.value, mode: 'range' }) satisfies DatePickerOptions<'range'>)
const selectOptions = computed(() => field.type === 'select' || field.type === 'multi-select' ? [...field.options] : [])
const selectValue = computed<ModelValue>(() => {
  const { value } = rule
  if (typeof value === 'string' || typeof value === 'number') return value
  return value && typeof value !== 'boolean' ? [...value] : null
})
const parts = shallowRef<readonly (string | number | null)[]>([])
const invalidRange = computed(() => {
  const [lower, upper] = parts.value
  return between.value && typeof lower === 'number' && typeof upper === 'number' && lower > upper
})
const rangeErrorId = useId()
watch(() => rule, (next, previous) => {
  if (Array.isArray(next.value)) parts.value = next.value
  else if (next.id !== previous?.id || next.operator !== previous?.operator) parts.value = []
}, { immediate: true })
const dateRange = computed<DatePickerValue<'range'>>(() => ({ start: datePart(0), end: datePart(1) }))

function setValue(value: FilterValue) { if (!disabled) emit('update', { ...rule, value }) }
function readPart(index: number) { return between.value ? parts.value[index] : rule.value }
function setPart(index: number, value: string | number | null) {
  if (!between.value) { setValue(value); return }
  const next = [parts.value[0] ?? null, parts.value[1] ?? null]
  next[index] = value
  parts.value = next
  const [lower, upper] = next
  setValue(lower != null && upper != null ? [lower, upper] : null)
}
function numberPart(index: number) { const value = readPart(index); return typeof value === 'number' ? value : null }
function datePart(index: number) { const value = readPart(index); return typeof value === 'string' ? localFilterDate(value) : null }
function setDateRange(value: DatePickerValue<'range'> | undefined) {
  const start = value?.start ? filterDateKey(value.start) : null
  const end = value?.end ? filterDateKey(value.end) : null
  parts.value = [start, end]
  setValue(start && end ? [start, end] : null)
}
function cancelFromCalendar(event: KeyboardEvent) {
  if (event.defaultPrevented || event.isComposing || !(event.target instanceof Element) ||
    event.target.closest('.sdp-calendar__jump')) return
  // Month and year navigation handles its own Escape. The editor owns dismissal from the calendar.
  event.preventDefault()
  event.stopPropagation()
  emit('cancel')
}
</script>

<template>
  <div class="palm-ui-data-filters__rule-controls">
    <div v-if="hasValue" class="palm-ui-data-filters__values" :data-range="between && (field.type === 'number' || field.type === 'currency') || undefined">
      <slot v-if="slots.value" name="value" :field="field" :operator="rule.operator" :value="rule.value" :disabled="disabled" :set-value="setValue" />
      <Select v-else-if="field.type === 'select' || field.type === 'multi-select'"
        :model-value="selectValue" :options="field.loadOptions ?? selectOptions"
        :selected-options="selectOptions"
        :search-async="field.searchOptions" :search-async-always="!!field.searchOptions" :searchable="field.searchable ?? true"
        :multiple="field.type === 'multi-select'" :close-on-select="field.type !== 'multi-select'" :toggle-select="false" :clearable="false"
        :placeholder="labels.value" :aria-label="labels.value" :search-placeholder="labels.searchOptions" :no-options-text="labels.noOptions"
        :no-results-text="labels.noMatches" :loading-text="labels.loading" :select-all-text="labels.selectAll" :clear-aria-label="labels.clearSelection"
        :list-aria-label="labels.value" :size="size" :disabled="disabled" @update:model-value="setValue" />
      <Input v-else-if="field.type === 'text'" :model-value="typeof rule.value === 'string' ? rule.value : ''" autocomplete="off"
        :placeholder="labels.value" :aria-label="labels.value" :size="size" :disabled="disabled" @update:model-value="setValue" />
      <div v-else-if="field.type === 'date'" class="palm-ui-data-filters__calendar" @keydown.esc.capture="cancelFromCalendar">
        <!-- @vue-generic {'range'} -->
        <DatePicker v-if="between" :model-value="dateRange" :size="size" :options="rangeOptions" @update:model-value="setDateRange" />
        <DatePicker v-else :model-value="datePart(0)" :size="size" :options="calendarOptions"
          @update:model-value="setPart(0, $event instanceof Date ? filterDateKey($event) : null)" />
      </div>
      <div v-else v-for="(label, index) in valueControls" :key="index" class="palm-ui-data-filters__numeric">
        <span v-if="between">{{ label }}</span>
        <CurrencyInput v-if="field.type === 'currency'" :model-value="numberPart(index)" :currency="field.currency" :locale="locale"
          :aria-label="label" :aria-describedby="invalidRange ? rangeErrorId : undefined" :aria-invalid="invalidRange || undefined"
          placeholder="0" :size="size" :disabled="disabled" @update:model-value="setPart(index, $event)" />
        <NumberInput v-else :model-value="numberPart(index)" :aria-label="label" placeholder="0" :size="size" :disabled="disabled"
          :aria-describedby="invalidRange ? rangeErrorId : undefined" :aria-invalid="invalidRange || undefined"
          steppers="none" @update:model-value="setPart(index, $event ?? null)" />
      </div>
      <p v-if="invalidRange" :id="rangeErrorId" class="palm-ui-data-filters__range-error" role="status">{{ labels.invalidRange ?? labels.invalid }}</p>
    </div>
  </div>
</template>
