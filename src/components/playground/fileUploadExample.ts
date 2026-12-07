import { fileUploadLabels } from '../ui/file-upload/labels'
import type { FileUploadLabels, FileUploadTransport } from '../ui/file-upload/types'

export function localizedFileUploadLabels(t: (message: string) => string): FileUploadLabels {
  return Object.fromEntries(Object.entries(fileUploadLabels).map(([key, message]) => [key, t(message)])) as unknown as FileUploadLabels
}

export const demoFileUpload: FileUploadTransport = (file, { signal, onProgress }) => new Promise((resolve, reject) => {
  let progress = 0
  const timer = setInterval(() => {
    progress += 10
    onProgress(progress)
    if (progress < 100) return
    clearInterval(timer)
    signal.removeEventListener('abort', cancel)
    resolve(file.name)
  }, 120)
  function cancel() {
    clearInterval(timer)
    reject(signal.reason)
  }
  if (signal.aborted) cancel()
  else signal.addEventListener('abort', cancel, { once: true })
})
