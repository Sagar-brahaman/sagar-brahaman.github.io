export const linkPreviewLabels = {
  preview: 'Предпросмотр ссылки',
  copy: 'Копировать ссылку',
  copied: 'Ссылка скопирована',
  copyError: 'Не удалось скопировать ссылку',
}

export type LinkPreviewLabels = typeof linkPreviewLabels

export interface LinkProps {
  href: string
  target?: string
  rel?: string
  variant?: 'accent' | 'neutral'
  underline?: 'always' | 'hover'
  underlineStyle?: 'solid' | 'dashed'
  external?: boolean
  preview?: boolean
  previewLabels?: Partial<LinkPreviewLabels>
}
