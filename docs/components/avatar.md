# Avatar и AvatarGroup

Подключите `@palmui/tokens/palm.css`, `@palmui/styles/index.css` (или `tones.css` и `avatar.css`) и независимый пакет `@palmui/vue-primitives`.

```vue
<script setup lang="ts">
import { Avatar, AvatarGroup, type AvatarGroupItem } from '@palmui/vue-primitives'

const members: AvatarGroupItem[] = [
  { id: 1, name: 'Александр Морозов', src: '/avatars/alexander.svg' },
  { id: 2, name: 'Анна Волкова', tone: 'blue' },
  { id: 3, name: 'Иван Соколов', tone: 'green' },
]
</script>

<template>
  <Avatar name="Александр Морозов" src="/avatars/alexander.svg" />
  <AvatarGroup :items="members" :max="2" label="Команда проекта" />
</template>
```

`Avatar` показывает инициалы имени или `fallback` до загрузки фотографии и при ошибке. При пустом имени и `fallback` отображается иконка пользователя. `name` служит доступным названием, а `aria-hidden="true"` подходит для аватара рядом с тем же видимым именем. Поддерживаются размеры `sm`, `md`, `lg`, `xl`, формы `circle`, `rounded` и цветовые роли `tone`.

`AvatarGroup` принимает список участников с уникальными `id` и именами. `layout="stack"` накладывает аватары, а `layout="row"` показывает их с отступами. `max` ограничивает число показанных участников. Значение `0` оставляет только счётчик, а по умолчанию видны все участники. Счётчик `+N` содержит имена скрытых участников в доступном названии. Для локализации начала этого названия передайте функцию `moreLabel`.

При наведении аватар в стопке поднимается над соседними и слегка увеличивается. В режиме уменьшенной анимации меняется только порядок слоёв. `--palm-avatar-group-ring` задаёт цвет разделителей, а `--palm-avatar-group-overlap` ограничивает максимальное наложение.
