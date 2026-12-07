import type { DropdownMenuGroup, DropdownMenuItem } from './dropdown-menu/types'

export type TableValue = string | number | null | undefined
export type TableRowKey = string | number

export interface TableBulkActionsOptions {
  position?: 'fixed' | 'inline'
  align?: 'start' | 'center' | 'end'
  showClear?: boolean
}

export interface TableSort {
  key: string
  direction: 'ascending' | 'descending'
}

export interface TableColumn<Row> {
  key: string
  label: string
  headerAriaLabel?: string
  value: (row: Row) => TableValue
  sortValue?: (row: Row) => TableValue
  sortable?: boolean
  rowHeader?: boolean
  align?: 'start' | 'center' | 'end'
}

export interface TableProps<Row> {
  caption: string
  columns: readonly TableColumn<Row>[]
  rows: readonly Row[]
  rowKey: (row: Row) => TableRowKey
  striped?: boolean
  gridLines?: boolean
  hideCaption?: boolean
  selectable?: boolean
  modifierRowSelection?: boolean
  rowMenu?: (row: Row) => readonly DropdownMenuGroup[]
  selectAllLabel?: string
  rowSelectionLabel?: (row: Row) => string
  sortMode?: 'local' | 'manual'
  bulkActionsPending?: boolean
  bulkActionsOptions?: TableBulkActionsOptions
  bulkActionsLabel?: string
  selectedCountLabel?: (count: number) => string
  clearSelectionLabel?: string
  emptyText?: string
  locale?: string
}

export interface TableCellSlot<Row> {
  row: Row
  column: TableColumn<Row>
  value: TableValue
}

export interface TableRowAction<Row> {
  row: Row
  key: TableRowKey
  item: DropdownMenuItem
}

export interface TableBulkActionsSlot<Row> {
  readonly selectedKeys: readonly TableRowKey[]
  readonly visibleSelectedRows: readonly Row[]
  readonly count: number
  readonly pending: boolean
  readonly clearSelection: () => void
}
