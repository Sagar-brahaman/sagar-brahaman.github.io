import type { ProfileCardStat } from '../ui/profile-card.types'

export const profileCardDescription = 'Продуктовый дизайнер (UX/UI). Проектирую интерфейсы и визуализацию данных.'

export function profileCardPhoto(source: string) {
  return source.trim() || `${import.meta.env.BASE_URL}profile-card/tausif-light.svg`
}

export function profileCardStats(text: (key: string) => string, t: (message: string) => string): ProfileCardStat[] {
  const stats: ProfileCardStat[] = [
    { label: t('Рейтинг'), value: text('rating'), kind: 'rating' },
    { label: t('Доход'), value: text('earnings') },
    { label: t('Ставка'), value: text('rate') },
  ]
  return stats.filter(stat => String(stat.value).trim())
}
