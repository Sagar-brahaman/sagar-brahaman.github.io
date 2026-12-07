<script setup lang="ts">
import { computed, useTemplateRef } from 'vue'
import { IconArchive, IconChevronDown, IconCopy, IconPencil, IconTrash } from '@tabler/icons-vue'
import DropdownMenu from '../ui/dropdown-menu/DropdownMenu.vue'
import { vDropdownMenu } from '../ui/dropdown-menu/vDropdownMenu'
import type { DropdownMenuControls } from '../ui'
import { dropdownExampleGroups, dropdownExampleIconNames } from './dropdownExample'
import type { PlaygroundValues } from './types'
import { useGalleryPreferences } from '../../data/galleryPreferences'

const { values } = defineProps<{ values: PlaygroundValues }>()
const emit = defineEmits<{ notify: [message: string] }>()
const menu = useTemplateRef<DropdownMenuControls>('menu')
const { t } = useGalleryPreferences()
const icons = { IconArchive, IconCopy, IconPencil, IconTrash }
const groups = computed(() => dropdownExampleGroups.map(group => ({
  ...group,
  label: 'label' in group ? t(group.label) : undefined,
  items: group.items.map(item => ({
    ...item,
    label: t(item.label),
    icon: icons[dropdownExampleIconNames[item.id]],
  })),
})))
const directive = computed(() => values.api === 'directive')
const label = computed(() => String(values.label || t('Действия')))
const align = computed(() => values.align === 'center' || values.align === 'end' ? values.align : 'start')
const activation = computed(() => values.activation === 'context' ? 'context' : 'click')
</script>

<template>
  <button
    v-if="directive"
    v-dropdown-menu="menu"
    type="button"
    class="palm-ui-button palm-ui-button--secondary"
    :disabled="values.disabled === true"
  >
    <span class="palm-ui-button__content">{{ label }} <IconChevronDown :size="16" aria-hidden="true" /></span>
  </button>
  <DropdownMenu
    ref="menu"
    :groups="groups"
    :label="label"
    :align="align"
    :activation="activation"
    :trigger="!directive"
    :disabled="values.disabled === true"
    @select="emit('notify', $event.label)"
  />
</template>
