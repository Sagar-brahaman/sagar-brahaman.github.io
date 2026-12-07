import type { AccordionItem } from '../ui'

export type AccordionExample = 'sections' | 'faq'

export const accordionExamples: Record<AccordionExample, {
  title?: string
  open: readonly string[]
  items: readonly AccordionItem[]
}> = {
  sections: {
    open: ['general'],
    items: [
      { value: 'general', label: 'Общие', content: 'Название, язык и часовой пояс рабочего пространства.' },
      { value: 'notifications', label: 'Уведомления', content: 'Каналы и частота уведомлений.', disabled: true },
      { value: 'access', label: 'Доступ', content: 'Роли участников и приглашения в рабочее пространство.' },
    ],
  },
  faq: {
    title: 'Частые вопросы',
    open: [],
    items: [
      { value: 'install', label: 'Как установить Palm UI?', content: 'Установите пакет командой npm install @shelamkoff/palmui.' },
      { value: 'theme', label: 'Можно ли сменить тему?', content: 'Откройте меню «Тема» в верхней панели и выберите палитру.' },
      { value: 'typescript', label: 'Работают ли компоненты с TypeScript?', content: 'Да. Компоненты типизированы, а примеры в песочнице используют Vue 3 и TypeScript.' },
    ],
  },
}

export function localizedAccordionExample(name: AccordionExample, t: (message: string) => string) {
  const { title, items, open } = accordionExamples[name]
  return {
    title: title && t(title),
    open,
    items: items.map(item => ({ ...item, label: t(item.label), content: item.content && t(item.content) })),
  }
}
