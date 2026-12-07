<script setup lang="ts">
import { shallowRef } from 'vue'
import CurrencyInput from '../ui/CurrencyInput.vue'
import SwapPanel from '../ui/SwapPanel.vue'
import type { PlaygroundValues, PropValue } from './types'
import { useGalleryPreferences } from '../../data/galleryPreferences'
const { t } = useGalleryPreferences()

defineProps<{ values: PlaygroundValues }>()
const emit = defineEmits<{ update: [key: string, value: PropValue] }>()

const euros = shallowRef<number | null>(100)
const dollars = shallowRef<number | null>(125)
</script>

<template>
  <SwapPanel
    style="inline-size: min(100%, 20rem)"
    :swapped="values.swapped === true"
    :animate="values.animate === true"
    :disabled="values.disabled === true"
    @update:swapped="emit('update', 'swapped', $event)"
  >
    <template #first><CurrencyInput v-model="euros" :label="t('Евро')" currency="EUR" /></template>
    <template #second><CurrencyInput v-model="dollars" :label="t('Доллар США')" currency="USD" /></template>
  </SwapPanel>
</template>
