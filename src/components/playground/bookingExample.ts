import type { BookingDay, TimeSlot } from '../ui'

export const exampleDate = '2026-11-16'
export const exampleSlots: readonly TimeSlot[] = [
  { id: '09:00', label: '09:00' },
  { id: '09:30', label: '09:30' },
  { id: '10:00', label: '10:00', disabled: true },
  { id: '10:30', label: '10:30' },
  { id: '11:00', label: '11:00' },
  { id: '11:30', label: '11:30', disabled: true },
]
export const exampleDays: readonly BookingDay[] = [
  { date: exampleDate, slots: exampleSlots },
  { date: '2026-11-17', slots: exampleSlots.slice(2) },
  { date: '2026-11-19', slots: exampleSlots.slice(1, 5) },
  { date: '2026-11-20', slots: [{ id: '11:30', label: '11:30', disabled: true }] },
  { date: '2026-11-23', slots: exampleSlots.slice(2) },
  { date: '2026-11-25', slots: exampleSlots.slice(0, 4) },
  { date: '2026-12-02', slots: exampleSlots },
  { date: '2026-12-04', slots: exampleSlots.slice(2) },
]
