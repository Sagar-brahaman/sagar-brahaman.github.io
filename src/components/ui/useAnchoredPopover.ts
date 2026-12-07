import { nextTick, onScopeDispose, shallowRef, toValue, watch, type CSSProperties, type MaybeRefOrGetter } from 'vue'
import { listenToViewport, observeAnchorVisibility, viewportBounds } from './floatingViewport'

export type AnchoredPlacement = 'top' | 'bottom' | 'left' | 'right'
export function useAnchoredPopover(
  panel: MaybeRefOrGetter<HTMLElement | null>,
  content: MaybeRefOrGetter<HTMLElement | null>,
  anchor: MaybeRefOrGetter<HTMLElement | null>,
  visible: MaybeRefOrGetter<boolean>,
  align: MaybeRefOrGetter<'start' | 'center' | 'end'>,
  dismiss: () => void,
  positioned: () => void,
  revision: MaybeRefOrGetter<unknown> = undefined,
  options: {
    tokenPrefix?: string
    fitAvailableHeight?: boolean
    placement?: MaybeRefOrGetter<AnchoredPlacement>
    point?: MaybeRefOrGetter<{ x: number; y: number } | null>
    scrollBehavior?: 'dismiss' | 'reposition'
    logicalAlignment?: boolean
  } = {},
) {
  const { tokenPrefix = 'nav-menu', fitAvailableHeight = false, scrollBehavior = 'dismiss', logicalAlignment = false } = options
  const reposition = scrollBehavior === 'reposition'
  const style = shallowRef<CSSProperties>({ visibility: 'hidden' })
  const resolvedPlacement = shallowRef<AnchoredPlacement>('bottom')
  let disposed = false
  const stop = watch(() => [toValue(visible), toValue(panel), toValue(content), toValue(anchor), toValue(align), toValue(revision), toValue(options.point), toValue(options.placement)] as const, async ([open, popup, inner, element, alignment, , point, placement = 'bottom'], previous, onCleanup) => {
    if (!open) { style.value = { ...style.value, visibility: 'hidden' }; return }
    if (!popup || !inner || !element) return
    if (previous?.[5] !== toValue(revision)) inner.scrollTop = 0
    const view = element.ownerDocument.defaultView; if (!view) return
    // Let CSS resolve token lengths (rem, em, calc, custom overrides) to pixels.
    const ruler = element.ownerDocument.createElement('span')
    ruler.setAttribute('aria-hidden', 'true')
    ruler.style.cssText = 'position:absolute;inset:0 auto auto 0;display:block;visibility:hidden;pointer-events:none;contain:strict;box-sizing:border-box;padding:0;border:0;margin:0'
    ruler.style.width = `var(--palm-${tokenPrefix}-viewport-margin)`
    ruler.style.height = `var(--palm-${tokenPrefix}-popup-gap)`
    popup.appendChild(ruler)
    let frame: number | undefined, cancelled = false
    const update = () => {
      frame = undefined
      if (cancelled || !popup.isConnected) return
      if (!element.isConnected) {
        if (reposition) dismiss()
        return
      }
      const rect = element.getBoundingClientRect(), body = inner.getBoundingClientRect()
      const { width, height, left: x, top: y } = viewportBounds(view)
      if (rect.bottom <= y || rect.top >= y + height || (reposition && (rect.right <= x || rect.left >= x + width))) { dismiss(); return }
      const css = view.getComputedStyle(popup), borderInline = parseFloat(css.borderLeftWidth) + parseFloat(css.borderRightWidth), borderBlock = parseFloat(css.borderTopWidth) + parseFloat(css.borderBottomWidth)
      const lengths = ruler.getBoundingClientRect(), margin = lengths.width, gap = lengths.height
      const w = Math.min(Math.ceil(body.width + borderInline), width - margin * 2)
      const start = point?.y ?? rect.top, end = point?.y ?? rect.bottom
      const spacing = point ? 0 : gap
      const leftSpace = rect.left - x - margin - spacing, rightSpace = x + width - rect.right - margin - spacing
      const horizontal = (placement === 'left' || placement === 'right') && Math.max(leftSpace, rightSpace) >= w
      const below = y + height - end - margin - spacing, above = start - y - margin - spacing
      const naturalHeight = Math.ceil(Math.max(body.height, inner.scrollHeight) + borderBlock)
      const aboveAnchor = placement === 'top'
        ? above >= naturalHeight || above > below
        : below < naturalHeight && above > below
      const leftOfAnchor = placement === 'left' ? leftSpace >= w : rightSpace < w
      resolvedPlacement.value = horizontal ? (leftOfAnchor ? 'left' : 'right') : (aboveAnchor ? 'top' : 'bottom')
      const available = aboveAnchor ? above : below
      const viewportHeight = height - margin * 2
      const maxHeight = fitAvailableHeight && !horizontal && available > borderBlock ? Math.min(available, viewportHeight) : viewportHeight
      const h = Math.min(naturalHeight, maxHeight)
      const rtl = logicalAlignment && view.getComputedStyle(element).direction === 'rtl'
      const alignEnd = (alignment === 'end') !== rtl
      const left = horizontal ? (leftOfAnchor ? rect.left - w - spacing : rect.right + spacing)
        : point?.x ?? (alignment === 'center' ? rect.left + (rect.width - w) / 2 : alignEnd ? rect.right - w : rect.left)
      const top = horizontal
        ? (alignment === 'center' ? rect.top + (rect.height - h) / 2 : alignment === 'end' ? rect.bottom - h : rect.top)
        : aboveAnchor ? start - h - spacing : end + spacing
      style.value = {
        left: `${Math.max(x + margin, Math.min(left, x + width - w - margin))}px`,
        top: `${Math.max(y + margin, Math.min(top, y + height - h - margin))}px`,
        width: `${w}px`,
        height: `${h}px`,
        maxHeight: `${maxHeight}px`,
        '--palm-anchored-content-max-height': `${Math.max(0, maxHeight - borderBlock)}px`,
        visibility: 'visible',
      }
      void nextTick(() => { if (!cancelled && !disposed) positioned() })
    }
    const schedule = () => { if (frame === undefined) frame = view.requestAnimationFrame(update) }
    const scroll = (event: Event) => {
      if (event.target instanceof view.Node && popup.contains(event.target)) return
      if (reposition) schedule()
      else dismiss()
    }
    const observer = new view.ResizeObserver(schedule); observer.observe(inner); observer.observe(element); observer.observe(ruler)
    const stopVisibility = reposition
      ? observeAnchorVisibility(element, () => { if (!cancelled) dismiss() })
      : undefined
    const stopViewport = listenToViewport(view, schedule, scroll, reposition ? schedule : undefined)
    onCleanup(() => {
      cancelled = true
      observer.disconnect()
      stopVisibility?.()
      ruler.remove()
      stopViewport()
      if (frame !== undefined) view.cancelAnimationFrame(frame)
    })
    await nextTick(); if (cancelled || disposed) return
    if (typeof popup.showPopover === 'function' && !popup.matches(':popover-open')) popup.showPopover()
    update()
  }, { flush: 'post' })
  onScopeDispose(() => { disposed = true; stop() })
  return { style, placement: resolvedPlacement }
}
