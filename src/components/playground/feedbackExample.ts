import { IconBell, IconFolderPlus, IconUser, IconUsers } from '@tabler/icons-vue'
import type { ConsentCategory, SetupChecklistItem, TourStep } from '../ui'

export const tourExample = (t: (text: string) => string): TourStep[] => [
  { id: 'intro', title: t('Добро пожаловать'), description: t('Познакомьтесь с рабочим пространством за три шага.') },
  { id: 'search', title: t('Поиск по проектам'), description: t('Откройте поиск, чтобы найти проект по названию.'), target: '#tour-example-search' },
  { id: 'create', title: t('Создайте проект'), description: t('Добавьте новый проект из панели действий.'), target: '#tour-example-create' },
]

export const consentExample = (t: (text: string) => string): ConsentCategory[] => [
  { id: 'necessary', label: t('Обязательные'), description: t('Обеспечивают работу сайта.'), required: true },
  { id: 'preferences', label: t('Предпочтения'), description: t('Сохраняют язык и оформление.') },
  { id: 'analytics', label: t('Аналитика'), description: t('Помогает понять, как используется сайт.') },
]

export const checklistIcons = { profile: IconUser, team: IconUsers, project: IconFolderPlus, notifications: IconBell }
export const checklistExample = (t: (text: string) => string): (Omit<SetupChecklistItem, 'id' | 'icon'> & { id: keyof typeof checklistIcons })[] => [
  { id: 'profile', title: t('Заполните профиль'), description: t('Добавьте имя и фотографию.') },
  { id: 'team', title: t('Пригласите команду'), description: t('Поделитесь доступом к проекту.'), action: { label: t('Пригласить') }, secondaryAction: { label: t('Уже сделано') } },
  { id: 'project', title: t('Создайте проект'), description: t('Добавьте первое рабочее пространство.'), action: { label: t('Создать проект') } },
  { id: 'notifications', title: t('Настройте уведомления'), description: t('Выберите, о каких событиях хотите узнавать.'), optional: true },
]

export const tourLabels = (t: (text: string) => string) => ({
  back: t('Назад'), next: t('Далее'), finish: t('Готово'), skip: t('Пропустить'), close: t('Закрыть'), progress: t('Прогресс тура'),
})
export const consentLabels = (t: (text: string) => string) => ({
  title: t('Использование cookie'), description: t('Выберите, какие дополнительные cookie можно использовать.'),
  settings: t('Настроить'), accept: t('Принять все'), save: t('Сохранить выбор'),
  policy: t('Политика cookie'), close: t('Закрыть'),
})
export const checklistLabels = (t: (text: string) => string) => ({
  close: t('Закрыть'), progress: t('Прогресс настройки'), optional: t('Необязательно'), expand: t('Развернуть'), collapse: t('Свернуть'),
})
