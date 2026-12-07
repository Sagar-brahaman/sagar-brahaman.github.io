import type { Appearance, FieldSize } from '../types'

export type FileUploadStatus = 'queued' | 'uploading' | 'uploaded' | 'error' | 'cancelled'
export type FileUploadRejectReason = 'type' | 'size' | 'limit' | 'duplicate'

export interface FileUploadRejection {
  file: File
  reason: FileUploadRejectReason
}

export interface FileUploadItem {
  id: string
  file: File
  status: FileUploadStatus
  progress: number | null
}

export interface FileUploadContext {
  signal: AbortSignal
  /** A percentage from 0 to 100. Omit progress when the total size is unknown. */
  onProgress: (percent: number) => void
}

export type FileUploadTransport = (file: File, context: FileUploadContext) => Promise<unknown>

export interface FileUploadLabels {
  label: string
  pick: string
  drop: string
  upload: string
  remove: string
  cancel: string
  retry: string
  progress: string
  queued: string
  selected: string
  uploading: string
  uploaded: string
  error: string
  cancelled: string
  type: string
  size: string
  limit: string
  duplicate: string
  attachments?: string
  imagesLabel?: string
  addImages?: string
  maxSize?: string
  fileCount?: string
}

export interface FileUploadProps {
  modelValue?: readonly File[]
  defaultValue?: readonly File[]
  label?: string
  hint?: string
  accept?: string
  multiple?: boolean
  maxFiles?: number
  maxFileSize?: number
  upload?: FileUploadTransport
  autoUpload?: boolean
  concurrency?: number
  disabled?: boolean
  appearance?: Appearance
  size?: FieldSize
  locale?: string
  labels?: Partial<FileUploadLabels>
}

export type FileDropzoneProps = Omit<FileUploadProps, 'appearance' | 'size'>
export type ImageUploadProps = FileDropzoneProps

export interface FileUploadEvents {
  'update:modelValue': [files: readonly File[]]
  reject: [rejections: readonly FileUploadRejection[]]
  success: [file: File, response: unknown]
  error: [file: File, error: unknown]
}

export interface FileUploadSlots {
  'drop-icon'?(): unknown
  'file-icon'?(scope: { item: FileUploadItem }): unknown
  footer?(scope: { items: readonly FileUploadItem[]; canUpload: boolean; upload: () => void }): unknown
}
