import type { PollLabels, PollOption } from '../ui/poll.types'

export const pollQuestion = 'Что добавить в следующем релизе?'
export const pollOptions: readonly PollOption[] = [
  { id: 'shortcuts', label: 'Горячие клавиши', votes: 12 },
  { id: 'columns', label: 'Колонки таблицы', votes: 5 },
  { id: 'filters', label: 'Шаблоны фильтров', votes: 2 },
  { id: 'import', label: 'Импорт данных', votes: 1 },
]

export function pollExampleLabels(t: (message: string) => string): PollLabels {
  return {
    results: t('Результаты опроса'), selected: t('Ваш голос'), total: t('Всего голосов'),
    pending: t('Отправляем голос…'), empty: t('Вариантов пока нет'),
  }
}
