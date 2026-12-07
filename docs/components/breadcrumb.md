# Breadcrumb

Составные крошки по [референсу](https://ui.shadcn.com/docs/components/base/breadcrumb), на Vue 3 / TypeScript. Компоненты экспортируются из `@palmui/vue-primitives`; направление LTR, API переключения RTL нет.

```vue
<script setup lang="ts">
import {
  Breadcrumb, BreadcrumbList, BreadcrumbItem,
  BreadcrumbLink, BreadcrumbPage, BreadcrumbSeparator,
} from '@palmui/vue-primitives'
</script>

<template>
  <Breadcrumb label="Путь страницы">
    <BreadcrumbList>
      <BreadcrumbItem><BreadcrumbLink href="/">Главная</BreadcrumbLink></BreadcrumbItem>
      <BreadcrumbSeparator />
      <BreadcrumbItem><BreadcrumbLink href="/components">Компоненты</BreadcrumbLink></BreadcrumbItem>
      <BreadcrumbSeparator />
      <BreadcrumbItem><BreadcrumbPage>Breadcrumb</BreadcrumbPage></BreadcrumbItem>
    </BreadcrumbList>
  </Breadcrumb>
</template>
```

`Breadcrumb` создаёт `nav`, `label` задаёт доступное имя. `BreadcrumbList` — `ol`; `BreadcrumbItem` — `li`. `BreadcrumbPage` — нефокусируемый текст с `aria-current="page"`.

`BreadcrumbLink` по умолчанию рендерит `a`, принимает `href` и передаёт нативные атрибуты/события. Для маршрутизатора: `<BreadcrumbLink :as="RouterLink" to="/docs">Документация</BreadcrumbLink>`. RouterLink должен применять переданный класс к своему DOM-элементу.

`BreadcrumbSeparator` скрыт от скринридера. По умолчанию это Tabler ChevronRight; слот заменяет его, например `<BreadcrumbSeparator>/</BreadcrumbSeparator>`.

`BreadcrumbEllipsis` — декоративное многоточие для свёрнутой части пути. Оно не создаёт кнопку или меню. Для раскрываемого пути оберните его в кнопку/summary с доступным именем и управлением меню. Демо `#breadcrumb` показывает обычный, свёрнутый путь и native-details меню с Escape, возвратом фокуса и закрытием снаружи. Класс `palm-ui-breadcrumb-disclosure` стилизует такой рецепт.

Цвета, интервалы и шрифт задаются алиасами `--palm-breadcrumb-*` в каноническом `@palmui/styles/breadcrumb.css`; сначала подключите `@palmui/tokens/palm.css`. Пункты переносятся на новую строку, длинные слова не расширяют страницу. Поддерживаются forced colors, reduced motion и нативные клавиатурные переходы по ссылкам.
