import type { TooltipPlacement } from './types'

const opposite: Record<TooltipPlacement, TooltipPlacement> = { top: 'bottom', right: 'left', bottom: 'top', left: 'right' }

export function tooltipPosition(anchor: DOMRectReadOnly, popup: DOMRectReadOnly, viewport: DOMRectReadOnly, preferred: TooltipPlacement) {
  const available = {
    top: anchor.top - viewport.top,
    right: viewport.right - anchor.right,
    bottom: viewport.bottom - anchor.bottom,
    left: anchor.left - viewport.left,
  }
  const extent = preferred === 'left' || preferred === 'right' ? popup.width : popup.height
  const fallback = opposite[preferred]
  const placement = available[preferred] < extent && available[fallback] > available[preferred] ? fallback : preferred
  const centerX = anchor.left + (anchor.width - popup.width) / 2
  const centerY = anchor.top + (anchor.height - popup.height) / 2
  const x = placement === 'left' ? anchor.left - popup.width : placement === 'right' ? anchor.right : centerX
  const y = placement === 'top' ? anchor.top - popup.height : placement === 'bottom' ? anchor.bottom : centerY
  return {
    placement,
    left: Math.max(viewport.left, Math.min(x, viewport.right - popup.width)),
    top: Math.max(viewport.top, Math.min(y, viewport.bottom - popup.height)),
  }
}
