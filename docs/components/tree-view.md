# TreeView

`TreeView` отображает иерархию. Узлы задаются массивом `TreeNode[]` и имеют уникальный `id`, подпись `label` и опциональные `children`, `description`, `icon` и `disabled`.

```vue
<script setup lang="ts">
import { shallowRef } from 'vue'
import { TreeView, type TreeNode } from '@/components/ui'

const items: TreeNode[] = [
  { id: 'docs', label: 'Документация', children: [
    { id: 'start', label: 'Начало работы' },
    { id: 'api', label: 'API' },
  ] },
]
const checked = shallowRef<readonly string[]>(['api'])
</script>

<template>
  <TreeView v-model:checked-keys="checked" :items="items" label="Файлы проекта"
    selection-mode="check" :default-expanded-keys="['docs']" searchable />
</template>
```

- `selectionMode` поддерживает `none`, `single`, `multiple` и `check`. Модели `expandedKeys`, `selectedKeys` и `checkedKeys` управляются отдельно. В режиме флажков хранятся ключи конечных узлов, а состояние родителя вычисляется по доступным потомкам.
- Поиск показывает совпадения с их родительскими ветками. После очистки восстанавливается прежнее раскрытие. Стрелки перемещают фокус и раскрывают ветки. Пробел меняет выбор, Enter активирует узел, Home и End переводят фокус к краям списка.
- `loadChildren` загружает дочерние узлы при открытии ветки с `hasChildren: true`. После сбоя можно повторить загрузку. Поиск работает по уже загруженным данным.
- Слоты `icon`, `label`, `row-actions` и `empty` меняют разметку. `activate` получает активированный узел, `load-error` получает узел и ошибку.
- Для больших раскрытых деревьев передайте `:virtual="{ height: 320 }"`. `height` ограничивает высоту прокручиваемой области в пикселях. TreeView измеряет высоту строк и монтирует строки вокруг окна прокрутки. При навигации с клавиатуры компонент прокручивает область до найденного узла. Ключи выбора, поиска и раскрытия относятся ко всему дереву.

Подключите `dist/palm.css`, `styles/components.css`, `styles/forms.css`, `styles/search-input.css` и `styles/tree-view.css` из токенов. Пример доступен в песочнице `#tree-view`.
