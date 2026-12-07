<script setup lang="ts">
import type { Tone } from './types'
const { tone } = defineProps<{ tone?: Tone }>()
</script>

<template>
  <span class="palm-ui-badge" :class="tone ? ['palm-ui-badge--tone', `palm-ui-tone--${tone}`] : 'palm-ui-badge--neutral'"><slot /></span>
</template>
