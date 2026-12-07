import type { DrawerSide, NativeModalOptions } from '@palmui/modal'
import type { PlaygroundValues } from './types'

export function nativeOverlayOptions(id: string, values: PlaygroundValues): NativeModalOptions {
  const text = (key: string) => String(values[key] ?? '')
  const flag = (key: string) => values[key] === true
  const side = text('side')
  const drawerSide: DrawerSide = side === 'left' || side === 'top' || side === 'bottom' ? side : 'right'
  return {
    title: text('title'), description: text('description'),
    compact: flag('compact'), persistent: flag('persistent'),
    closeOnEsc: flag('closeOnEsc'), closeOnBackdrop: flag('closeOnBackdrop'),
    lockScroll: flag('lockScroll'), focusTrap: flag('focusTrap'), returnFocus: flag('returnFocus'),
    ...(id === 'drawer' ? { side: drawerSide, size: text('size') || undefined } : { width: text('width') || undefined }),
  }
}
