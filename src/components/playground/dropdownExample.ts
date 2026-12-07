import type { DropdownMenuGroup } from '../ui'

export const dropdownExampleGroups = [
  {
    id: 'document',
    label: 'Документ',
    items: [
      { id: 'rename', label: 'Переименовать' },
      { id: 'duplicate', label: 'Дублировать' },
      { id: 'archive', label: 'Архивировать', disabled: true },
    ],
  },
  { id: 'danger', items: [{ id: 'delete', label: 'Удалить', danger: true }] },
] as const satisfies readonly DropdownMenuGroup[]

export const dropdownExampleIconNames = {
  rename: 'IconPencil',
  duplicate: 'IconCopy',
  archive: 'IconArchive',
  delete: 'IconTrash',
} as const
