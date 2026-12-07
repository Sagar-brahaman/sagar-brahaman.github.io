import type { Component } from 'vue'
import type { AsyncOptionsFn, AsyncSearchFn } from '../select/types'
import type { FieldSize, Tone } from '../types'

export type FilterCombinator = 'and' | 'or'
export type FilterOperator = 'eq' | 'neq' | 'contains' | 'notContains' | 'startsWith' | 'gt' | 'gte' | 'lt' | 'lte' | 'between' | 'anyOf' | 'allOf' | 'noneOf' | 'empty' | 'notEmpty'
export type FilterScalar = string | number | boolean
export type FilterValue = FilterScalar | readonly (string | number)[] | null
export interface FilterRule { kind: 'rule'; id: string; field: string; operator: FilterOperator; value: FilterValue }
export interface FilterExpression { combinator: FilterCombinator; rules: readonly FilterNode[] }
export interface FilterGroup extends FilterExpression { kind: 'group'; id: string }
export type FilterNode = FilterRule | FilterGroup

interface FilterFieldBase { id: string; label: string; icon?: Component; operators?: readonly FilterOperator[] }
export type FilterOption = { label: string; value: string | number; disabled?: boolean; tone?: Tone }
export type FilterField = FilterFieldBase & (
  | { type: 'text' | 'number' | 'date' }
  | { type: 'boolean' }
  | { type: 'currency'; currency: string }
  | { type: 'select' | 'multi-select'; options: readonly FilterOption[]; loadOptions?: AsyncOptionsFn<FilterOption>; searchOptions?: AsyncSearchFn<FilterOption>; searchable?: boolean }
)

export interface FilterView { id: string; label: string; filter: FilterExpression }
export interface DataFiltersLabels {
  filters: string; active: string; add: string; addGroup: string; chooseField: string; searchFields: string; noFields: string;
  clear: string; cancel: string; apply: string; done: string; back: string; close: string; field: string; operator: string;
  value: string; lower: string; upper: string; and: string; or: string; group: string; edit: string; remove: string;
  empty: string; invalid: string; yes: string; no: string; loading: string; views: string; all: string; results: (count: number) => string;
  invalidRange?: string;
  searchOptions: string; noOptions: string; noMatches: string; selectAll: string; clearSelection: string;
  advanced: string; anySelected: string; allSelected: string; pendingChanges: string;
}
export interface DataFiltersProps {
  fields: readonly FilterField[]
  variant?: 'conditions' | 'fields'
  applyMode?: 'instant' | 'apply'
  size?: FieldSize
  radius?: 'sm' | 'md' | 'full'
  tone?: Tone
  allowOr?: boolean
  allowGroups?: boolean
  responsive?: boolean
  disabled?: boolean
  loading?: boolean
  resultCount?: number | null
  maxChips?: number
  locale?: string
  views?: readonly FilterView[]
  labels?: Partial<DataFiltersLabels>
  operatorLabels?: Partial<Record<FilterOperator, string>>
}
export interface FilterValueSlot { field: FilterField; operator: FilterOperator; value: FilterValue; disabled: boolean; setValue: (value: FilterValue) => void }
