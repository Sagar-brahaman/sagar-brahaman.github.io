import { normalizeLocationSearch } from './search'
import type { TimeZoneGroupBy } from './types'

const fallbackZones = [
  'Africa/Cairo', 'Africa/Johannesburg', 'Africa/Lagos', 'Africa/Nairobi',
  'America/Anchorage', 'America/Chicago', 'America/Denver', 'America/Los_Angeles', 'America/Mexico_City',
  'America/New_York', 'America/Sao_Paulo', 'America/St_Johns', 'America/Toronto', 'America/Vancouver',
  'Asia/Bangkok', 'Asia/Dubai', 'Asia/Hong_Kong', 'Asia/Jerusalem', 'Asia/Kathmandu', 'Asia/Kolkata',
  'Asia/Seoul', 'Asia/Shanghai', 'Asia/Singapore', 'Asia/Tokyo',
  'Australia/Adelaide', 'Australia/Perth', 'Australia/Sydney',
  'Europe/Berlin', 'Europe/Istanbul', 'Europe/Kyiv', 'Europe/London', 'Europe/Madrid', 'Europe/Moscow', 'Europe/Paris',
  'Pacific/Auckland', 'Pacific/Honolulu',
]

const russianCities: Record<string, string> = {
  Athens: 'Афины', Berlin: 'Берлин', Dubai: 'Дубай', Helsinki: 'Хельсинки', Istanbul: 'Стамбул',
  Calcutta: 'Калькутта', Kolkata: 'Калькутта', Katmandu: 'Катманду', Kathmandu: 'Катманду',
  Kiev: 'Киев', Kyiv: 'Киев', London: 'Лондон', Los_Angeles: 'Лос-Анджелес', Madrid: 'Мадрид',
  Moscow: 'Москва', New_York: 'Нью-Йорк', Paris: 'Париж', Seoul: 'Сеул', Shanghai: 'Шанхай', Tokyo: 'Токио',
}

const regionLabels: Record<string, [string, string]> = {
  Africa: ['Африка', 'Africa'], America: ['Америка', 'Americas'], Antarctica: ['Антарктида', 'Antarctica'],
  Arctic: ['Арктика', 'Arctic'], Asia: ['Азия', 'Asia'], Atlantic: ['Атлантика', 'Atlantic'],
  Australia: ['Австралия', 'Australia'], Europe: ['Европа', 'Europe'], Indian: ['Индийский океан', 'Indian Ocean'],
  Pacific: ['Тихий океан', 'Pacific'], UTC: ['Всемирное время', 'Universal time'],
}

// Engines with older ICU versions enumerate these identifiers as primary zones.
const preferredZoneIds: Record<string, string> = {
  'Asia/Calcutta': 'Asia/Kolkata',
  'Asia/Katmandu': 'Asia/Kathmandu',
  'Asia/Rangoon': 'Asia/Yangon',
  'Asia/Saigon': 'Asia/Ho_Chi_Minh',
  'Europe/Kiev': 'Europe/Kyiv',
}

export function availableTimeZones(): readonly string[] {
  const zones = Intl.supportedValuesOf?.('timeZone') ?? fallbackZones
  return ['UTC', ...zones.map(id => preferredZoneIds[id] ?? id)]
}

export function canonicalTimeZone(id: string): string | undefined {
  try {
    const resolved = new Intl.DateTimeFormat('en', { timeZone: id }).resolvedOptions().timeZone
    return preferredZoneIds[resolved] ?? resolved
  } catch (error) {
    if (error instanceof RangeError) return
    throw error
  }
}

function zoneName(format: Intl.DateTimeFormat, date: number): string {
  return format.formatToParts(date).find(part => part.type === 'timeZoneName')?.value ?? ''
}

interface ZoneEntry {
  id: string
  canonical: string
  region: string
  city: string
  keywords: string
  offsetFormat: Intl.DateTimeFormat
  timeFormat: Intl.DateTimeFormat | undefined
  shortFormat: Intl.DateTimeFormat
}

export function timeZoneEntry(id: string, locale: string, showTime: boolean): ZoneEntry | undefined {
  let offsetFormat: Intl.DateTimeFormat
  try {
    offsetFormat = new Intl.DateTimeFormat('en', { timeZone: id, timeZoneName: 'longOffset' })
  } catch (error) {
    if (error instanceof RangeError) return
    throw error
  }
  const resolved = offsetFormat.resolvedOptions().timeZone
  const canonical = preferredZoneIds[resolved] ?? resolved
  const region = canonical.includes('/') && !canonical.startsWith('Etc/') ? canonical.split('/')[0]! : 'UTC'
  const cityId = id.split('/').at(-1)!
  const countryOrCity = zoneName(new Intl.DateTimeFormat(locale, { timeZone: id, timeZoneName: 'shortGeneric' }), 0)
  const englishName = zoneName(new Intl.DateTimeFormat('en', { timeZone: id, timeZoneName: 'shortGeneric' }), 0)
  const russian = locale.split('-')[0]?.toLowerCase() === 'ru'
  const city = canonical === 'UTC' ? 'UTC'
    : russian && russianCities[cityId] ? russianCities[cityId]
      : cityId.replaceAll('_', ' ')
  return {
    id, canonical, region, city,
    keywords: normalizeLocationSearch(`${id.replaceAll('_', ' ')} ${resolved.replaceAll('_', ' ')} ${city} ${countryOrCity} ${englishName}`),
    offsetFormat,
    shortFormat: new Intl.DateTimeFormat('en', { timeZone: id, timeZoneName: 'short' }),
    timeFormat: showTime ? new Intl.DateTimeFormat(locale, { timeZone: id, hour: 'numeric', minute: '2-digit' }) : undefined,
  }
}

function offsetLabel(minutes: number): string {
  const absolute = Math.abs(minutes)
  const hours = String(Math.floor(absolute / 60)).padStart(2, '0')
  const remainder = String(absolute % 60).padStart(2, '0')
  return `UTC${minutes < 0 ? '−' : '+'}${hours}:${remainder}`
}

function offsetMinutes(value: string): number | undefined {
  const match = /^(?:utc|gmt)?\s*([+-])?\s*(\d{1,2})(?::?(\d{2}))?$/i.exec(value)
  if (!match) return
  const hours = Number(match[2])
  const minutes = Number(match[3] ?? 0)
  if (hours > 23 || minutes > 59) return
  return (match[1] === '-' ? -1 : 1) * (hours * 60 + minutes)
}

export function timeZoneRow(entry: ZoneEntry, date: number, showOffset: boolean) {
  const minutes = offsetMinutes(zoneName(entry.offsetFormat, date)) ?? 0
  const offset = offsetLabel(minutes)
  return {
    value: entry.id, zone: entry.id, canonical: entry.canonical, label: showOffset ? `${entry.city} ${offset}` : entry.city,
    city: entry.city, offset, minutes, region: entry.region, time: entry.timeFormat?.format(date),
    keywords: `${entry.keywords} ${normalizeLocationSearch(zoneName(entry.shortFormat, date))}`,
    local: false,
  }
}

export type TimeZoneRow = ReturnType<typeof timeZoneRow>

export function timeZoneFilter(query: string): (row: TimeZoneRow) => boolean {
  const term = normalizeLocationSearch(query).replaceAll('_', ' ')
  const minutes = offsetMinutes(term)
  if (minutes !== undefined) return row => row.minutes === minutes
  if (term === 'utc' || term === 'gmt') return row => row.minutes === 0
  const canonical = term.includes('/') ? canonicalTimeZone(query.trim()) : undefined
  return row => row.canonical === canonical || row.keywords.includes(term) || normalizeLocationSearch(row.label).includes(term)
}

export function timeZoneGroups(rows: TimeZoneRow[], groupBy: Exclude<TimeZoneGroupBy, 'none'>, locale: string) {
  const russian = locale.split('-')[0]?.toLowerCase() === 'ru'
  const groups = new Map<string, TimeZoneRow[]>()
  for (const row of rows) {
    const region = regionLabels[row.region]?.[russian ? 0 : 1] ?? row.region
    const key = groupBy === 'offset' ? row.offset : region
    const group = groups.get(key)
    if (group) group.push(row)
    else groups.set(key, [row])
  }
  return Array.from(groups, ([label, options]) => ({ label, options }))
    .sort((a, b) => groupBy === 'offset'
      ? a.options[0]!.minutes - b.options[0]!.minutes
      : a.label.localeCompare(b.label, locale))
}
