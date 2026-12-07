import type { CalendarDatePickerOptions, CalendarRange, CalendarSelectionMode, DatePickerWidgetOptions, PeriodPickerConfiguration, TimePickerOptions as TimePickerWidgetOptions, DateFieldFormat } from '@shelamkoff/date-picker'
import type { Appearance, FieldSize } from '../types'

export interface DateRangePreset {
  label: string
  value: CalendarRange | ((today: Date) => CalendarRange)
}

interface RangeOptions {
  months?: 1 | 2
  presets?: boolean | readonly DateRangePreset[]
  confirm?: boolean
}

export type CalendarPickerOptions = Omit<CalendarDatePickerOptions, 'value' | 'onChange'> & RangeOptions
export type DateTimePickerOptions = Omit<DatePickerWidgetOptions, 'value' | 'onChange' | 'timeOnly' | 'precision'>
  & Omit<CalendarPickerOptions, 'formatValue' | 'mode' | keyof DatePickerWidgetOptions>
  & { view?: 'wheel' | 'calendar' }
export type DatePickerOptions<Mode extends CalendarSelectionMode = 'single'> = DateTimePickerOptions & { mode?: Mode }
export type DatePickerValue<Mode extends CalendarSelectionMode = 'single'> =
  Mode extends 'range' ? CalendarRange : Mode extends 'multiple' ? readonly Date[] : Date | null
export type TimePickerOptions = Omit<TimePickerWidgetOptions, 'value' | 'onChange'>
export type PeriodPickerOptions = Omit<PeriodPickerConfiguration, 'value' | 'onChange'> & { inline?: boolean }

export interface PickerFieldProps {
  name?: string
  form?: string
  label?: string
  appearance?: Appearance
  size?: FieldSize
  radius?: 'soft' | 'sharp' | 'smooth' | 'rounded'
}

export interface DatePickerProps<Mode extends CalendarSelectionMode = 'single'> extends PickerFieldProps {
  format?: DateFieldFormat
  options?: DatePickerOptions<Mode>
}
export interface DateTimePickerProps extends PickerFieldProps {
  format?: DateFieldFormat
  options?: DateTimePickerOptions
}

export interface CalendarDatePickerProps extends PickerFieldProps {
  format?: DateFieldFormat
  options?: CalendarPickerOptions
  id?: string
  ariaLabel?: string
  ariaLabelledby?: string
  describedBy?: string
  invalid?: boolean
  align?: 'start' | 'end'
}

export interface TimePickerProps extends PickerFieldProps { options?: TimePickerOptions }
export interface PeriodPickerProps extends PickerFieldProps { options?: PeriodPickerOptions }
