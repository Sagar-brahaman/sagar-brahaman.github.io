# DropdownMenu

`DropdownMenu` показывает действия, сгруппированные через `groups`. У пункта есть `id` и `label`, а также опциональные `icon`, `shortcut`, `disabled` и `danger`. Разделители добавляются между непустыми группами. `shortcut` отображает подпись сочетания клавиш. Обработчик действия получает объект пункта в событии `select`.

```vue
<DropdownMenu :groups="groups" label="Действия" @select="runAction" />
```

Для своей кнопки импортируйте `vDropdownMenu` в `<script setup>` и передайте директиве ссылку на меню.

```vue
<script setup lang="ts">
import { useTemplateRef } from 'vue'
import { IconPencil } from '@tabler/icons-vue'
import { DropdownMenu, vDropdownMenu, type DropdownMenuControls, type DropdownMenuGroup } from '@palmui/vue-popover'

const menu = useTemplateRef<DropdownMenuControls>('menu')
const groups: DropdownMenuGroup[] = [
  { id: 'document', label: 'Документ', items: [{ id: 'rename', label: 'Переименовать', icon: IconPencil }] },
]
</script>

<template>
  <button v-dropdown-menu="menu" type="button">Действия</button>
  <DropdownMenu ref="menu" :groups="groups" :trigger="false" />
</template>
```

`align` задаёт выравнивание относительно кнопки (`start`, `center`, `end`). Слоты `#trigger` и `#icon="{ item }"` меняют содержимое встроенной кнопки и иконки. Для внешней кнопки её состояние `disabled` задаётся на самой кнопке. При императивном управлении доступны `menu.open(button)` и `menu.close()`.

`v-dropdown-menu.context-only` включает ПКМ, клавишу контекстного меню и Shift+F10. Левая кнопка мыши, касание и стрелки сохраняют обычное поведение. `groupsFor(trigger)` позволяет вычислить пункты для открывшего меню элемента. Событие `select` передаёт элемент вторым аргументом.

Клавиши ↑ и ↓ открывают меню и перемещают фокус, Home и End переходят к первому и последнему доступным пунктам. Escape закрывает меню и возвращает фокус кнопке. Tab закрывает меню и продолжает навигацию по странице.

Меню раскрывается со стороны кнопки или точки вызова и быстрее закрывается. Во время закрытия фокус сразу возвращается к доступным элементам страницы. Настройка `prefers-reduced-motion` отключает переход.

Подключите `dist/palm.css`, `styles/components.css` и `styles/dropdown-menu.css` из репозитория токенов. В демо оба способа открытия доступны в разделе `#dropdown-menu`.
