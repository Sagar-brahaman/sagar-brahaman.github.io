<script setup lang="ts">
import { IconLoader2 as LoaderCircle } from '@tabler/icons-vue'
import { computed, useTemplateRef } from 'vue'
import { isUnderlineButtonEffect, type ButtonProps, type ButtonSlotContext } from './button.types'

const { variant = 'primary', size = 'md', tone, effect = 'none', loading = false, disabled = false, type = 'button' } = defineProps<ButtonProps>()
defineSlots<{ default?(props: ButtonSlotContext): unknown; leading?(props: ButtonSlotContext): unknown; trailing?(props: ButtonSlotContext): unknown }>()
const activeEffect = computed(() => {
  if (effect === 'none' || (isUnderlineButtonEffect(effect) && (variant !== 'text' || tone))) return undefined
  return effect
})
const button = useTemplateRef<HTMLButtonElement>('button')
defineExpose({ button, focus: (options?: FocusOptions) => button.value?.focus(options), blur: () => button.value?.blur() })
</script>

<template>
  <button ref="button" :type="type" class="palm-ui-button" :class="[tone ? ['palm-ui-button--tone', `palm-ui-tone--${tone}`] : `palm-ui-button--${variant}`, size !== 'md' && `palm-ui-button--${size}`]" :data-effect="activeEffect" :disabled="disabled || loading" :aria-busy="loading || undefined">
    <span class="palm-ui-button__content">
      <span v-if="$slots.leading" class="palm-ui-button__icon" aria-hidden="true"><slot name="leading" :loading="loading" :disabled="disabled || loading" /></span>
      <span v-if="isUnderlineButtonEffect(activeEffect)" class="palm-ui-button__label"><slot :loading="loading" :disabled="disabled || loading" /></span>
      <slot v-else :loading="loading" :disabled="disabled || loading" />
      <span v-if="$slots.trailing" class="palm-ui-button__icon" aria-hidden="true"><slot name="trailing" :loading="loading" :disabled="disabled || loading" /></span>
    </span>
    <LoaderCircle v-if="loading" class="button-loader" :size="16" aria-hidden="true" />
  </button>
</template>

<style scoped>
.button-loader { position: absolute; inset: 0; margin: auto; animation: button-spin 1s linear infinite; }
@keyframes button-spin { to { transform: rotate(360deg); } }
@media (prefers-reduced-motion: reduce) { .button-loader { animation: none; } }
</style>
