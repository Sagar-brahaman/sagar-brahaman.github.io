# TimeZoneSelect

Выбор часового пояса с поиском по городу, IANA ID, доступным сокращениям или смещению UTC. Например, `UTC-4` и `+05:30`.

```vue
<script setup lang="ts">
import { shallowRef } from 'vue'
import { TimeZoneSelect } from '@/components/ui'

const timeZone = shallowRef<string | null>('Europe/Moscow')
</script>

<template>
  <TimeZoneSelect v-model="timeZone" name="timezone" label="Часовой пояс" group-by="offset" show-time />
</template>
```

- `v-model` хранит идентификатор IANA или `null`. `timeZones` ограничивает доступные варианты. По умолчанию список поставляет браузер через `Intl`.
- `groupBy` принимает `region`, `offset` или `none`. `detect` добавляет вариант часового пояса устройства, если он входит в доступный список.
- `suggestedZones` поднимает выбранные IANA ID вверх списка. При включённой группировке они отображаются в отдельной секции.
- `:searchable="false"` скрывает поле поиска. Выбор мышью, касанием и с клавиатуры остаётся доступен.
- `prefix` задаёт содержимое слева в поле. Доступны `icon` (по умолчанию), `offset` и `none`.
- `showOffset` показывает смещение UTC, `showTime` добавляет местное время в списке. Время обновляется раз в минуту, пока список открыт. Передайте `date`, чтобы рассчитать значения для заданного момента с учётом сезонного перевода часов.
- Поддерживаются `locale`, `appearance`, `size`, `placeholder`, `disabled`, `required`, `error` и `clearable`.
- Подключите `styles/select.css` и `styles/location-select.css`.
