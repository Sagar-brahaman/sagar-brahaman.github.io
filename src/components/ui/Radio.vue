<script setup lang="ts">
import { useTemplateRef } from 'vue'
import { useFormReset } from './useFormReset'

defineOptions({ inheritAttrs: false })
const { label, name, value, form } = defineProps<{
  label?: string
  name?: string
  value: string | number
  form?: string
}>()
const model = defineModel<string | number | null>()
const input = useTemplateRef<HTMLInputElement>('input')
const initial = model.value
const initiallyChecked = initial === value

useFormReset(input, () => {
  if (model.value === value) model.value = initial
}, () => form)
</script>

<template>
  <label class="palm-ui-radio">
    <input v-bind="$attrs" ref="input" type="radio" class="palm-ui-radio__input" :name="name" :value="value"
      :form="form" :defaultChecked="initiallyChecked" :checked="model === value" @change="model = value" />
    <span class="palm-ui-radio__indicator" aria-hidden="true"><span class="palm-ui-radio__dot" /></span>
    <span v-if="$slots.default || label" class="palm-ui-radio__label"><slot>{{ label }}</slot></span>
  </label>
</template>
