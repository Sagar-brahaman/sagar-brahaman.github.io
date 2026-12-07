import type { ExpandingGalleryItem, ExpandingGalleryProps } from '../ui'
import type { PlaygroundValues } from './types'

export const expandingGalleryLabel = 'Парусники'
export const expandingGalleryDocs = 'items задаёт карточки. Для внешнего управления передайте v-model с ID раскрытой карточки. Для самостоятельной галереи можно задать defaultValue, иначе раскроется первая карточка. orientation переключает направление, animate управляет переходами. На узкой ширине горизонтальная галерея становится вертикальной.'

const sailboat = (photo: string) => `${import.meta.env.BASE_URL}art/sailing/${photo}.svg`

export const expandingGalleryItems = [
  { id: 'open-water', title: 'Открытое море', description: 'Классический парусник в открытом море', image: sailboat('1669025967446-66c727efcfaa'), imagePosition: 'center 76%' },
  { id: 'regatta', title: 'Регата', description: 'Флотилия под парусами у побережья Санта-Барбары', image: sailboat('1505781769017-55fdc40def2b'), imagePosition: 'center 60%' },
  { id: 'under-sail', title: 'Под парусом', description: 'Белые паруса над деревянной палубой', image: sailboat('1696028354827-0d36454dcaa8'), imagePosition: 'center 70%' },
  { id: 'quiet-bay', title: 'Тихая бухта', description: 'Парусник на спокойной воде у берега', image: sailboat('1605177936864-dd2b0a97a523'), imagePosition: 'center 76%' },
  { id: 'sunset', title: 'На закате', description: 'Силуэт парусника на фоне закатного неба', image: sailboat('1596963663911-61698dc6d822'), imagePosition: '88% center' },
] as const satisfies readonly ExpandingGalleryItem[]

export function expandingGalleryExample(values: PlaygroundValues, t: (message: string) => string): ExpandingGalleryProps {
  const label = typeof values.label === 'string' ? values.label.trim() : ''
  return {
    items: expandingGalleryItems.map(item => ({ ...item, title: t(item.title), description: t(item.description) })),
    label: label && label !== expandingGalleryLabel ? label : t(expandingGalleryLabel),
    modelValue: expandingGalleryItems.find(item => item.id === values.value)?.id ?? expandingGalleryItems[0].id,
    orientation: values.orientation === 'vertical' ? 'vertical' : 'horizontal',
    animate: values.animate !== false,
  }
}
