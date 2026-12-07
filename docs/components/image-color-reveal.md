# ImageColorReveal

Наведение и клавиатурный фокус проявляют цвет от центра изображения и открывают подпись. Клик, касание, Enter и пробел закрепляют раскрытие. Повторное нажатие снимает закрепление.

```vue
<script setup lang="ts">
import { ImageColorReveal } from '@/components/ui'
</script>

<template>
  <ImageColorReveal src="/posters/dune.jpg" title="Dune" subtitle="2021" />
</template>
```

- Каждый экземпляр хранит состояние раскрытия сам. Для ряда изображений разместите несколько экземпляров в своей сетке.
- `src` задаёт изображение. `title` и `subtitle` добавляют подпись. `label` задаёт доступное имя, например для изображения без подписи.
- `aspectRatio` принимает пропорции CSS, по умолчанию `2 / 3`. `position` задаёт кадрирование через `object-position`.
- `animate` управляет переходами. Компонент также учитывает `prefers-reduced-motion`.

Подключите сгенерированные токены и `styles/image-color-reveal.css`.
