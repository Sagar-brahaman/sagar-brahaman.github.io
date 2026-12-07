import { CAROUSEL_TRANSITIONS, type CarouselArrowPosition, type CarouselIndicator, type CarouselItem, type CarouselProps } from '../ui/carousel'
import type { PlaygroundValues } from './types'

export const carouselLabel = 'Подборка интерьеров'
export function carouselLabels(t: (message: string) => string): NonNullable<CarouselProps['labels']> {
  return {
    play: t('Запустить автопрокрутку'),
    pause: t('Приостановить автопрокрутку'),
    progress: t('Время показа слайда'),
    counter: t('Слайд'),
    controls: t('Управление каруселью'),
  }
}
export const carouselDocs = 'Выберите обычные слайды или раскрывающиеся карточки. В режиме expand активная карточка увеличивается вместе с подписью. Fade доступен с одним видимым слайдом. autoplayMode задаёт смену слайдов по интервалу или непрерывную прокрутку со скоростью scrollSpeed в пикселях в секунду.'
export const carouselIndicators = [
  { value: 'dots', label: 'Точки' },
  { value: 'bars', label: 'Полоски' },
  { value: 'progress', label: 'Сплошная полоса' },
  { value: 'counter', label: 'Счётчик' },
  { value: 'thumbnails', label: 'Миниатюры' },
  { value: 'none', label: 'Без индикатора' },
] as const satisfies readonly { value: CarouselIndicator; label: string }[]

export const carouselArrowPositions = [
  { value: 'inside', label: 'По бокам' },
  { value: 'outside', label: 'Снаружи по бокам' },
  { value: 'top-left', label: 'Сверху слева' },
  { value: 'top-right', label: 'Сверху справа' },
  { value: 'bottom-left', label: 'Снизу слева' },
  { value: 'bottom-right', label: 'Снизу справа' },
] as const satisfies readonly { value: CarouselArrowPosition; label: string }[]

const photo = (id: string) => `${import.meta.env.BASE_URL}art/interiors/${id}.svg`
const interiors = [
  { id: 'living', src: photo('1600210492486-724fe5c67fb0'), alt: 'Гостиная с диваном и креслами', title: 'Светлая гостиная', description: 'Дерево, светлые ткани и место для отдыха.', tag: 'Гостиная' },
  { id: 'kitchen', src: photo('1760545813135-fbda9423e448'), alt: 'Светлая кухня с большим островом', title: 'Кухня с островом', description: 'Остров объединяет рабочую зону и столовую.', tag: 'Кухня' },
  { id: 'bedroom', src: photo('1615874959474-d609969a20ed'), alt: 'Спальня в тёплых нейтральных тонах', title: 'Спокойная спальня', description: 'Приглушённые оттенки и мягкий свет.', tag: 'Спальня' },
  { id: 'bath', src: photo('1771372012124-f7696f374a5a'), alt: 'Интерьер ванной со светлой отделкой', title: 'Светлая ванная', description: 'Тёплая отделка и простые формы.', tag: 'Ванная' },
] satisfies CarouselItem[]

export function localizedCarouselItems(t: (message: string) => string): CarouselItem[] {
  return interiors.map(item => ({ ...item, alt: t(item.alt), title: t(item.title), description: t(item.description), tag: t(item.tag) }))
}

export function carouselCanFade(values: PlaygroundValues): boolean {
  const count = typeof values.slidesPerView === 'number' ? values.slidesPerView : 1
  return values.layout !== 'expand' && count <= 1 && values.peek !== true
}

export function carouselSettings(values: PlaygroundValues): Omit<CarouselProps, 'items' | 'label' | 'labels'> {
  const number = (key: string) => typeof values[key] === 'number' ? values[key] : undefined
  const orientation = values.orientation === 'vertical' ? 'vertical' : 'horizontal'
  const layout = values.layout === 'expand' ? 'expand' : 'standard'
  const indicator = carouselIndicators.find(option => option.value === values.indicator)?.value ?? 'dots'
  const autoplay = values.autoplay !== false
  const autoplayMode = values.autoplayMode === 'continuous' ? 'continuous' : 'interval'
  const transition = CAROUSEL_TRANSITIONS.find(option => option === values.transition) ?? 'slide'
  return {
    orientation,
    layout,
    expandVisible: layout === 'expand' ? number('expandVisible') : undefined,
    expandRatio: layout === 'expand' ? number('expandRatio') : undefined,
    expandPeek: layout === 'expand' ? number('expandPeek') : undefined,
    viewportHeight: orientation === 'vertical' ? number('viewportHeight') : undefined,
    slidesPerView: layout === 'standard' ? number('slidesPerView') : undefined,
    slidesPerScroll: values.slidesPerScroll === 'auto' ? 'auto' : Number(values.slidesPerScroll) || 1,
    gap: number('gap'),
    peek: layout === 'standard' ? values.peek === true && Number.isInteger(values.slidesPerView ?? 1) : undefined,
    arrows: values.arrows === 'never' || values.arrows === 'auto' ? values.arrows : 'always',
    arrowPosition: values.arrows === 'never' ? undefined
      : carouselArrowPositions.find(option => option.value === values.arrowPosition)?.value ?? 'inside',
    indicator,
    thumbnailPosition: indicator === 'thumbnails' && (values.thumbnailPosition === 'left' || values.thumbnailPosition === 'right')
      ? values.thumbnailPosition : undefined,
    counter: indicator !== 'counter' ? values.counter === true : undefined,
    progress: autoplay && autoplayMode === 'interval' && (values.progress === 'bar' || values.progress === 'circle') ? values.progress : undefined,
    transition: transition === 'fade' && !carouselCanFade(values) ? 'slide' : transition,
    transitionDuration: number('transitionDuration'),
    parallax: values.parallax === true,
    mouseDrag: values.mouseDrag !== false,
    loop: values.loop === true,
    autoplay,
    autoplayMode: autoplay ? autoplayMode : undefined,
    interval: autoplay && autoplayMode === 'interval' ? number('interval') : undefined,
    scrollSpeed: autoplay && autoplayMode === 'continuous' ? number('scrollSpeed') : undefined,
    scrollDirection: autoplay && autoplayMode === 'continuous' ? values.scrollDirection === 'backward' ? 'backward' : 'forward' : undefined,
    pauseOnHover: autoplay ? values.pauseOnHover !== false : undefined,
    pauseOnFocus: autoplay ? values.pauseOnFocus !== false : undefined,
    pauseOnInteraction: autoplay ? values.pauseOnInteraction === true : undefined,
  }
}
