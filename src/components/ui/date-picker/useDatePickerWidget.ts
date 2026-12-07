import { nextTick, onScopeDispose, watch, type ShallowRef } from 'vue'
import type { CalendarSelectionValue } from '@shelamkoff/date-picker'

interface Widget<Value, Options> {
  readonly value: Value
  setValue(value: Value): void
  update(options: Options): void
  focus(): void
  destroy(): void
}

function selectionKey(value: CalendarSelectionValue | string) {
  if (value === null) return ''
  if (typeof value === 'string') return value
  if (value instanceof Date) return String(value.getTime())
  if ('start' in value) return `${value.start?.getTime()}/${value.end?.getTime()}`
  return `[${value.map(date => date.getTime()).join(',')}]`
}

export function useDatePickerWidget<Value extends CalendarSelectionValue | string, Options extends object, Reason>(
  host: Readonly<ShallowRef<HTMLElement | null>>,
  options: () => Options,
  value: () => Value,
  create: (host: HTMLElement, options: Options & { value: Value; onChange: (value: Value, reason: Reason) => void }) => Widget<Value, Options>,
  change: (value: Value, reason: Reason) => void,
  requiresRemount?: (next: Options, previous: Options) => boolean,
) {
  let widget: Widget<Value, Options> | undefined

  function syncValue() {
    const selected = value()
    if (widget && selectionKey(widget.value) !== selectionKey(selected)) widget.setValue(selected)
  }

  function dispose() {
    widget?.destroy()
    widget = undefined
  }

  watch(() => [host.value, options(), value()] as const, ([element, next, selected], previous) => {
    const [previousElement, previousOptions] = previous ?? []
    const removedOption = previousOptions && Object.keys(previousOptions).some(key => !Object.hasOwn(next, key))
    if (element !== previousElement || removedOption || (previousOptions && requiresRemount?.(next, previousOptions))) dispose()
    if (!element) return
    if (widget) {
      if (next !== previousOptions) widget.update(next)
      syncValue()
      return
    }
    widget = create(element, {
      ...next,
      value: selected,
      onChange(selected, reason) {
        const owner = widget
        change(selected, reason)
        void nextTick(() => { if (widget === owner) syncValue() })
      },
    })
  }, { flush: 'post' })

  onScopeDispose(dispose)

  return {
    focus: () => widget?.focus(),
  }
}
