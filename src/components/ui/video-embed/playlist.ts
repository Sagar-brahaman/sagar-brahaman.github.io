import type { VideoEmbedProps } from './types'

export type VideoPlaylistLayout = 'side' | 'bottom'

export interface VideoPlaylistItem extends Pick<VideoEmbedProps, 'src' | 'provider' | 'poster' | 'duration'> {
  id: string
  title: string
  thumbnail?: string
}

export interface VideoPlaylistProps extends Pick<VideoEmbedProps, 'mode' | 'ratio'> {
  items: readonly VideoPlaylistItem[]
  title?: string
  layout?: VideoPlaylistLayout
  modelValue?: string
  defaultValue?: string
  formatCount?: (count: number) => string
  labels?: VideoEmbedProps['labels'] & { empty?: string }
}
