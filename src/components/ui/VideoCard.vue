<script setup lang="ts">
import { computed, shallowRef, useId, useTemplateRef, watch } from 'vue'
import { IconClock, IconEye, IconPlayerPlayFilled } from '@tabler/icons-vue'
import Dialog from './Dialog.vue'
import VideoEmbed from './VideoEmbed.vue'
import { formatVideoDuration, resolveVideoSource } from './video-embed/source'
import type { VideoCardProps } from './video-card.types'

const {
  title, thumbnail, description, duration, href, src, provider, mode, labels, publication,
  layout = 'vertical', variant: requestedVariant = 'default', playback = 'inline',
} = defineProps<VideoCardProps>()
const emit = defineEmits<{ click: [event: MouseEvent] }>()
const card = useTemplateRef<HTMLElement>('card')
const variant = computed(() => {
  if (requestedVariant === 'outline') return 'feature'
  if (requestedVariant === 'editorial') return 'poster'
  return requestedVariant
})
const titleId = useId()
const descriptionId = `${titleId}-description`
const durationId = `${titleId}-duration`
const displayTitle = computed(() => title.trim() || 'Video')
const playLabel = computed(() => labels?.play ?? `Play video: ${displayTitle.value}`)
const hasSource = computed(() => Boolean(src?.trim()))
const source = computed(() => resolveVideoSource(src ?? '', provider))
const cardTag = computed(() => hasSource.value ? 'div' : href ? 'a' : 'button')
const thumbnailSrc = computed(() => thumbnail?.trim() || source.value?.poster)
const thumbnailFailed = shallowRef(false)
const formattedDuration = computed(() => formatVideoDuration(duration))
const describedBy = computed(() => [description && descriptionId, formattedDuration.value && durationId].filter(Boolean).join(' ') || undefined)
const watchDescription = computed(() => [titleId, describedBy.value].filter(Boolean).join(' '))
const inlineActive = shallowRef(false)
const dialogOpen = shallowRef(false)
const canShowPlay = computed(() => !inlineActive.value && (Boolean(source.value) || !hasSource.value))
const isOverlay = computed(() => variant.value === 'overlay')
const isPublication = computed(() => variant.value === 'publication')
const isPoster = computed(() => variant.value === 'poster')
const coverPlay = computed(() => variant.value === 'filled')
const showWatch = computed(() => canShowPlay.value && variant.value === 'feature')
const playerProps = computed(() => ({
  src: src ?? '', provider, mode, title: displayTitle.value, poster: thumbnailSrc.value,
  duration: isPublication.value ? undefined : duration, labels,
}))

watch(thumbnailSrc, () => { thumbnailFailed.value = false })
watch([() => src, () => provider, () => mode, () => playback], () => {
  inlineActive.value = false
  dialogOpen.value = false
})

function requestPlayback(active: boolean) {
  if (active && playback === 'dialog') dialogOpen.value = true
  else inlineActive.value = active
}

function playFromCard(event: MouseEvent) {
  if (playback === 'dialog') (event.currentTarget as HTMLButtonElement).focus({ preventScroll: true })
  else card.value?.focus({ preventScroll: true })
  requestPlayback(true)
}

function onCardClick(event: MouseEvent) {
  if (!hasSource.value) emit('click', event)
}
</script>

<template>
  <component
    :is="cardTag"
    ref="card"
    class="palm-ui-video-card"
    :data-layout="layout"
    :data-variant="variant"
    :data-playing="inlineActive || undefined"
    :data-actionable="!hasSource || undefined"
    :href="cardTag === 'a' ? href : undefined"
    :type="cardTag === 'button' ? 'button' : undefined"
    :tabindex="hasSource && playback === 'inline' ? -1 : undefined"
    :aria-labelledby="hasSource ? undefined : titleId"
    :aria-describedby="hasSource ? undefined : describedBy"
    @click="onCardClick"
  >
    <div v-if="source && (variant === 'embed' || isPublication || inlineActive)" class="palm-ui-video-card__media">
      <VideoEmbed v-bind="playerProps" :active="inlineActive" @update:active="requestPlayback" />
    </div>
    <span v-else class="palm-ui-video-card__media palm-ui-video-card__thumbnail">
      <img
        v-if="thumbnailSrc && !thumbnailFailed"
        :key="thumbnailSrc"
        :src="thumbnailSrc"
        alt=""
        width="320"
        height="180"
        loading="lazy"
        decoding="async"
        @error="thumbnailFailed = true"
      />
      <component v-if="(isPoster || isOverlay) && canShowPlay" :is="source ? 'button' : 'span'" class="palm-ui-video-card__trigger"
        :type="source ? 'button' : undefined" :aria-describedby="source ? watchDescription : undefined"
        :aria-hidden="source ? undefined : true" @click="source && playFromCard($event)">
        <span class="palm-ui-video-card__poster-watch" :class="{ 'palm-ui-video-card__overlay-watch': isOverlay }">
          <IconPlayerPlayFilled :size="isOverlay ? 18 : 16" aria-hidden="true" />
          {{ labels?.watch ?? 'Watch' }}
        </span>
      </component>
      <button v-else-if="source && coverPlay" type="button" class="palm-ui-video-card__trigger"
        :aria-label="playLabel" :aria-describedby="describedBy" @click="playFromCard">
        <span class="palm-ui-video-card__play" aria-hidden="true"><IconPlayerPlayFilled :size="16" /></span>
      </button>
      <span v-else-if="!hasSource && (coverPlay || variant === 'embed')" class="palm-ui-video-card__play" aria-hidden="true"><IconPlayerPlayFilled :size="16" /></span>
      <span v-else-if="!hasSource && isPublication" class="palm-ui-video-embed__play" aria-hidden="true">
        <span class="palm-ui-video-embed__play-face"><IconPlayerPlayFilled :size="36" /></span>
      </span>
      <span v-else-if="hasSource && !source" class="palm-ui-video-card__status" role="status">{{ labels?.unavailable ?? 'Video unavailable' }}</span>
      <span v-if="formattedDuration && (variant === 'embed' || isPoster)" :id="durationId" class="palm-ui-video-card__duration">{{ formattedDuration }}</span>
    </span>
    <span class="palm-ui-video-card__content">
      <component v-if="variant === 'default' && canShowPlay" :is="source ? 'button' : 'span'" class="palm-ui-video-card__tile-icon"
        :type="source ? 'button' : undefined" :aria-label="source ? playLabel : undefined"
        :aria-describedby="source ? watchDescription : undefined" :aria-hidden="source ? undefined : true"
        @click="source && playFromCard($event)">
        <IconPlayerPlayFilled :size="16" aria-hidden="true" />
      </component>
      <span class="palm-ui-video-card__text">
        <span :id="titleId" class="palm-ui-video-card__title">{{ displayTitle }}</span>
        <span v-if="description || (variant === 'feature' && formattedDuration)" class="palm-ui-video-card__meta">
          <span v-if="description" :id="descriptionId" class="palm-ui-video-card__description">{{ description }}</span>
          <template v-if="variant === 'feature' && formattedDuration">
            <span v-if="description" aria-hidden="true">·</span>
            <span :id="durationId" class="palm-ui-video-card__time">{{ formattedDuration }}</span>
          </template>
        </span>
        <span v-if="isPublication && (formattedDuration || publication?.views)"
          class="palm-ui-video-card__stats">
          <span v-if="publication?.views" class="palm-ui-video-card__time">
            <IconEye :size="16" aria-hidden="true" />{{ publication.views }}
          </span>
          <span v-if="formattedDuration" :id="durationId" class="palm-ui-video-card__time">
            <IconClock :size="16" aria-hidden="true" />{{ formattedDuration }}
          </span>
        </span>
      </span>
      <span v-if="variant === 'default' && formattedDuration" :id="durationId" class="palm-ui-video-card__time palm-ui-video-card__tile-time">{{ formattedDuration }}</span>
      <span v-if="formattedDuration && variant === 'filled'" :id="durationId" class="palm-ui-video-card__duration palm-ui-video-card__duration--meta">
        {{ formattedDuration }}
      </span>
      <span v-if="isOverlay && formattedDuration" :id="durationId" class="palm-ui-video-card__time palm-ui-video-card__cover-time">
        <IconClock :size="16" aria-hidden="true" />{{ formattedDuration }}
      </span>
      <span v-if="showWatch" class="palm-ui-video-card__actions">
        <component :is="source ? 'button' : 'span'" class="palm-ui-button palm-ui-button--secondary palm-ui-video-card__watch"
          :type="source ? 'button' : undefined" :aria-describedby="source ? watchDescription : undefined"
          :aria-hidden="source ? undefined : true" @click="source && playFromCard($event)">
          <span class="palm-ui-button__content">
            <IconPlayerPlayFilled class="palm-ui-button__icon" :size="16" aria-hidden="true" />
            {{ labels?.watch ?? 'Watch' }}
          </span>
        </component>
      </span>
    </span>

    <Dialog v-if="source && playback === 'dialog'" v-model="dialogOpen" class="palm-ui-video-card__dialog"
      :title="displayTitle" :close-label="labels?.close ?? 'Close video'" width="56rem">
      <VideoEmbed v-if="dialogOpen" v-bind="playerProps" active />
      <div v-else class="palm-ui-video-embed" :data-provider="source.provider" aria-hidden="true">
        <div class="palm-ui-video-embed__frame" />
      </div>
    </Dialog>
  </component>
</template>
