<script setup lang="ts">
import { computed, reactive, shallowRef, useId, useTemplateRef, watch } from 'vue'
import { IconMovie, IconPlayerPlayFilled } from '@tabler/icons-vue'
import VideoEmbed from './VideoEmbed.vue'
import type { VideoPlaylistProps } from './video-embed/playlist'
import { formatVideoDuration, resolveVideoSource } from './video-embed/source'

const props = withDefaults(defineProps<VideoPlaylistProps>(), { title: 'Playlist', layout: 'side' })
const emit = defineEmits<{ 'update:modelValue': [id: string] }>()
const localSelection = shallowRef(props.defaultValue)
const headingId = useId()
const list = useTemplateRef<HTMLUListElement>('list')
const failedThumbnails = reactive(new Set<string>())

const rows = computed(() => props.items.map(item => ({
  item,
  thumbnail: item.thumbnail || item.poster || resolveVideoSource(item.src, item.provider)?.poster,
  duration: formatVideoDuration(item.duration),
})))
const active = computed(() => {
  const id = props.modelValue ?? localSelection.value
  return props.items.find(item => item.id === id) ?? props.items[0]
})
const countLabel = computed(() => {
  const count = props.items.length
  return props.formatCount?.(count) ?? `${count} ${count === 1 ? 'video' : 'videos'}`
})

function select(id: string) {
  if (id === active.value?.id) return
  if (props.modelValue === undefined) localSelection.value = id
  emit('update:modelValue', id)
}

watch([() => active.value?.id, list, () => props.layout], ([, viewport, layout]) => {
  const row = viewport?.querySelector('[aria-current="true"]')
  if (!viewport || !row) return
  const bounds = viewport.getBoundingClientRect()
  const target = row.getBoundingClientRect()
  if (layout === 'bottom') {
    if (target.left < bounds.left) viewport.scrollLeft += target.left - bounds.left
    else if (target.right > bounds.right) viewport.scrollLeft += target.right - bounds.right
    return
  }
  if (viewport.clientHeight >= viewport.scrollHeight) return
  if (target.top < bounds.top) viewport.scrollTop += target.top - bounds.top
  else if (target.bottom > bounds.bottom) viewport.scrollTop += target.bottom - bounds.bottom
}, { flush: 'post' })
</script>

<template>
  <div class="palm-ui-video-playlist" :data-layout="layout">
    <div class="palm-ui-video-playlist__layout">
      <VideoEmbed
        v-if="active"
        :key="active.id"
        :src="active.src"
        :provider="active.provider"
        :title="active.title"
        :poster="active.poster"
        :duration="active.duration"
        :mode="mode"
        :ratio="ratio"
        :labels="labels"
      />
      <section class="palm-ui-video-playlist__panel" :aria-labelledby="headingId">
        <header class="palm-ui-video-playlist__header">
          <h2 :id="headingId" class="palm-ui-video-playlist__title">{{ title }}</h2>
          <p class="palm-ui-video-playlist__count">{{ countLabel }}</p>
        </header>
        <ul v-if="rows.length" ref="list" class="palm-ui-video-playlist__list" role="list">
          <li v-for="{ item, thumbnail, duration } in rows" :key="item.id" class="palm-ui-video-playlist__item">
            <button
              type="button"
              class="palm-ui-video-playlist__row"
              :aria-current="item.id === active?.id ? 'true' : undefined"
              @click="select(item.id)"
            >
              <span class="palm-ui-video-playlist__marker" aria-hidden="true">
                <IconPlayerPlayFilled v-if="item.id === active?.id" :size="14" />
              </span>
              <span class="palm-ui-video-playlist__name">{{ item.title }}</span>
              <span class="palm-ui-video-playlist__thumbnail">
                <img
                  v-if="thumbnail && !failedThumbnails.has(thumbnail)"
                  :src="thumbnail"
                  alt=""
                  loading="lazy"
                  decoding="async"
                  @error="failedThumbnails.add(thumbnail)"
                />
                <IconMovie v-else :size="20" aria-hidden="true" />
                <span v-if="duration" class="palm-ui-video-playlist__duration">{{ duration }}</span>
              </span>
            </button>
          </li>
        </ul>
        <p v-else class="palm-ui-video-playlist__empty">{{ labels?.empty ?? 'No videos' }}</p>
      </section>
    </div>
  </div>
</template>
