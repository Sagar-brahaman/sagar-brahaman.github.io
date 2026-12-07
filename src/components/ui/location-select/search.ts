export function normalizeLocationSearch(value: string): string {
  return value.normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase().replace(/−/g, '-').trim()
}
