# TonePicker

Семантическая палитра с управлением стрелками, Home и End. Состояние принадлежит `v-model`; `disabled` блокирует выбор, `readonly` сохраняет возможность фокусировки без изменения значения.

```vue
<script setup lang="ts">
import { shallowRef } from 'vue'
import { TonePicker, type TonePickerOption, type TonePickerValue } from '@/components/ui'

const tone = shallowRef<TonePickerValue>('accent')
const options: TonePickerOption[] = [
  { value: 'accent', label: 'Акцентный' },
  { value: 'blue', label: 'Синий' },
  { value: 'red', label: 'Красный', disabled: true },
]
</script>

<template>
  <TonePicker v-model="tone" :options="options" label="Тон" />
</template>
```

Пропсы: `label`, `options: readonly TonePickerOption[]`, `disabled`, `readonly`. У опции есть `value: TonePickerValue`, `label` и необязательный `disabled`. `null` означает отсутствие выбранного тона, а не смешанный цвет. Для собственной палитры передайте только нужные опции; демо и настройки компонентов показывают шесть существующих тонов.

Свойства `size` у компонента нет. Размеры, зазор и форма настраиваются CSS-алиасами `--palm-tone-picker-size`, `--palm-tone-picker-target-size`, `--palm-tone-picker-gap`, `--palm-tone-picker-radius`.
