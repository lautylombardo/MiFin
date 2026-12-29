import { getToday } from './date.ts'

const monthNameFormat = new Intl.DateTimeFormat('es-AR', { month: 'long' })
const shortMonthNameFormat = new Intl.DateTimeFormat('es-AR', { month: 'short' })

/** The current month for the user, as yyyy-mm. */
export const getCurrentMonth = (): string => getToday().slice(0, 7)

/** Moves a month (yyyy-mm) forward, or backward with a negative count. */
export function addMonths(month: string, count: number): string {
  const [year, monthNumber] = month.split('-').map(Number)
  const total = year * 12 + (monthNumber - 1) + count

  return `${Math.floor(total / 12)}-${String((total % 12) + 1).padStart(2, '0')}`
}

export function formatMonth(month: string): string {
  const [year, monthNumber] = month.split('-').map(Number)
  const name = monthNameFormat.format(new Date(year, monthNumber - 1))

  return `${name[0].toUpperCase()}${name.slice(1)} ${year}`
}

export function formatShortMonth(month: string): string {
  const [year, monthNumber] = month.split('-').map(Number)

  return shortMonthNameFormat.format(new Date(year, monthNumber - 1))
}
