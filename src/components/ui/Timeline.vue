<script setup lang="ts">
import { computed, shallowRef, useId } from 'vue'
import { IconAlertCircle, IconCheck, IconChevronDown, IconPointFilled } from '@tabler/icons-vue'
import Avatar from './Avatar.vue'
import Button from './Button.vue'
import type { TimelineEvent, TimelineLabels, TimelineProps } from './timeline.types'

const { items, variant = 'activity', groupByDay = undefined, stickyDays = false, timePosition = 'inline',
  locale = 'ru', timeZone, now, defaultExpandedKeys = [], loading = false, hasMore = false,
  labels } = defineProps<TimelineProps>()
const expandedKeys = defineModel<readonly string[] | undefined>('expandedKeys')
const emit = defineEmits<{ 'load-more': [] }>()
interface EventContext {
  item: TimelineEvent
  expanded: boolean
}
defineSlots<{
  marker?(context: EventContext): unknown
  title?(context: EventContext): unknown
  description?(context: EventContext): unknown
  details?(context: EventContext): unknown
  empty?(): unknown
  footer?(context: { loading: boolean; loadMore: () => void }): unknown
}>()

const defaults: TimelineLabels = {
  empty: 'Событий пока нет', loading: 'Загрузка событий', loadMore: 'Показать ещё',
  complete: 'Завершено', current: 'Текущий этап', upcoming: 'Предстоит', error: 'Ошибка',
}
const copy = computed(() => ({ ...defaults, ...labels }))
const instanceId = useId()
const localKeys = shallowRef(defaultExpandedKeys)
const expanded = computed(() => new Set(expandedKeys.value ?? localKeys.value))
const grouped = computed(() => groupByDay ?? variant === 'feed')
const dayFormat = computed(() => new Intl.DateTimeFormat(locale, { dateStyle: 'long', timeZone }))
const timeFormat = computed(() => new Intl.DateTimeFormat(locale, { timeStyle: 'short', timeZone }))
const calendar = computed(() => new Intl.DateTimeFormat('en-US-u-ca-gregory-nu-latn', { year: 'numeric', month: 'numeric', day: 'numeric', timeZone }))
const relative = computed(() => new Intl.RelativeTimeFormat(locale, { numeric: 'auto' }))

function parseDate(value: TimelineEvent['date']) {
  if (value === undefined) return null
  const date = new Date(value)
  return Number.isFinite(date.getTime()) ? date : null
}
function dayNumber(date: Date) {
  const parts = calendar.value.formatToParts(date)
  const part = (type: Intl.DateTimeFormatPartTypes) => Number(parts.find(piece => piece.type === type)?.value)
  const day = new Date(0)
  day.setUTCFullYear(part('year'), part('month') - 1, part('day'))
  return Math.round(day.getTime() / 86400000)
}

const groups = computed(() => {
  type Entry = { item: TimelineEvent; date: Date | null; time: string }
  const result = new Map<number | null, { label: string; entries: Entry[] }>()
  const today = dayNumber(parseDate(now) ?? new Date())
  for (const item of items) {
    const date = parseDate(item.date)
    const key = grouped.value && date ? dayNumber(date) : null
    const time = date ? (grouped.value ? timeFormat.value.format(date) : `${dayFormat.value.format(date)} · ${timeFormat.value.format(date)}`) : ''
    const group = result.get(key)
    if (group) {
      group.entries.push({ item, date, time })
      continue
    }
    const offset = key === null ? null : key - today
    const label = date && offset !== null
      ? offset === 0 || offset === -1 ? relative.value.format(offset, 'day') : dayFormat.value.format(date)
      : ''
    result.set(key, { label, entries: [{ item, date, time }] })
  }
  return result
})

const detailsId = (id: string) => `${instanceId}-details-${encodeURIComponent(id)}`
const expandable = (item: TimelineEvent) => item.expandable ?? Boolean(item.details)
const context = (item: TimelineEvent) => ({ item, expanded: expanded.value.has(item.id) })

function toggle(id: string) {
  const next = new Set(expanded.value)
  if (next.has(id)) next.delete(id)
  else next.add(id)
  localKeys.value = [...next]
  expandedKeys.value = localKeys.value
}
function loadMore() {
  if (!loading && hasMore) emit('load-more')
}
</script>

<template>
  <div class="palm-ui-timeline" :data-variant="variant" :data-time-position="timePosition" :aria-busy="loading || undefined">
    <section v-for="([key, group], index) in groups" :key="key ?? 'ungrouped'" class="palm-ui-timeline__group"
      :aria-labelledby="group.label ? `${instanceId}-day-${index}` : undefined">
      <h3 v-if="group.label" :id="`${instanceId}-day-${index}`" class="palm-ui-timeline__day" :data-sticky="stickyDays || undefined">{{ group.label }}</h3>
      <ol class="palm-ui-timeline__list" role="list">
        <li v-for="{ item, date, time } in group.entries" :key="item.id" class="palm-ui-timeline__event"
          :data-status="item.status" :aria-current="item.status === 'current' ? 'step' : undefined">
          <div class="palm-ui-timeline__marker" aria-hidden="true">
            <slot name="marker" v-bind="context(item)">
              <Avatar v-if="variant === 'feed' && item.actor" :src="item.avatar" :name="item.actor" size="sm" />
              <IconCheck v-else-if="item.status === 'complete'" :size="14" />
              <IconAlertCircle v-else-if="item.status === 'error'" :size="14" />
              <IconPointFilled v-else-if="item.status !== 'upcoming'" :size="14" />
            </slot>
          </div>
          <time v-if="date" class="palm-ui-timeline__time" :datetime="date.toISOString()">{{ time }}</time>
          <div class="palm-ui-timeline__body">
            <button v-if="expandable(item)" type="button" class="palm-ui-timeline__trigger"
              :aria-expanded="expanded.has(item.id)" :aria-controls="detailsId(item.id)" @click="toggle(item.id)">
              <slot name="title" v-bind="context(item)">{{ item.title }}</slot>
              <IconChevronDown :size="16" aria-hidden="true" />
            </button>
            <div v-else class="palm-ui-timeline__title"><slot name="title" v-bind="context(item)">{{ item.title }}</slot></div>
            <span v-if="item.status" class="palm-ui-timeline__status">{{ copy[item.status] }}</span>
            <div v-if="item.description || $slots.description" class="palm-ui-timeline__description">
              <slot name="description" v-bind="context(item)">{{ item.description }}</slot>
            </div>
            <Transition name="palm-ui-timeline-details">
              <div v-if="expandable(item)" v-show="expanded.has(item.id)" :id="detailsId(item.id)" class="palm-ui-timeline__details">
                <slot name="details" v-bind="context(item)">{{ item.details }}</slot>
              </div>
            </Transition>
          </div>
        </li>
      </ol>
    </section>
    <p v-if="loading" class="palm-ui-timeline__message" role="status">{{ copy.loading }}</p>
    <div v-else-if="!items.length" class="palm-ui-timeline__message"><slot name="empty">{{ copy.empty }}</slot></div>
    <slot name="footer" :loading="loading" :load-more="loadMore">
      <Button v-if="hasMore" size="sm" variant="secondary" :disabled="loading" @click="loadMore">{{ copy.loadMore }}</Button>
    </slot>
  </div>
</template>
