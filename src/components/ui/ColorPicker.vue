<script setup lang="ts">
import { IconChevronDown, IconMinus } from '@tabler/icons-vue'
import { ColorPicker as PickerEngine } from '@shelamkoff/color-picker'
import { formatColor, parseColorInput } from '@shelamkoff/color-picker/color-math'
import { computed, shallowRef, useId, useTemplateRef, watch } from 'vue'
import { useAnchoredPopover } from './useAnchoredPopover'
import type { ColorPickerProps } from './color-picker.types'

const { label, appearance = 'filled', size, radius, clearable = false, disabled = false, readonly = false, locale = 'en' } = defineProps<ColorPickerProps>()
const model = defineModel<string | null>()
const id = useId()
const open = shallowRef(false)
const trigger = useTemplateRef<HTMLButtonElement>('trigger')
const popup = useTemplateRef<HTMLElement>('popup')
const content = useTemplateRef<HTMLElement>('content')
const blocked = computed(() => disabled || readonly)
const pickerLabel = computed(() => locale === 'ru' ? 'Выбор цвета' : 'Color picker')
const triggerLabel = computed(() => label || (locale === 'ru' ? 'Цвет' : 'Color'))
const color = computed(() => toHex(model.value))
const valueLabel = computed(() => color.value ?? (locale === 'ru' ? 'Без цвета' : 'No color'))

const controls = [
  ['.oe-color-sv', 'Saturation and brightness', 'Насыщенность и яркость'],
  ['.oe-color-hue', 'Hue', 'Оттенок'],
  ['.oe-color-alpha', 'Opacity', 'Непрозрачность'],
  ['.oe-color-format', 'Change color format', 'Изменить формат цвета'],
  ['.oe-color-hex', 'Color value', 'Значение цвета'],
  ['.oe-color-btn--eyedropper', 'Pick color from screen', 'Взять цвет с экрана'],
  ['.oe-color-btn--apply', 'Apply color', 'Применить цвет'],
  ['.oe-color-btn--remove', 'Remove color', 'Убрать цвет'],
] as const

let engine: PickerEngine | undefined
let focusPending = false

function toHex(value: string | null | undefined) {
  const parsed = value ? parseColorInput(value) : null
  return parsed ? formatColor(parsed.h, parsed.s, parsed.v, parsed.a, 'HEX').toLowerCase() : null
}

function close(restoreFocus = false) {
  if (!open.value) return
  open.value = false
  focusPending = false
  engine?.close()
  if (restoreFocus) trigger.value?.focus({ preventScroll: true })
}

function toggle() {
  if (blocked.value) return
  if (open.value) close()
  else {
    focusPending = true
    open.value = true
  }
}

function commit(value: string | null) {
  if (blocked.value || !open.value) return
  model.value = value
  close(true)
}

function syncLabels(element: HTMLElement) {
  element.setAttribute('aria-label', pickerLabel.value)
  for (const [selector, english, russian] of controls) {
    element.querySelector(selector)?.setAttribute('aria-label', locale === 'ru' ? russian : english)
  }
}

function handleEscape(event: KeyboardEvent) {
  if (event.key !== 'Escape' || event.isComposing) return
  event.preventDefault()
  event.stopPropagation()
  close(true)
}

watch(content, (mount, _, onCleanup) => {
  if (!mount) return
  const picker = new PickerEngine({ onApply: value => commit(toHex(value)), onRemove: () => { if (clearable) commit(null) } })
  engine = picker
  const { element } = picker
  mount.append(element)
  syncLabels(element)
  picker.open(color.value && model.value ? model.value : '#808080')

  const document = mount.ownerDocument
  const dismissOutside = (event: Event) => {
    const path = event.composedPath()
    if (popup.value && !path.includes(popup.value) && trigger.value && !path.includes(trigger.value)) close()
  }
  document.addEventListener('pointerdown', dismissOutside, true)
  document.addEventListener('focusin', dismissOutside, true)
  onCleanup(() => {
    document.removeEventListener('pointerdown', dismissOutside, true)
    document.removeEventListener('focusin', dismissOutside, true)
    picker.destroy()
    engine = undefined
  })
}, { flush: 'post' })

watch(model, value => {
  if (open.value && engine) engine.open(color.value && value ? value : '#808080')
})
watch(() => locale, () => { if (engine) syncLabels(engine.element) })
watch(blocked, blocked => { if (blocked) close() })

const { style } = useAnchoredPopover(popup, content, trigger, open, 'center', () => close(), () => {
  if (!focusPending) return
  focusPending = false
  engine?.element.querySelector<HTMLElement>('.oe-color-sv')?.focus({ preventScroll: true })
}, undefined, { tokenPrefix: 'dropdown-menu' })
</script>

<template>
  <div class="palm-ui-color-picker" :class="[`palm-ui-field-appearance--${appearance}`, size && `palm-ui-field-size--${size}`]" :data-palm-radius="radius">
    <label v-if="label" :for="`${id}-trigger`" class="palm-ui-field__label">{{ label }}</label>
    <button :id="`${id}-trigger`" ref="trigger" type="button" class="palm-ui-input palm-ui-color-picker__trigger" :disabled="disabled" :aria-disabled="readonly || undefined"
      :aria-label="`${triggerLabel} ${valueLabel}`" aria-haspopup="dialog" :aria-expanded="open"
      :aria-controls="open ? `${id}-picker` : undefined" @click="toggle">
      <span class="palm-ui-color-picker__swatch" :class="{ 'palm-ui-color-picker__swatch--empty': !color }" aria-hidden="true">
        <span v-if="color" :style="{ backgroundColor: color }" />
        <IconMinus v-else :size="14" />
      </span>
      <span class="palm-ui-color-picker__value">{{ valueLabel }}</span>
      <IconChevronDown class="palm-ui-color-picker__chevron" :size="16" aria-hidden="true" />
    </button>
    <div v-if="open" :id="`${id}-picker`" ref="popup" popover="manual" class="palm-ui-dropdown-menu palm-ui-color-picker__popup"
      :data-clearable="clearable" :style="style" @keydown.capture="handleEscape">
      <div ref="content" class="palm-ui-dropdown-menu__content palm-ui-color-picker__content"></div>
    </div>
  </div>
</template>

<style scoped>
.palm-ui-color-picker { display: grid; gap: var(--palm-space-2); min-inline-size: 0; }
.palm-ui-color-picker__trigger { display: flex; align-items: center; gap: var(--palm-space-2); text-align: start; }
.palm-ui-color-picker__trigger:not(:disabled, [aria-disabled='true']) { cursor: pointer; }
.palm-ui-color-picker__value { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.palm-ui-color-picker__chevron { flex: none; margin-inline-start: auto; color: var(--palm-color-text-muted); }
.palm-ui-color-picker__swatch {
  display: grid;
  place-items: center;
  flex: none;
  inline-size: var(--palm-space-5);
  block-size: var(--palm-space-5);
  overflow: hidden;
  border: var(--palm-control-border-width) solid var(--palm-color-border-default);
  border-radius: var(--palm-radius-full);
  background: repeating-conic-gradient(var(--palm-color-bg-surface-raised) 0% 25%, var(--palm-color-bg-surface) 0% 50%) 0 0 / 8px 8px;
}
.palm-ui-color-picker__swatch > span { inline-size: 100%; block-size: 100%; }
.palm-ui-color-picker__swatch--empty { background: var(--palm-color-bg-surface); }
.palm-ui-color-picker__popup {
  --oe-bg: var(--palm-color-bg-surface-raised);
  --oe-border: var(--palm-color-border-default);
  --oe-border-focus: var(--palm-color-border-field-focus);
  --oe-text-1: var(--palm-color-text-primary);
  --oe-text-3: var(--palm-color-text-secondary);
  --oe-card-hover: var(--palm-dropdown-menu-hover);
  --oe-success: var(--palm-color-feedback-success);
  --oe-danger: var(--palm-color-feedback-danger);
  --oe-font: var(--palm-font-family-sans);
  --oe-font-mono: var(--palm-font-family-mono);
  --oe-radius-sm: var(--palm-radius-control);
}
.palm-ui-color-picker__content {
  inline-size: min(20rem, calc(100vw - 2 * var(--palm-dropdown-menu-viewport-margin) - 2 * var(--palm-control-border-width)));
  padding: var(--palm-space-3);
}
.palm-ui-color-picker__content :deep(.oe-color-dropdown) {
  position: static;
  inline-size: 100%;
  padding: 0;
  transform: none;
  border: 0;
  background: transparent;
  box-shadow: none;
}
.palm-ui-color-picker__content :deep(:is(.oe-color-sv, .oe-color-hue, .oe-color-alpha)) {
  inline-size: 100%;
  border-radius: var(--palm-radius-control);
}
.palm-ui-color-picker__content :deep(.oe-color-sv) { block-size: clamp(7rem, 26dvh, 11rem); }
.palm-ui-color-picker__content :deep(.oe-color-bottom) { gap: var(--palm-space-1); }
.palm-ui-color-picker__content :deep(:is(.oe-color-format, .oe-color-hex, .oe-color-btn)) { block-size: var(--palm-space-8); }
.palm-ui-color-picker__content :deep(.oe-color-format) { font-size: var(--palm-font-size-xs); }
.palm-ui-color-picker__content :deep(.oe-color-hex) { font-size: var(--palm-font-size-sm); }
.palm-ui-color-picker__content :deep(.oe-color-btn) { inline-size: var(--palm-space-8); }
.palm-ui-color-picker__content :deep(.oe-color-btn svg) {
  inline-size: var(--palm-space-4);
  block-size: var(--palm-space-4);
}
.palm-ui-color-picker__popup[data-clearable='false'] :deep(.oe-color-btn--remove) { display: none; }
@media (pointer: coarse) {
  .palm-ui-color-picker__content :deep(:is(.oe-color-hue, .oe-color-alpha)) { block-size: var(--palm-space-6); }
  .palm-ui-color-picker__content :deep(.oe-color-hex) { font-size: var(--palm-font-size-base); }
}
@media (forced-colors: active) {
  .palm-ui-color-picker__swatch,
  .palm-ui-color-picker__content :deep(:is(.oe-color-sv, .oe-color-hue, .oe-color-alpha, .oe-color-preview)) { forced-color-adjust: none; }
  .palm-ui-color-picker__content :deep([role='slider']:focus-visible) { outline-color: Highlight; }
}
</style>
