<script setup lang="ts">
import { computed, reactive, shallowRef, useId } from 'vue'
import type { ExpandingGalleryProps } from './expanding-gallery'

const props = withDefaults(defineProps<ExpandingGalleryProps>(), {
  orientation: 'horizontal',
  label: 'Expandable panels',
  animate: true,
})
const emit = defineEmits<{ 'update:modelValue': [id: string] }>()
const localValue = shallowRef(props.defaultValue)
const descriptionId = useId()
const failedImages = reactive(new Set<string>())
const expanded = computed(() => {
  const id = props.modelValue ?? localValue.value
  return props.items.find(item => item.id === id)?.id ?? props.items[0]?.id
})

function activate(id: string) {
  if (id === expanded.value) return
  if (props.modelValue === undefined) localValue.value = id
  emit('update:modelValue', id)
}

function hover(event: PointerEvent, id: string) {
  if (event.pointerType === 'mouse' || (event.pointerType === 'pen' && event.buttons === 0)) activate(id)
}

function moveFocus(event: KeyboardEvent, index: number) {
  const last = props.items.length - 1
  let next: number
  switch (event.key) {
    case 'ArrowRight':
    case 'ArrowDown': next = index === last ? 0 : index + 1; break
    case 'ArrowLeft':
    case 'ArrowUp': next = index === 0 ? last : index - 1; break
    case 'Home': next = 0; break
    case 'End': next = last; break
    default: return
  }
  event.preventDefault()
  const button = event.currentTarget as HTMLButtonElement
  button.parentElement?.querySelectorAll<HTMLButtonElement>(':scope > button')[next]?.focus()
}

function hideFailedImage(event: Event) {
  const image = event.currentTarget as HTMLImageElement
  const source = image.getAttribute('src')
  if (source) failedImages.add(source)
}
</script>

<template>
  <div v-if="items.length" class="palm-ui-expanding-gallery" :data-orientation="orientation" :data-static="!animate || undefined">
    <div class="palm-ui-expanding-gallery__viewport">
      <div class="palm-ui-expanding-gallery__panels" role="group" :aria-label="label" :style="{ '--palm-ui-expanding-gallery-count': items.length }">
        <button
          v-for="(item, index) in items"
          :key="item.id"
          type="button"
          class="palm-ui-expanding-gallery__panel"
          :aria-label="item.title"
          :aria-pressed="expanded === item.id"
          :aria-describedby="expanded === item.id && item.description ? `${descriptionId}-${index}` : undefined"
          @pointerenter="hover($event, item.id)"
          @focus="activate(item.id)"
          @click="activate(item.id)"
          @keydown="moveFocus($event, index)"
        >
          <img
            v-if="item.image && !failedImages.has(item.image)"
            :key="item.image"
            :src="item.image"
            :style="{ objectPosition: item.imagePosition }"
            class="palm-ui-expanding-gallery__image"
            alt=""
            loading="lazy"
            decoding="async"
            @error="hideFailedImage"
          />
          <span class="palm-ui-expanding-gallery__caption">
            <span class="palm-ui-expanding-gallery__title">{{ item.title }}</span>
            <span v-if="item.description" class="palm-ui-expanding-gallery__detail" :aria-hidden="expanded !== item.id || undefined">
              <span :id="`${descriptionId}-${index}`" class="palm-ui-expanding-gallery__description">{{ item.description }}</span>
            </span>
          </span>
        </button>
      </div>
    </div>
  </div>
</template>
