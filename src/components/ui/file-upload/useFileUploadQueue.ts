import { computed, nextTick, onScopeDispose, shallowReactive, shallowRef, toValue, watch, type MaybeRefOrGetter } from 'vue'
import { validateFiles } from './validation'
import type { FileUploadItem, FileUploadProps, FileUploadRejection, FileUploadTransport } from './types'

interface QueueEvents {
  update(files: readonly File[]): void
  reject(rejections: readonly FileUploadRejection[]): void
  success(file: File, response: unknown): void
  error(file: File, error: unknown): void
}

export function useFileUploadQueue(source: MaybeRefOrGetter<FileUploadProps>, events: QueueEvents, allow?: (file: File) => boolean) {
  const config = () => toValue(source)
  const localFiles = shallowRef([...(config().defaultValue ?? [])] as readonly File[])
  const files = computed(() => [...new Set(config().modelValue ?? localFiles.value)])
  const items = shallowRef<readonly FileUploadItem[]>([])
  const rejections = shallowRef<readonly FileUploadRejection[]>([])
  const waiting = shallowReactive(new Set<string>())
  const active = new Map<string, AbortController>()
  let fileId = 0
  let disposed = false
  const canUpload = computed(() => Boolean(config().upload && items.value.some(item => item.status === 'queued' && !waiting.has(item.id))))

  function updateFiles(next: readonly File[]) {
    if (config().modelValue === undefined) localFiles.value = next
    events.update(next)
  }

  function updateItem(id: string, patch: Partial<Pick<FileUploadItem, 'status' | 'progress'>>) {
    items.value = items.value.map(item => item.id === id ? { ...item, ...patch } : item)
  }

  function stop(id: string) {
    waiting.delete(id)
    const controller = active.get(id)
    active.delete(id)
    controller?.abort()
  }

  function pump() {
    const { upload, disabled, concurrency = 2 } = config()
    if (disposed || disabled || !upload) return
    const limit = Number.isFinite(concurrency) ? Math.max(1, Math.floor(concurrency)) : 2
    for (const item of items.value) {
      if (active.size >= limit) break
      if (waiting.delete(item.id)) void run(item, upload)
    }
  }

  async function run(item: FileUploadItem, upload: FileUploadTransport) {
    const { id, file } = item
    const controller = new AbortController()
    active.set(id, controller)
    updateItem(id, { status: 'uploading', progress: null })
    const current = () => active.get(id) === controller
    try {
      const response = await upload(file, {
        signal: controller.signal,
        onProgress: value => {
          if (current() && Number.isFinite(value)) updateItem(id, { progress: Math.min(100, Math.max(0, value)) })
        },
      })
      if (!current()) return
      updateItem(id, { status: 'uploaded', progress: 100 })
      events.success(file, response)
    } catch (error) {
      if (!current()) return
      updateItem(id, { status: 'error', progress: null })
      events.error(file, error)
    } finally {
      if (current()) {
        active.delete(id)
        pump()
      }
    }
  }

  watch(files, next => {
    const previous = new Map(items.value.map(item => [item.file, item]))
    items.value = next.map(file => previous.get(file) ?? { id: String(++fileId), file, status: 'queued', progress: null })
    const selected = new Set(next)
    for (const [file, item] of previous) if (!selected.has(file)) stop(item.id)
    pump()
  }, { immediate: true, flush: 'sync' })
  watch(() => [config().disabled, config().upload, config().concurrency], pump)

  function add(batch: readonly File[]) {
    if (config().disabled || !batch.length) return
    const { accepted, rejected } = validateFiles(batch, files.value, config(), allow)
    rejections.value = rejected
    if (rejected.length) events.reject(rejected)
    if (!accepted.length) return
    updateFiles(config().multiple ? [...files.value, ...accepted] : accepted)
    if (config().autoUpload) {
      const added = new Set(accepted)
      void nextTick(() => {
        if (disposed) return
        for (const item of items.value) if (added.has(item.file) && item.status === 'queued') waiting.add(item.id)
        pump()
      })
    }
  }

  function remove(item: FileUploadItem) {
    if (!config().disabled) updateFiles(files.value.filter(file => file !== item.file))
  }

  function cancel(item: FileUploadItem) {
    if (config().disabled || !active.has(item.id)) return
    stop(item.id)
    updateItem(item.id, { status: 'cancelled', progress: null })
    pump()
  }

  function retry(item: FileUploadItem) {
    if (config().disabled || !config().upload || (item.status !== 'error' && item.status !== 'cancelled')) return
    updateItem(item.id, { status: 'queued', progress: null })
    waiting.add(item.id)
    pump()
  }

  function uploadAll() {
    if (config().disabled || !config().upload) return
    for (const item of items.value) if (item.status === 'queued') waiting.add(item.id)
    pump()
  }

  onScopeDispose(() => {
    disposed = true
    waiting.clear()
    for (const id of active.keys()) stop(id)
  })

  return { add, remove, cancel, retry, uploadAll, canUpload, rejections, items }
}
