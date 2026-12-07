<script setup lang="ts">
import { onBeforeUnmount, onMounted, useTemplateRef, watch } from 'vue'
import type Plyr from 'plyr'
import type { VideoSource } from './source'
import type { VideoEmbedMode, VideoEmbedRatio } from './types'

const props = defineProps<{
  source: VideoSource
  mode: VideoEmbedMode
  title: string
  ratio: VideoEmbedRatio
  focus: boolean
  pending: boolean
}>()
const emit = defineEmits<{ reveal: [] }>()
const host = useTemplateRef<HTMLElement>('host')
let player: Plyr | undefined
let disposed = false
let revealed = false
let startTimer: ReturnType<typeof setTimeout> | undefined
const startupTimeout = 8_000

function reveal() {
  if (disposed || revealed) return
  revealed = true
  clearTimeout(startTimer)
  emit('reveal')
}

function focusPlayer() {
  const container = host.value
  const target = container?.querySelector<HTMLElement>('.plyr__controls button[data-plyr="play"]')
    ?? container?.querySelector<HTMLElement>('iframe, video')
    ?? container
  target?.focus({ preventScroll: true })
}

function nativePlayer(document: Document) {
  if (props.source.provider === 'file') {
    const video = document.createElement('video')
    video.controls = true
    video.autoplay = true
    video.playsInline = true
    video.preload = 'metadata'
    video.setAttribute('aria-label', props.title)
    video.src = props.source.src
    return video
  }
  const url = new URL(props.source.src)
  url.searchParams.set('autoplay', '1')
  const iframe = document.createElement('iframe')
  iframe.title = props.title
  iframe.allow = 'autoplay; fullscreen; encrypted-media; picture-in-picture'
  iframe.allowFullscreen = true
  iframe.referrerPolicy = 'strict-origin-when-cross-origin'
  iframe.src = url.href
  return iframe
}

onMounted(async () => {
  const container = host.value
  if (!container) return
  const document = container.ownerDocument
  const showNativePlayer = () => {
    container.replaceChildren(nativePlayer(document))
    if (props.pending) reveal()
    else if (props.focus) focusPlayer()
  }

  if (props.mode === 'native') {
    showNativePlayer()
    return
  }

  startTimer = setTimeout(() => {
    if (player) reveal()
    else showNativePlayer()
  }, startupTimeout)

  try {
    const { Plyr, loadProviderSdk } = await import('./plyrRuntime')
    if (disposed || revealed) return
    const { provider, src } = props.source
    const supported = provider === 'file' || await loadProviderSdk(provider, document)
    if (disposed || revealed) return
    if (supported) {
      const target = provider === 'file' ? nativePlayer(document) : document.createElement('div')
      if (provider !== 'file') {
        const url = new URL(src)
        target.dataset.plyrProvider = provider
        target.dataset.plyrEmbedId = url.pathname.split('/').pop()
        const hash = url.searchParams.get('h')
        if (hash) target.dataset.plyrEmbedHash = hash
      }
      container.append(target)
      const options: Plyr.Options & { title: string } = {
        title: props.title,
        ratio: props.ratio,
        autoplay: true,
        autopause: false,
        controls: ['play-large', 'play', 'progress', 'current-time', 'mute', 'volume', 'captions', 'fullscreen'],
        youtube: { noCookie: true },
        vimeo: { referrerPolicy: 'strict-origin-when-cross-origin' },
      }
      player = new Plyr(target, options)
      player.once('playing', reveal)
      player.once('error', reveal)
      player.once('ready', () => { if (disposed) player?.destroy() })
      return
    }
  } catch {
    if (disposed || revealed) return
  }

  showNativePlayer()
})

watch(() => props.ratio, ratio => { if (player) player.ratio = ratio })
watch(() => props.pending, pending => {
  if (!pending && props.focus) focusPlayer()
}, { flush: 'post' })
watch(() => props.title, title => {
  host.value?.querySelector('iframe')?.setAttribute('title', title)
  host.value?.querySelector('video')?.setAttribute('aria-label', title)
})
onBeforeUnmount(() => {
  disposed = true
  clearTimeout(startTimer)
  const video = host.value?.querySelector('video')
  player?.destroy()
  if (video) {
    video.pause()
    video.removeAttribute('src')
    video.load()
  }
})
</script>

<template>
  <div class="palm-ui-video-embed__playback">
    <div ref="host" class="palm-ui-video-embed__player" tabindex="-1" :aria-label="title" :inert="pending || undefined" />
  </div>
</template>
