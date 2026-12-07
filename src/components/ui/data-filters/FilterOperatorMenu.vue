<script setup lang="ts">
import { computed, useTemplateRef } from 'vue'
import { IconChevronDown } from '@tabler/icons-vue'
import DropdownMenu from '../dropdown-menu/DropdownMenu.vue'
import type { DropdownMenuItem } from '../dropdown-menu/types'
import { vDropdownMenu } from '../dropdown-menu/vDropdownMenu'
import { filterOperators } from './model'
import type { FilterField, FilterOperator, FilterRule } from './types'

const { field, rule, label, operators } = defineProps<{
  field: FilterField
  rule: FilterRule
  label: string
  operators: Record<FilterOperator, string>
}>()
const emit = defineEmits<{ update: [rule: FilterRule] }>()
const menu = useTemplateRef<InstanceType<typeof DropdownMenu>>('menu')
const available = computed(() => filterOperators(field))
const groups = computed(() => [{ id: 'operators', items: available.value.map(operator => ({
  id: operator, label: operators[operator], checked: operator === rule.operator,
})) }])
const valueless: readonly FilterOperator[] = ['empty', 'notEmpty']
function select(item: DropdownMenuItem) {
  const operator = available.value.find(value => value === item.id)
  if (!operator || operator === rule.operator) return
  const keepValue = !valueless.includes(rule.operator) && !valueless.includes(operator) && rule.operator !== 'between' && operator !== 'between'
  emit('update', { ...rule, operator, value: keepValue ? rule.value : null })
}
</script>

<template>
  <template v-if="available.length > 1">
    <button v-dropdown-menu="menu" type="button" class="palm-ui-data-filters__operator" :aria-label="`${label}: ${operators[rule.operator]}`">
      <span>{{ operators[rule.operator] }}</span><IconChevronDown :size="14" aria-hidden="true" />
    </button>
    <DropdownMenu ref="menu" :trigger="false" align="end" :groups="groups" :label="label" @select="select" />
  </template>
  <span v-else class="palm-ui-data-filters__operator">{{ operators[rule.operator] }}</span>
</template>
