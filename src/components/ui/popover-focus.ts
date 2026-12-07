import type { ModalInitialFocus } from '@palmui/vue-modal'
function available(element: HTMLElement): boolean {
  const view = element.ownerDocument.defaultView
  return element.isConnected && !element.matches(':disabled, [hidden]') && !element.closest('[inert], [hidden]') && !!element.getClientRects().length && view?.getComputedStyle(element).visibility === 'visible'
}
export function initialPopupFocus(panel: HTMLElement, initial?: ModalInitialFocus): HTMLElement {
  let target: HTMLElement | null | undefined
  try {
    if (typeof initial === 'function') target = initial(panel)
    else if (initial) target = panel.querySelector<HTMLElement>(initial)
    else target = [...panel.querySelectorAll<HTMLElement>('[autofocus], input:not([type="hidden"]), select, textarea, [contenteditable="true"]')].find(available)
  } catch { /* Invalid selectors use the panel. */ }
  return target && panel.contains(target) && available(target) ? target : panel
}
export function restorePopupFocus(element: HTMLElement | null | undefined): void {
  if (element && available(element)) element.focus({ preventScroll: true })
}
