<script setup lang="ts">
import { computed, shallowRef, watch } from 'vue'
import { IconChevronLeft, IconChevronRight } from '@tabler/icons-vue'
import { formatDateText, parseDateText } from '@shelamkoff/date-picker/core'
import Button from './Button.vue'
import DatePicker from './DatePicker.vue'
import IconButton from './IconButton.vue'
import TimeSlots from './TimeSlots.vue'
import type { DatePickerOptions } from './date-picker/types'
import type { AppointmentBookingLabels, AppointmentRequest, AppointmentSelection, BookingDay, TimeSlot } from './booking.types'

const model = defineModel<AppointmentSelection | null>({ default: null })
const view = defineModel<'week' | 'month'>('view', { default: 'week' })
const {
  days, initialDate, locale = 'ru', timeZone, weekStartsOn = 1, showConfirm = true,
  disabled = false, pending = false, error, labels,
} = defineProps<{
  days: readonly BookingDay[]
  initialDate?: string
  locale?: string
  timeZone?: string
  weekStartsOn?: number
  showConfirm?: boolean
  disabled?: boolean
  pending?: boolean
  error?: string
  labels?: Partial<AppointmentBookingLabels>
}>()
const emit = defineEmits<{ confirm: [request: AppointmentRequest] }>()
defineSlots<{ slot?(props: { slot: TimeSlot; selected: boolean }): unknown }>()

const key = (date: Date) => formatDateText(date, 'iso')
function parse(value?: string): Date | undefined {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return
  const date = parseDateText(value, 'iso')
  if (date && key(date) === value) return date
}
function addDays(date: Date, amount: number): Date {
  const next = new Date(date)
  next.setDate(next.getDate() + amount)
  return next
}
const startDay = computed(() => Number.isInteger(weekStartsOn) && weekStartsOn >= 0 && weekStartsOn <= 6 ? weekStartsOn : 1)
const startOfWeek = (date: Date) => addDays(date, -((date.getDay() - startDay.value + 7) % 7))
const ordered = computed(() => [...days].filter(day => parse(day.date)).sort((a, b) => a.date.localeCompare(b.date)))
const byDate = computed(() => new Map(ordered.value.map(day => [day.date, day.slots])))
const enabled = computed(() => new Set([...byDate.value]
  .filter(([, slots]) => slots.some(slot => !slot.disabled))
  .map(([date]) => date)))
const first = computed(() => parse(ordered.value[0]?.date))
const last = computed(() => parse(ordered.value.at(-1)?.date))
const selectedDate = computed(() => model.value?.date)
const date = computed(() => parse(selectedDate.value))
const baseline = computed(() => date.value ?? parse(initialDate) ?? first.value)
const week = shallowRef<Date>()
watch([baseline, () => view.value, startDay, first, last], ([next]) => {
  const bounded = next && first.value && last.value
    ? next < first.value ? first.value : next > last.value ? last.value : next
    : next
  week.value = bounded ? startOfWeek(bounded) : undefined
}, { immediate: true })
const weekDays = computed(() => week.value ? Array.from({ length: 7 }, (_, index) => addDays(week.value!, index)) : [])
const prevWeek = computed(() => !!(week.value && first.value && week.value > startOfWeek(first.value)))
const nextWeek = computed(() => !!(week.value && last.value && week.value < startOfWeek(last.value)))
const slots = computed(() => byDate.value.get(model.value?.date ?? '') ?? [])
const chosen = computed(() => slots.value.find(slot => slot.id === model.value?.slotId && !slot.disabled))
const locked = computed(() => disabled || pending)
const russian = computed(() => /^ru(?:-|$)/i.test(locale))
const copy = computed<AppointmentBookingLabels>(() => ({
  ...(russian.value
    ? { date: 'Дата записи', time: 'Время записи', previousWeek: 'Предыдущая неделя',
      nextWeek: 'Следующая неделя', empty: 'Нет доступных слотов', unavailable: 'Недоступно', chooseDate: 'Выберите дату записи',
      confirm: 'Подтвердить запись', pending: 'Подтверждение…' }
    : { date: 'Appointment date', time: 'Appointment time', previousWeek: 'Previous week',
      nextWeek: 'Next week', empty: 'No available times', unavailable: 'Unavailable', chooseDate: 'Choose an appointment date',
      confirm: 'Confirm appointment', pending: 'Confirming…' }),
  ...labels,
}))
const shortDay = computed(() => new Intl.DateTimeFormat(locale, { weekday: 'short' }))
const fullDate = computed(() => new Intl.DateTimeFormat(locale, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }))
const weekRange = computed(() => {
  if (!week.value) return ''
  return new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short', year: 'numeric' })
    .formatRange(week.value, addDays(week.value, 6))
})
const calendarOptions = computed<DatePickerOptions>(() => {
  const dates = enabled.value
  return {
    view: 'calendar', inline: true, locale, disabled: locked.value, weekStartsOn: startDay.value,
    minDate: first.value, maxDate: last.value, showToday: false, showOutsideDays: false,
    now: baseline.value ? () => baseline.value! : undefined,
    disabledDate: day => !dates.has(key(day)),
  }
})

function selectDate(value: Date | null | undefined): void {
  if (locked.value || !value) return
  const dateKey = key(value)
  if (!enabled.value.has(dateKey) || model.value?.date === dateKey) return
  model.value = { date: dateKey, slotId: null }
}
function selectTime(value: string | null): void {
  const dateKey = model.value?.date
  if (!dateKey || locked.value || !slots.value.some(slot => slot.id === value && !slot.disabled)) return
  model.value = { date: dateKey, slotId: value }
}
function confirm(): void {
  if (locked.value || !model.value || !chosen.value) return
  emit('confirm', { date: model.value.date, slot: chosen.value, timeZone })
}
</script>

<template>
  <section class="palm-ui-appointment-booking" :aria-busy="pending || undefined">
    <div class="palm-ui-appointment-booking__panels">
      <section class="palm-ui-appointment-booking__date" :aria-label="copy.date">
        <h3 class="palm-ui-appointment-booking__heading">{{ copy.date }}</h3>
        <DatePicker v-if="view === 'month'" :model-value="date ?? null" :options="calendarOptions" @update:model-value="selectDate" />
        <template v-else-if="week">
          <div class="palm-ui-appointment-booking__week-nav">
            <IconButton :label="copy.previousWeek" :disabled="locked || !prevWeek" size="sm" @click="week = addDays(week, -7)">
              <IconChevronLeft :size="18" />
            </IconButton>
            <span aria-live="polite">{{ weekRange }}</span>
            <IconButton :label="copy.nextWeek" :disabled="locked || !nextWeek" size="sm" @click="week = addDays(week, 7)">
              <IconChevronRight :size="18" />
            </IconButton>
          </div>
          <div class="palm-ui-appointment-booking__days">
            <button v-for="day in weekDays" :key="key(day)" type="button" :aria-label="fullDate.format(day)"
              :aria-pressed="key(day) === model?.date" :disabled="locked || !enabled.has(key(day))" @click="selectDate(day)">
              <span>{{ shortDay.format(day) }}</span><strong>{{ day.getDate() }}</strong>
            </button>
          </div>
        </template>
        <p v-else class="palm-ui-time-slots__empty">{{ copy.empty }}</p>
      </section>
      <section class="palm-ui-appointment-booking__time" :aria-label="copy.time">
        <TimeSlots :model-value="chosen?.id ?? null" :slots="slots" :label="copy.time" :disabled="locked"
          :unavailable-label="copy.unavailable" :empty-label="date ? copy.empty : copy.chooseDate" @update:model-value="selectTime">
          <template v-if="$slots.slot" #slot="scope"><slot name="slot" v-bind="scope" /></template>
        </TimeSlots>
      </section>
    </div>
    <p v-if="error" class="palm-ui-appointment-booking__error" role="alert">{{ error }}</p>
    <footer v-if="showConfirm" class="palm-ui-appointment-booking__footer">
      <div v-if="date" class="palm-ui-appointment-booking__summary" aria-live="polite">
        {{ fullDate.format(date) }}<strong v-if="chosen">{{ chosen.label }}</strong>
      </div>
      <Button :disabled="disabled || !chosen" :loading="pending" @click="confirm">{{ pending ? copy.pending : copy.confirm }}</Button>
    </footer>
  </section>
</template>
