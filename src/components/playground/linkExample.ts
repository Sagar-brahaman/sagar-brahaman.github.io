import { linkPreviewLabels } from '../ui/link.types'

export function localizedLinkPreviewLabels(t: (message: string) => string) {
  return Object.fromEntries(Object.entries(linkPreviewLabels).map(([key, message]) => [key, t(message)]))
}
