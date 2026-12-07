import type { FilterExpression, FilterField, FilterNode, FilterOperator, FilterRule } from './types'

export const emptyFilter = (): FilterExpression => ({ combinator: 'and', rules: [] })
const operators: Record<FilterField['type'], readonly FilterOperator[]> = {
  text: ['contains', 'eq', 'neq', 'notContains', 'startsWith', 'empty', 'notEmpty'],
  number: ['eq', 'neq', 'gt', 'gte', 'lt', 'lte', 'between', 'empty', 'notEmpty'],
  currency: ['eq', 'neq', 'gt', 'gte', 'lt', 'lte', 'between', 'empty', 'notEmpty'],
  date: ['eq', 'neq', 'lt', 'gt', 'lte', 'gte', 'between', 'empty', 'notEmpty'],
  select: ['eq', 'neq', 'empty', 'notEmpty'],
  'multi-select': ['anyOf', 'allOf', 'noneOf', 'empty', 'notEmpty'],
  boolean: ['eq', 'neq', 'empty', 'notEmpty'],
}

export function filterOperators(field: FilterField): readonly FilterOperator[] {
  const supported = operators[field.type]
  return field.operators ? [...new Set(field.operators)].filter(operator => supported.includes(operator)) : supported
}

export function localFilterDate(value: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null
  const [year, month, day] = value.split('-').map(Number) as [number, number, number]
  const date = new Date(0)
  date.setFullYear(year, month - 1, day)
  date.setHours(0, 0, 0, 0)
  return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day ? date : null
}

export function filterDateKey(value: Date): string {
  return `${String(value.getFullYear()).padStart(4, '0')}-${String(value.getMonth() + 1).padStart(2, '0')}-${String(value.getDate()).padStart(2, '0')}`
}

export function isFilterRuleValid(rule: FilterRule, field?: FilterField): boolean {
  if (!field || field.id !== rule.field || !filterOperators(field).includes(rule.operator)) return false
  const { value, operator } = rule
  if (operator === 'empty' || operator === 'notEmpty') return value === null
  const number = (item: unknown): item is number => typeof item === 'number' && Number.isFinite(item)
  const date = (item: unknown): item is string => typeof item === 'string' && localFilterDate(item) !== null
  if (operator === 'between') {
    if (!Array.isArray(value) || value.length !== 2) return false
    const [start, end] = value
    return field.type === 'date' ? date(start) && date(end) && start <= end : number(start) && number(end) && start <= end
  }
  switch (field.type) {
    case 'boolean': return typeof value === 'boolean'
    case 'currency':
    case 'number': return number(value)
    case 'date': return date(value)
    case 'select': return validOption(value, field)
    case 'multi-select': return Array.isArray(value) && value.length > 0 && value.every(item => validOption(item, field))
    case 'text': return typeof value === 'string' && value.trim().length > 0
  }
}

function validOption(value: unknown, field: Extract<FilterField, { type: 'select' | 'multi-select' }>): boolean {
  const valid = typeof value === 'string' ? value.length > 0 : typeof value === 'number' && Number.isFinite(value)
  return valid && (field.loadOptions !== undefined || field.searchOptions !== undefined || field.options.some(option => option.value === value))
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

export function parseFilter(text: string, fields: readonly FilterField[]): FilterExpression | null {
  const fieldsById = new Map(fields.map(field => [field.id, field]))
  const ids = new Set<string>()
  function read(value: unknown, depth: number): FilterExpression {
    if (!isRecord(value) || (value.combinator !== 'and' && value.combinator !== 'or') || !Array.isArray(value.rules) || depth > 16) throw new Error('Invalid filter group')
    const rules = value.rules.map((node: unknown): FilterNode => {
      if (!isRecord(node) || typeof node.id !== 'string' || !node.id.trim() || ids.has(node.id)) throw new Error('Invalid filter ID')
      const id = node.id
      ids.add(id)
      if (node.kind === 'group') {
        const group = read(node, depth + 1)
        if (!group.rules.length) throw new Error('Empty filter group')
        return { kind: 'group', id, ...group }
      }
      if (node.kind !== 'rule' || typeof node.field !== 'string') throw new Error('Invalid filter rule')
      const rule: FilterRule = { kind: 'rule', id, field: node.field, operator: node.operator as FilterOperator, value: node.value as FilterRule['value'] }
      if (!isFilterRuleValid(rule, fieldsById.get(rule.field))) throw new Error('Invalid filter value')
      return rule
    })
    return { combinator: value.combinator, rules }
  }
  try { return read(JSON.parse(text), 0) } catch { return null }
}

export function serializeFilter(filter: FilterExpression): string { return JSON.stringify(filter) }

export function compileFilter<T>(filter: FilterExpression, fields: readonly FilterField[], getValue: (row: T, fieldId: string) => unknown): (row: T) => boolean {
  const fieldsById = new Map(fields.map(field => [field.id, field]))
  function compile(group: FilterExpression): (row: T) => boolean {
    const predicates = group.rules.map(node => {
      if (node.kind === 'group') return compile(node)
      const field = fieldsById.get(node.field)
      if (!field || !isFilterRuleValid(node, field)) return () => false
      return (row: T) => matchesRule(node, field, getValue(row, node.field))
    })
    return row => !predicates.length || (group.combinator === 'and' ? predicates.every(match => match(row)) : predicates.some(match => match(row)))
  }
  return compile(filter)
}

function matchesRule(rule: FilterRule, field: FilterField, actual: unknown): boolean {
  const empty = actual == null || actual === '' || (Array.isArray(actual) && actual.length === 0)
  if (rule.operator === 'empty') return empty
  if (rule.operator === 'notEmpty') return !empty
  if (empty) return false
  const { operator } = rule
  let expected: unknown = rule.value
  if (field.type === 'text') {
    if (typeof actual !== 'string') return false
    const text = actual.toLowerCase(), search = String(expected).toLowerCase()
    if (operator === 'contains') return text.includes(search)
    if (operator === 'notContains') return !text.includes(search)
    if (operator === 'startsWith') return text.startsWith(search)
    actual = text
    expected = search
  }
  if (field.type === 'multi-select') {
    if (!Array.isArray(actual) || !Array.isArray(expected)) return false
    const values = new Set(actual)
    if (operator === 'allOf') return expected.every(item => values.has(item))
    if (operator === 'noneOf') return expected.every(item => !values.has(item))
    return expected.some(item => values.has(item))
  }
  if (field.type === 'date') {
    if (actual instanceof Date && Number.isFinite(actual.getTime())) actual = filterDateKey(actual)
    if (typeof actual !== 'string' || !localFilterDate(actual)) return false
  }
  if ((field.type === 'number' || field.type === 'currency') && (typeof actual !== 'number' || !Number.isFinite(actual))) return false
  if (field.type === 'boolean' && typeof actual !== 'boolean') return false
  if (field.type === 'select' && typeof actual !== 'string' && typeof actual !== 'number') return false
  if (operator === 'eq') return actual === expected
  if (operator === 'neq') return actual !== expected
  const numeric = (item: unknown) => typeof item === 'string' ? Number(item.replaceAll('-', '')) : Number(item)
  const item = numeric(actual)
  if (operator === 'between' && Array.isArray(expected)) return item >= numeric(expected[0]) && item <= numeric(expected[1])
  const limit = numeric(expected)
  if (operator === 'gt') return item > limit
  if (operator === 'gte') return item >= limit
  if (operator === 'lt') return item < limit
  return item <= limit
}
