import { isSupportedCountry } from 'libphonenumber-js/min'
import type { PhoneCountry } from '../ui'

export const suggestedTimeZones = ['Europe/Moscow', 'Europe/London', 'America/New_York']

export function countrySelectValue(value: string): PhoneCountry | null {
  const code = value.trim().toUpperCase() as PhoneCountry
  return isSupportedCountry(code) ? code : null
}

export function timeZoneExampleDate(value: string): Date | undefined {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return
  const date = new Date(`${value}T12:00:00Z`)
  if (Number.isFinite(date.getTime()) && date.toISOString().startsWith(value)) return date
}
