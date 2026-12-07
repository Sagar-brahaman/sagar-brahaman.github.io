import type { Tone } from './types'

export const avatarSizes = ['sm', 'md', 'lg', 'xl'] as const
export const avatarShapes = ['circle', 'rounded'] as const
export const avatarGroupLayouts = ['stack', 'row'] as const

export type AvatarSize = typeof avatarSizes[number]
export type AvatarShape = typeof avatarShapes[number]
export type AvatarGroupLayout = typeof avatarGroupLayouts[number]

export interface AvatarProps {
  name?: string
  src?: string | null
  fallback?: string
  size?: AvatarSize
  shape?: AvatarShape
  tone?: Tone
}

export interface AvatarGroupItem extends Pick<AvatarProps, 'src' | 'fallback' | 'tone'> {
  id: string | number
  name: string
}

export interface AvatarGroupProps {
  items: readonly AvatarGroupItem[]
  label?: string
  size?: AvatarSize
  shape?: AvatarShape
  layout?: AvatarGroupLayout
  max?: number
  moreLabel?: (count: number) => string
}
