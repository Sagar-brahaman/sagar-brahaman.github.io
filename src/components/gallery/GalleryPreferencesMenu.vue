<script setup lang="ts">
import { computed, useId, useTemplateRef } from 'vue'
import { IconCheck, IconLanguage, IconPalette } from '@tabler/icons-vue'
import DropdownMenu from '../ui/dropdown-menu/DropdownMenu.vue'
import IconButton from '../ui/IconButton.vue'
import { vDropdownMenu } from '../ui/dropdown-menu/vDropdownMenu'
import type { DropdownMenuControls } from '../ui'
import { galleryLanguages, galleryThemes, isGalleryTheme, useGalleryPreferences } from '../../data/galleryPreferences'

const { language, theme, t } = useGalleryPreferences()
const id = useId()
const languageMenu = useTemplateRef<DropdownMenuControls>('languageMenu')
const themeMenu = useTemplateRef<DropdownMenuControls>('themeMenu')
const languageGroups = computed(() => [{
  id: 'languages',
  items: Object.entries(galleryLanguages).map(([id, label]) => ({ id, label, checked: id === language.value })),
}])
const themeGroups = computed(() => [{
  id: 'themes',
  items: Object.entries(galleryThemes).map(([id, label]) => ({ id, label, checked: id === theme.value })),
}])
</script>

<template>
  <IconButton :id="`${id}-language`" v-dropdown-menu="languageMenu" size="sm" :label="t('Язык')" :title="`${t('Язык')} · ${galleryLanguages[language]}`">
    <IconLanguage :size="19" />
  </IconButton>
  <DropdownMenu ref="languageMenu" :groups="languageGroups" :label="t('Язык')" align="end" :trigger="false" @select="item => { if (item.id === 'ru' || item.id === 'en') language = item.id }">
    <template #icon="{ item }"><IconCheck :class="{ 'preference-check-hidden': !item.checked }" :size="16" /></template>
  </DropdownMenu>
  <IconButton :id="`${id}-theme`" v-dropdown-menu="themeMenu" size="sm" :label="t('Тема')" :title="`${t('Тема')} · ${galleryThemes[theme]}`">
    <IconPalette :size="19" />
  </IconButton>
  <DropdownMenu ref="themeMenu" :groups="themeGroups" :label="t('Тема')" align="end" :trigger="false" @select="item => { if (isGalleryTheme(item.id)) theme = item.id }">
    <template #icon="{ item }"><IconCheck :class="{ 'preference-check-hidden': !item.checked }" :size="16" /></template>
  </DropdownMenu>
</template>

<style scoped>
.preference-check-hidden { visibility: hidden; }
</style>
