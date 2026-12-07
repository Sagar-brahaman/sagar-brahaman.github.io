<script setup lang="ts">
import { computed, reactive, shallowRef, useId } from 'vue'
import Accordion from '../ui/Accordion.vue'
import Collapsible from '../ui/Collapsible.vue'
import Field from '../ui/Field.vue'
import Input from '../ui/Input.vue'
import { accordionExamples, localizedAccordionExample, type AccordionExample } from './disclosureExample'
import type { PlaygroundValues, PropValue } from './types'
import { useGalleryPreferences } from '../../data/galleryPreferences'

const props = defineProps<{ id: string; values: PlaygroundValues }>()
const emit = defineEmits<{ update: [key: string, value: PropValue] }>()

const project = shallowRef('Palm UI')
const openByExample = reactive({ sections: accordionExamples.sections.open, faq: accordionExamples.faq.open })
const { t } = useGalleryPreferences()
const titleId = useId()
const exampleName = computed<AccordionExample>(() => props.values.example === 'faq' ? 'faq' : 'sections')
const example = computed(() => localizedAccordionExample(exampleName.value, t))
const title = computed(() => props.id === 'accordion' ? example.value.title : undefined)
const variant = computed(() => {
  const value = props.values.variant
  return value === 'divided' || value === 'plus' || value === 'circular' ? value : 'default'
})
const indicator = computed(() => {
  const value = props.values.indicator
  return value === 'chevron' || value === 'plus' ? value : undefined
})
</script>

<template>
  <component
    :is="title ? 'section' : 'div'"
    class="disclosure-preview"
    :class="{ 'disclosure-preview--faq': title, 'disclosure-preview--circular': variant === 'circular' }"
    :aria-labelledby="title ? titleId : undefined"
  >
    <Collapsible
      v-if="id === 'collapsible'"
      :label="String(values.label ?? '')"
      :open="values.open === true"
      :disabled="values.disabled === true"
      :animate="values.animate === true"
      @update:open="emit('update', 'open', $event === true)"
    >
      <Field v-slot="{ id: inputId }" :label="t('Название проекта')">
        <Input :id="inputId" v-model="project" />
      </Field>
    </Collapsible>
    <template v-else>
      <h2 v-if="title" :id="titleId" class="disclosure-preview__title">{{ title }}</h2>
      <Accordion
        v-model="openByExample[exampleName]"
        :items="example.items"
        :variant="variant"
        :indicator="indicator"
        :multiple="values.multiple === true"
        :animate="values.animate === true"
      />
    </template>
  </component>
</template>
