import type { AvatarGroupItem } from '../ui/avatar.types'

export const avatarPhoto = `${import.meta.env.BASE_URL}avatars/alexander.svg`

export const avatarGroupExample = (t: (text: string) => string): AvatarGroupItem[] => [
  { id: 'alex', name: t('Александр Морозов'), src: avatarPhoto },
  { id: 'anna', name: t('Анна Волкова'), tone: 'accent' },
  { id: 'ivan', name: t('Иван Соколов'), tone: 'blue' },
  { id: 'maria', name: t('Мария Лебедева'), tone: 'green' },
  { id: 'oleg', name: t('Олег Орлов'), tone: 'yellow' },
  { id: 'lena', name: t('Елена Павлова'), tone: 'red' },
]
