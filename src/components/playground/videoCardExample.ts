import type { VideoCardPublication } from '../ui'
import type { PlaygroundValues } from './types'

export const videoCardPresets = {
  publication: {
    title: 'Нейросети в образовании',
    description: 'Сал Хан показывает, как ИИ помогает ученикам и учителям.',
    src: 'https://youtu.be/hJP5GqnTrNo',
    // Bruna Corrêa, Pexels.
    thumbnail: 'https://images.pexels.com/photos/29099985/pexels-photo-29099985.jpeg?auto=compress&cs=tinysrgb&w=960',
    duration: 936,
  },
  poster: {
    // Spring “Alpha” poster, Blender Foundation, CC BY 4.0.
    thumbnail: 'https://upload.wikimedia.org/wikipedia/commons/2/25/Spring2019AlphaPosterBlender.jpg',
  },
}

export const videoCardPresetKeys = [...new Set(Object.values(videoCardPresets).flatMap(preset => Object.keys(preset)))]

export function publicationDetails(values: PlaygroundValues): VideoCardPublication {
  return { views: String(values.views ?? '') }
}

export function videoCardLabels(t: (message: string) => string) {
  return {
    play: t('Воспроизвести видео'),
    loading: t('Загрузка видео…'),
    unavailable: t('Видео недоступно'),
    close: t('Закрыть видео'),
    watch: t('Смотреть'),
  }
}
