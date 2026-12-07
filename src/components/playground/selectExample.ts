export function selectExample(t: (message: string) => string) {
  const options = [
    { label: t('Дизайн'), value: 'design' },
    { label: t('Разработка'), value: 'development' },
    { label: t('Документация'), value: 'docs' },
    { label: t('Тестирование'), value: 'testing' },
    { label: t('Архив'), value: 'archive', disabled: true },
  ]
  const groups = [
    { label: t('Продукт'), options: options.slice(0, 2) },
    { label: t('Поддержка'), options: options.slice(2) },
  ]
  const cascade = [
    { label: t('Интерфейс'), value: 'interface', children: [{ label: t('Кнопки'), value: 'buttons' }, { label: t('Поля ввода'), value: 'inputs' }] },
    { label: t('Навигация'), value: 'navigation', children: [{ label: t('Вкладки'), value: 'tabs' }, { label: t('Меню'), value: 'menu' }] },
  ]
  return { options, groups, cascade }
}
