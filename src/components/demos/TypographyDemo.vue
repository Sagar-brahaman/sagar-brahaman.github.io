<script setup lang="ts">
import { useGalleryPreferences } from '../../data/galleryPreferences'
const { t } = useGalleryPreferences()
</script>

<template>
  <div class="type-demo">
    <div class="font-description"><div><strong>Inter</strong><span>{{ t('Интерфейс · system UI fallback') }}</span></div><div><strong class="mono-text">IBM Plex Mono</strong><span>{{ t('Код · monospace fallback') }}</span></div></div>
    <div class="type-row"><code>Display / 40</code><span class="type-display">{{ t('Всё на своих местах.') }}</span></div>
    <div class="type-row"><code>Heading / 28</code><span class="type-heading">{{ t('Детали имеют значение') }}</span></div>
    <div class="type-row"><code>Title / 18</code><span class="type-title">{{ t('Общее рабочее пространство') }}</span></div>
    <div class="type-row"><code>Body / 16</code><span class="type-body">{{ t('Продуманный интерфейс помогает сосредоточиться на задаче.') }}</span></div>
    <div class="type-row"><code>Supporting / 13</code><span class="type-supporting">{{ t('Подписи, описания полей и дополнительная информация.') }}</span></div>
    <div class="type-row"><code>Mono / 13</code><span class="type-mono">--palm-color-accent-default</span></div>
  </div>
</template>
