import { CalendarSelectionController, DatePickerController, dateFieldFormats, normalizeTimeValue, parsePeriodValue, type PeriodPrecision } from '@shelamkoff/date-picker'
import type { CalendarSelectionMode, CalendarSelectionValue, DatePickerOptions, PeriodPickerOptions, TimePickerOptions } from '../ui'
import type { GalleryLanguage } from '../../data/galleryPreferences'
import type { PlaygroundValues } from './types'

const monthDisplays = ['long', 'short', 'narrow', 'numeric', '2-digit'] as const
const pad = (value: number) => String(value).padStart(2, '0')
const localeFor = (language: GalleryLanguage) => language === 'ru' ? 'ru-RU' : 'en-US'
export const datePickerFormat = (value: unknown) => dateFieldFormats.find(format => format === value) ?? 'locale'
export const periodPrecision = (values: PlaygroundValues): PeriodPrecision => values.precision === 'year' ? 'year' : 'month'
const visibleRows = (values: PlaygroundValues) => typeof values.visibleRows === 'number' ? values.visibleRows : 3
const readText = (value: unknown) => typeof value === 'string' ? value.trim() : ''

export function periodValue(value: string, precision: PeriodPrecision) {
  return parsePeriodValue(value, precision) ?? (precision === 'year'
    ? parsePeriodValue(value, 'month')?.slice(0, 4) ?? null
    : parsePeriodValue(`${value.trim()}-01`, 'month'))
}

export function formatLocalDate(date: Date, time = false) {
  const day = `${String(date.getFullYear()).padStart(4, '0')}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
  return time ? `${day}T${pad(date.getHours())}:${pad(date.getMinutes())}` : day
}

export function parseLocalDate(value: string) {
  const text = value.trim()
  if (!/^\d{4}-\d{2}-\d{2}(?:T\d{2}:\d{2})?$/.test(text)) return null
  const date = new Date(text.length === 10 ? `${text}T00:00` : text)
  return Number.isFinite(date.getTime()) && formatLocalDate(date, text.length > 10) === text ? date : null
}

export function calendarMode(values: PlaygroundValues): CalendarSelectionMode {
  return values.view === 'calendar' && (values.mode === 'range' || values.mode === 'multiple') ? values.mode : 'single'
}

function calendarValue(text: string, mode: CalendarSelectionMode): CalendarSelectionValue {
  const [first = '', second = '', ...rest] = text.split(',')
  const start = parseLocalDate(first)
  if (mode === 'range') return { start, end: start ? parseLocalDate(second) : null }
  if (mode === 'multiple') return [first, second, ...rest].map(parseLocalDate).filter(date => date !== null)
  return start
}

export function datePickerValue(text: string, options: DatePickerOptions<CalendarSelectionMode>): CalendarSelectionValue {
  const mode = options.mode ?? 'single'
  const value = calendarValue(text, mode)
  if (options.view === 'calendar' && !options.enableTime) {
    try {
      return new CalendarSelectionController(options, value).value
    } catch (error) {
      if (!(error instanceof RangeError)) throw error
      return calendarValue('', mode)
    }
  }
  return value instanceof Date && (options.minDate || options.maxDate || options.enableTime)
    ? new DatePickerController(options, value).value
    : value
}

export function formatCalendarValue(value: CalendarSelectionValue) {
  if (value === null) return ''
  if (value instanceof Date) return formatLocalDate(value)
  const dates = 'start' in value ? [value.start, value.end] : value
  return dates.filter(date => date !== null).map(date => formatLocalDate(date)).join(', ')
}

export function datePickerOptions(values: PlaygroundValues, language: GalleryLanguage): DatePickerOptions<CalendarSelectionMode> {
  const minuteStep = typeof values.minuteStep === 'number' ? Math.max(1, Math.min(30, Math.round(values.minuteStep))) : 1
  const calendar = values.view === 'calendar'
  const mode = calendarMode(values)
  const enableTime = mode === 'single' && values.enableTime === true
  const minDate = parseLocalDate(readText(values.minDate))
  const maxDate = parseLocalDate(readText(values.maxDate))
  if (minDate && !enableTime) minDate.setHours(0, 0, 0, 0)
  if (maxDate && !enableTime) maxDate.setHours(0, 0, 0, 0)
  if (maxDate && enableTime && readText(values.maxDate).length === 10) maxDate.setHours(23, 59)
  const bounds = minDate && maxDate && minDate > maxDate ? {} : {
    ...(minDate ? { minDate } : {}), ...(maxDate ? { maxDate } : {}),
  }
  return {
    locale: localeFor(language), inline: values.inline === true, view: calendar ? 'calendar' : 'wheel',
    ...bounds,
    enableTime, clearable: values.clearable === true, disabled: values.disabled === true, readOnly: values.readOnly === true,
    ...(typeof values.placeholder === 'string' && values.placeholder ? { placeholder: values.placeholder } : {}),
    ...(enableTime ? { minuteStep } : {}),
    ...(!calendar || enableTime ? { visibleRows: visibleRows(values), loop: values.loop === true } : {}),
    ...(calendar ? {
      mode, showOutsideDays: values.showOutsideDays === true, showWeekNumbers: values.showWeekNumbers === true,
      monthYearNavigation: values.monthYearNavigation === true, fixedWeeks: values.fixedWeeks === true, showToday: values.showToday === true,
      ...(mode === 'range' ? { months: values.months === '2' ? 2 : 1, presets: values.presets === true, confirm: values.confirm === true } : {}),
      ...(values.closeOnSelect === 'yes' || values.closeOnSelect === 'no' ? { closeOnSelect: values.closeOnSelect === 'yes' } : {}),
    } : { monthDisplay: monthDisplays.find(display => display === values.monthDisplay) ?? 'short', showNow: values.showNow === true }),
  }
}

export function timePickerOptions(values: PlaygroundValues, language: GalleryLanguage): TimePickerOptions {
  const { locale, inline, minuteStep, visibleRows, loop, clearable, showNow, disabled, placeholder } = datePickerOptions({ ...values, view: 'wheel', enableTime: true }, language)
  const minTime = parseTime(readText(values.minTime))
  const maxTime = parseTime(readText(values.maxTime))
  const bounds = minTime && maxTime && minTime > maxTime ? {} : {
    ...(minTime ? { minTime } : {}), ...(maxTime ? { maxTime } : {}),
  }
  return { locale, inline, minuteStep, visibleRows, loop, clearable, showNow, disabled, ...bounds, ...(placeholder ? { placeholder } : {}) }
}

export function periodPickerOptions(values: PlaygroundValues, language: GalleryLanguage): PeriodPickerOptions {
  const precision = periodPrecision(values)
  const min = periodValue(readText(values.min), precision)
  const max = periodValue(readText(values.max), precision)
  const bounds = min && max && min > max ? {} : { ...(min ? { min } : {}), ...(max ? { max } : {}) }
  return {
    locale: localeFor(language), precision, inline: values.inline === true,
    ...bounds,
    view: values.view === 'wheel' ? 'wheel' : 'calendar', visibleRows: visibleRows(values),
    loop: values.loop === true, clearable: values.clearable === true,
    disabled: values.disabled === true, readOnly: values.readOnly === true,
  }
}

function parseTime(value: string) {
  return /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(value) ? value : null
}

export function timePickerValue(text: string, options: TimePickerOptions) {
  const value = parseTime(text)
  return value && (options.minTime || options.maxTime) ? normalizeTimeValue(value, options) : value
}

export function periodPickerValue(text: string, options: PeriodPickerOptions) {
  const value = periodValue(text, options.precision ?? 'month')
  if (value && ((options.min && value < options.min) || (options.max && value > options.max))) return null
  return value
}

export function dateSelectionCode(value: CalendarSelectionValue): string {
  if (value === null) return 'null'
  if (value instanceof Date) return `new Date(${JSON.stringify(formatLocalDate(value, true))})`
  if ('start' in value) return `{ start: ${dateSelectionCode(value.start)}, end: ${dateSelectionCode(value.end)} }`
  return `[${value.map(dateSelectionCode).join(', ')}]`
}
