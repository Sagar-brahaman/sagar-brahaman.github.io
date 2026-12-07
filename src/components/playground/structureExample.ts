import type { TimelineEvent, TimelineLabels } from '../ui/timeline.types'
import type { TreeNode, TreeViewLabels } from '../ui/tree-view.types'

export function timelineExample(t: (text: string) => string): TimelineEvent[] {
  return [
    { id: 'brief', title: t('Бриф согласован'), date: '2026-11-16T09:30:00Z', actor: 'Анна Белова',
      status: 'complete', description: t('Зафиксировали цели и состав релиза.') },
    { id: 'design', title: t('Проверка макетов'), date: '2026-11-17T13:45:00Z', actor: 'Илья Орлов',
      status: 'current', description: t('На проверку отправлены три экрана.'), details: t('Команда проверяет адаптивность.') },
    { id: 'release', title: t('Публикация релиза'), date: '2026-11-17T16:00:00Z', actor: 'Мария Волкова',
      status: 'upcoming', description: t('После согласования макетов.') },
  ]
}
export function treeExample(t: (text: string) => string): TreeNode[] {
  return [
    { id: 'docs', label: t('Документация'), children: [
      { id: 'intro', label: t('Введение') },
      { id: 'integration', label: t('Интеграция') },
    ] },
    { id: 'design-system', label: t('Дизайн-система'), children: [
      { id: 'tokens', label: t('Токены'), description: t('Цвет, типографика и отступы') },
      { id: 'components', label: t('Компоненты') },
    ] },
    { id: 'release-notes', label: t('История изменений') },
    { id: 'archive', label: t('Архив'), disabled: true },
  ]
}
export function timelineExampleLabels(t: (text: string) => string): TimelineLabels {
  return { empty: t('Событий пока нет'), loading: t('Загрузка событий'), loadMore: t('Показать ещё'),
    complete: t('Завершено'), current: t('Текущий этап'), upcoming: t('Предстоит'), error: t('Ошибка') }
}
export function treeExampleLabels(t: (text: string) => string): TreeViewLabels {
  return { search: t('Поиск по дереву'), empty: t('В дереве пока ничего нет'), noResults: t('Ничего не найдено'),
    loading: t('Загрузка элементов'), loadError: t('Не удалось загрузить элементы'), retry: t('Повторить попытку') }
}
