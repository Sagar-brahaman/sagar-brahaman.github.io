<script setup lang="ts">
import { computed } from 'vue'
import { IconFlag } from '@tabler/icons-vue'
import Select from './select/Select.vue'
import type { ModelValue, SyncSearchFn } from './select/types'
import { phoneFlag } from './phone-input/flags'
import { phoneCountries } from './phone-input/phone'
import type { PhoneCountry, PhoneCountryOption } from './phone-input/types'
import type { CountrySelectProps } from './location-select/types'
import { normalizeLocationSearch } from './location-select/search'

const model = defineModel<PhoneCountry | null>()
const {
  locale = 'ru', label, placeholder, id, name, form, required, disabled, error, size, appearance,
  countries, countryNames, prefix, clearable = true, showFlag = true, showCountryCode = true, showCallingCode = true,
} = defineProps<CountrySelectProps>()

const fieldPrefix = computed(() => prefix ?? (showFlag ? 'flag' : 'none'))
const englishNames = new Intl.DisplayNames('en', { type: 'region' })
const isRussian = computed(() => locale.split('-')[0]?.toLowerCase() === 'ru')
const labels = computed(() => isRussian.value
  ? { placeholder: 'Выберите страну', search: 'Найти страну', list: 'Страны', clear: 'Очистить страну', empty: 'Список стран пуст', noResults: 'Страны не найдены' }
  : { placeholder: 'Select country', search: 'Search countries', list: 'Countries', clear: 'Clear country', empty: 'No countries available', noResults: 'No countries found' })

function toOption(country: PhoneCountryOption) {
  return {
    ...country,
    value: country.code,
    label: [
      country.name,
      showCountryCode || fieldPrefix.value === 'code' ? country.code : '',
      showCallingCode || fieldPrefix.value === 'calling-code' ? country.callingCode : '',
    ].filter(Boolean).join(', '),
    flag: phoneFlag(country.code),
    keywords: normalizeLocationSearch(`${country.name} ${englishNames.of(country.code)}`),
  }
}

const options = computed(() => countries?.length === 0 ? [] : phoneCountries(locale, countries, countryNames).map(toOption))
const selectedOptions = computed(() => {
  if (!model.value || options.value.some(option => option.value === model.value)) return []
  const country = phoneCountries(locale, [model.value], countryNames)[0]
  return country ? [toOption(country)] : []
})
const selected = computed(() => options.value.find(option => option.value === model.value) ?? selectedOptions.value[0])
const prefixCode = computed(() => {
  if (fieldPrefix.value === 'code') return selected.value?.code
  if (fieldPrefix.value === 'calling-code') return selected.value?.callingCode
})

const search: SyncSearchFn<ReturnType<typeof toOption>> = (query, items) => {
  const term = normalizeLocationSearch(query)
  if (/^\+?\d+$/.test(term)) {
    const prefix = term.startsWith('+') ? term : `+${term}`
    return items.filter(({ raw }) => raw.callingCode.startsWith(prefix))
  }
  const matches = items.filter(({ raw }) => raw.keywords.includes(term) || raw.code.toLowerCase().startsWith(term))
  const exact = matches.findIndex(({ raw }) => raw.code.toLowerCase() === term)
  if (exact > 0) matches.unshift(...matches.splice(exact, 1))
  return matches
}

function select(value: ModelValue): void {
  if (value === null || typeof value === 'string') model.value = value as PhoneCountry | null
}
</script>

<template>
  <Select :model-value="model" :options="options" :selected-options="selectedOptions" :search="search" virtual
    :id="id" :name="name" :form="form" :label="label" :placeholder="placeholder || labels.placeholder"
    :required="required" :disabled="disabled" :error="error" :size="size" :appearance="appearance"
    :clearable="clearable" :toggle-select="false" :search-placeholder="labels.search" :list-aria-label="labels.list"
    :clear-aria-label="labels.clear" :no-options-text="labels.empty" :no-results-text="labels.noResults" @update:model-value="select">
    <template #prefix-icon v-if="fieldPrefix !== 'none'">
      <img v-if="fieldPrefix === 'flag' && selected?.flag" class="palm-ui-location-select__flag" :src="selected.flag" alt="" />
      <bdi v-else-if="prefixCode" class="palm-ui-location-select__meta" aria-hidden="true">{{ prefixCode }}</bdi>
      <IconFlag v-else :size="18" aria-hidden="true" />
    </template>
    <template #selection="{ option, displayText, hasSelection }">
      <span v-if="option" class="palm-ui-location-select__row">
        <span class="palm-ui-location-select__name" :title="option.raw.name">{{ option.raw.name }}</span>
        <bdi v-if="showCountryCode && fieldPrefix !== 'code'" class="palm-ui-location-select__meta">{{ option.raw.code }}</bdi>
        <bdi v-if="showCallingCode && fieldPrefix !== 'calling-code'" class="palm-ui-location-select__meta">{{ option.raw.callingCode }}</bdi>
      </span>
      <span v-else class="palm-ui-selectbox-text" :class="{ 'is-placeholder': !hasSelection }">{{ displayText }}</span>
    </template>
    <template #option="{ option: { raw } }">
      <span class="palm-ui-location-select__row">
        <img v-if="showFlag && raw.flag" class="palm-ui-location-select__flag" :src="raw.flag" alt="" />
        <span class="palm-ui-location-select__name" :title="raw.name">{{ raw.name }}</span>
        <bdi v-if="showCountryCode" class="palm-ui-location-select__meta palm-ui-location-select__iso-code">{{ raw.code }}</bdi>
        <bdi v-if="showCallingCode" class="palm-ui-location-select__meta palm-ui-location-select__calling-code">{{ raw.callingCode }}</bdi>
      </span>
    </template>
  </Select>
</template>
