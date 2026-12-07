<script setup lang="ts">
import { computed, shallowRef, useTemplateRef, watch } from 'vue'
import { IconLoader2, IconPlayerPlayFilled } from '@tabler/icons-vue'
import VideoEmbedPlayer from './video-embed/VideoEmbedPlayer.vue'
import { formatVideoDuration, resolveVideoSource } from './video-embed/source'
import type { VideoEmbedProps, VideoEmbedProvider } from './video-embed/types'

const { src, mode = 'native', provider, title, showTitle = false, poster, duration, ratio = '16:9', labels } = defineProps<VideoEmbedProps>()
const active = defineModel<boolean>('active', { default: false })
const emit = defineEmits<{ play: [context: { provider: VideoEmbedProvider; src: string }] }>()
const source = computed(() => resolveVideoSource(src, provider))
const posterSrc = computed(() => poster?.trim() || source.value?.poster)
const titleText = computed(() => title?.trim())
const displayTitle = computed(() => titleText.value || 'Video')
const formattedDuration = computed(() => formatVideoDuration(duration))
const trigger = useTemplateRef<HTMLButtonElement>('trigger')
const revealed = shallowRef(false)
const pending = computed(() => Boolean(source.value) && active.value && mode === 'plyr' && !revealed.value)
const showCover = computed(() => !active.value || pending.value)
const loadingLabel = computed(() => labels?.loading ?? 'Loading video…')
const focusPlayer = shallowRef(false)
const posterFailed = shallowRef(false)

function resetPlayer() {
  revealed.value = false
  focusPlayer.value = false
}

watch(active, value => { if (!value) resetPlayer() }, { flush: 'sync' })
watch([() => source.value?.src, () => source.value?.provider, () => mode], () => {
  resetPlayer()
  if (active.value) active.value = false
})
watch(posterSrc, () => { posterFailed.value = false })

function rememberTriggerFocus() {
  const button = trigger.value
  focusPlayer.value = Boolean(button && button.ownerDocument.activeElement === button)
}

function activate() {
  if (!source.value || active.value) return
  trigger.value?.focus({ preventScroll: true })
  rememberTriggerFocus()
  active.value = true
  emit('play', { provider: source.value.provider, src })
}

function showPlayer() {
  if (!pending.value) return
  rememberTriggerFocus()
  revealed.value = true
}

function disableLeavingTrigger(element: Element) {
  element.setAttribute('inert', '')
}
</script>

<template>
  <figure class="palm-ui-video-embed" :data-ratio="ratio" :data-provider="source?.provider" :data-loading="pending || undefined">
    <div class="palm-ui-video-embed__frame">
      <VideoEmbedPlayer
        v-if="active && source"
        :key="`${mode}:${source.provider}:${source.src}`"
        :source="source"
        :mode="mode"
        :title="displayTitle"
        :ratio="ratio"
        :focus="focusPlayer"
        :pending="pending"
        @reveal="showPlayer"
      />
      <Transition name="palm-ui-video-embed-poster">
        <img
          v-if="source && showCover && posterSrc && !posterFailed"
          :key="posterSrc"
          class="palm-ui-video-embed__poster"
          :src="posterSrc"
          alt=""
          loading="lazy"
          decoding="async"
          @error="posterFailed = true"
        />
      </Transition>
      <Transition name="palm-ui-video-embed-trigger" @before-leave="disableLeavingTrigger">
        <button
          v-if="source && showCover"
          ref="trigger"
          type="button"
          class="palm-ui-video-embed__play"
          :aria-disabled="pending || undefined"
          :aria-label="pending ? loadingLabel : (labels?.play ?? `Play video: ${displayTitle}`)"
          @click="activate"
        >
          <span class="palm-ui-video-embed__play-face" aria-hidden="true">
            <IconLoader2 v-if="pending" :size="36" class="palm-ui-video-embed__spinner" />
            <IconPlayerPlayFilled v-else :size="36" />
          </span>
        </button>
      </Transition>
      <span v-if="source && showCover && formattedDuration" class="palm-ui-video-embed__duration">{{ formattedDuration }}</span>
      <span v-if="pending" class="palm-ui-video-embed__sr-only" role="status">{{ loadingLabel }}</span>
      <p v-if="!source" class="palm-ui-video-embed__status" role="status">{{ labels?.unavailable ?? 'Video unavailable' }}</p>
    </div>
    <figcaption v-if="showTitle && titleText" class="palm-ui-video-embed__title">{{ titleText }}</figcaption>
  </figure>
</template>
