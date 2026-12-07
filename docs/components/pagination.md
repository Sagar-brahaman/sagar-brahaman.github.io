# Pagination

Пагинация наследует тему и радиусы контейнера. В варианте `numbered` видны первая, последняя и соседние страницы. Пропущенные диапазоны обозначены многоточиями. В варианте `compact` и в узком контейнере остаются стрелки и счётчик.

```vue
<script setup lang="ts">
import { shallowRef } from 'vue'
import { Pagination } from '@palmui/vue'

const page = shallowRef(3)
</script>

<template>
  <Pagination v-model="page" :total="12" :show-previous="false" />
</template>
```

- `total` — общее количество страниц. Нумерация начинается с единицы. При `:total="0"` показывается счётчик 0 из 0 и обе стрелки недоступны.
- `v-model` связывает выбранную страницу с состоянием приложения. Для внутреннего состояния передайте `default-page`. Обновление диапазона ограничивает видимую страницу.
- `show-previous` и `show-next` управляют видимостью каждой стрелки. Когда обе скрыты, для навигации отображаются кнопки с номерами. В узком контейнере они переносятся на следующую строку.
- `href-for-page` создаёт ссылки по номеру страницы. Передавайте в `model-value` страницу из URL.
- В режиме кнопок стрелки клавиатуры, `Home` и `End` работают внутри пагинации. Текущая страница помечена `aria-current="page"`.
- `disabled` блокирует переходы. `:animated="false"` выключает анимацию. Компонент также учитывает системную настройку `prefers-reduced-motion`.
- `labels` задаёт подписи навигации, стрелок и счётчика. Функции `pageLabel` и `status` меняют доступные подписи.

Скользящий индикатор и прокрутка цифр адаптированы из [AIMRAN](https://library.aimran.es/blocks/brutalist-rolling-pagination). Раскладка опирается на [shadcn/ui Pagination](https://ui.shadcn.com/docs/components/base/pagination).
