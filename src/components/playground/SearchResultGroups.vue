<script setup lang="ts">
import { computed, useId } from 'vue'
import { IconArrowUpRight, IconFileText } from '@tabler/icons-vue'
import Avatar from '../ui/Avatar.vue'
import VideoCard from '../ui/VideoCard.vue'
import { useGalleryPreferences } from '../../data/galleryPreferences'
import { searchScopes, type SearchExampleResult } from './searchInputExample'

const props = defineProps<{ items: readonly SearchExampleResult[] }>()
const emit = defineEmits<{ activate: [] }>()
const { t } = useGalleryPreferences()
const groupId = useId()
const groups = computed(() => searchScopes.cards
  .map(scope => ({ ...scope, items: props.items.filter(item => item.scope === scope.value) }))
  .filter(group => group.items.length > 0))
</script>

<template>
  <div class="search-result-groups">
    <section v-for="group in groups" :key="group.value" class="search-result-groups__section" :aria-labelledby="`${groupId}-${group.value}`">
      <h2 :id="`${groupId}-${group.value}`" class="search-result-groups__heading">{{ t(group.label) }}</h2>

      <ul v-if="group.value === 'video'" class="search-result-groups__videos" role="list">
        <li v-for="item in group.items" :key="item.id">
          <VideoCard :href="item.href" :thumbnail="item.thumbnail" :title="t(item.title)"
            :description="t(item.description ?? '')" :duration="item.duration" @click.exact="emit('activate')" />
        </li>
      </ul>

      <ul v-else-if="group.value === 'articles'" class="search-result-groups__list" role="list">
        <li v-for="item in group.items" :key="item.id">
          <a :href="item.href" class="palm-ui-dropdown-menu__item search-result-groups__row" @click.exact="emit('activate')">
            <span class="search-result-groups__file" aria-hidden="true"><IconFileText :size="18" /></span>
            <span class="search-result-groups__text">
              <strong>{{ t(item.title) }}</strong>
              <small>{{ t(item.description ?? '') }}</small>
            </span>
            <IconArrowUpRight :size="14" class="search-result-groups__arrow" aria-hidden="true" />
          </a>
        </li>
      </ul>

      <ul v-else class="search-result-groups__list" role="list">
        <li v-for="item in group.items" :key="item.id" class="search-result-groups__row search-result-groups__person">
          <Avatar :name="t(item.title)" :fallback="t(item.initials ?? '')" aria-hidden="true" />
          <span class="search-result-groups__text">
            <strong>{{ t(item.title) }}</strong>
            <small>{{ t(item.description ?? '') }}</small>
          </span>
        </li>
      </ul>
    </section>
  </div>
</template>

<style src="./searchResultGroups.css"></style>
