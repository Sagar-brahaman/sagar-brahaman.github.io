# CountrySelect

Выбор страны с поиском по названию, двухбуквенному ISO-коду и телефонному префиксу. Флаги и коды берутся из тех же данных, что и у PhoneInput.

```vue
<script setup lang="ts">
import { shallowRef } from 'vue'
import { CountrySelect, type PhoneCountry } from '@/components/ui'

const country = shallowRef<PhoneCountry | null>('ES')
</script>

<template>
  <CountrySelect v-model="country" name="country" label="Страна" />
</template>
```

- `v-model` хранит ISO-код страны или `null`. `countries` ограничивает доступный список, `countryNames` переопределяет названия, `locale` задаёт язык списка и формат сортировки.
- `showFlag`, `showCountryCode` и `showCallingCode` по умолчанию включены. Их можно переключать независимо.
- `prefix` задаёт содержимое слева в поле. Доступны `flag`, `icon`, `code`, `calling-code` и `none`. Без явного `prefix` флаг в поле зависит от `showFlag`. При явном `prefix` настройка `showFlag` управляет флагами в списке.
- Поддерживаются `appearance`, `size`, `placeholder`, `disabled`, `required`, `error` и `clearable`. Для отправки с формой задайте `name`, при необходимости укажите `form`.
- Подключите `styles/select.css` и `styles/location-select.css`.
