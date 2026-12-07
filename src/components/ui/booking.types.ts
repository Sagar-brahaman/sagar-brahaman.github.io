export interface TimeSlot {
  id: string
  label: string
  description?: string
  disabled?: boolean
}

export interface TimeSlotsProps {
  slots: readonly TimeSlot[]
  label?: string
  emptyLabel?: string
  unavailableLabel?: string
  variant?: 'soft' | 'solid'
  layout?: 'grid' | 'list'
  columns?: number
  disabled?: boolean
  required?: boolean
  name?: string
  form?: string
}

export interface BookingDay {
  /** Civil date in YYYY-MM-DD, in the schedule's time zone. */
  date: string
  slots: readonly TimeSlot[]
}

export interface AppointmentSelection {
  date: string
  slotId: string | null
}

export interface AppointmentRequest {
  date: string
  slot: TimeSlot
  timeZone?: string
}

export interface AppointmentBookingLabels {
  date: string
  time: string
  previousWeek: string
  nextWeek: string
  empty: string
  unavailable: string
  chooseDate: string
  confirm: string
  pending: string
}
