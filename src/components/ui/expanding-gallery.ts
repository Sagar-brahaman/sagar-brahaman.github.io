export type ExpandingGalleryOrientation = 'horizontal' | 'vertical'

export interface ExpandingGalleryItem {
  id: string
  title: string
  description?: string
  image?: string
  imagePosition?: string
}

export interface ExpandingGalleryProps {
  items: readonly ExpandingGalleryItem[]
  modelValue?: string
  defaultValue?: string
  orientation?: ExpandingGalleryOrientation
  label?: string
  animate?: boolean
}
