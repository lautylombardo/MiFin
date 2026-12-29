import { formatDate, getToday, toIsoDate } from './date.ts'

export type DateUnit = 'Day' | 'Month' | 'Year'

const monthNameFormat = new Intl.DateTimeFormat('es-AR', { month: 'long' })
const shortMonthNameFormat = new Intl.DateTimeFormat('es-AR', { month: 'short' })

// In local time: new Date('2026-12-29') would be the day before in Argentina.
function toDate(date: string): Date {
  const [year, month, day] = date.split('-').map(Number)

  return new Date(year, month - 1, day)
}

/** First day of the unit that contains the date (yyyy-mm-dd). */
export function getUnitStart(unit: DateUnit, date: string): string {
  switch (unit) {
    case 'Day':
      return date
    case 'Month':
      return `${date.slice(0, 7)}-01`
    case 'Year':
      return `${date.slice(0, 4)}-01-01`
  }
}

/** Start of another unit, forward or backward. */
export function moveUnit(unit: DateUnit, date: string, count: number): string {
  const value = toDate(getUnitStart(unit, date))

  switch (unit) {
    case 'Day':
      value.setDate(value.getDate() + count)
      break
    case 'Month':
      value.setMonth(value.getMonth() + count)
      break
    case 'Year':
      value.setFullYear(value.getFullYear() + count)
      break
  }

  return toIsoDate(value)
}

/** Today if the unit contains it, or else its first day. */
export function preferToday(unit: DateUnit, date: string): string {
  const today = getToday()
  const start = getUnitStart(unit, date)

  return getUnitStart(unit, today) === start ? today : start
}

export function formatUnit(unit: DateUnit, date: string): string {
  switch (unit) {
    case 'Day':
      return formatDate(date)
    case 'Month': {
      const name = monthNameFormat.format(toDate(date))
      return `${name[0].toUpperCase()}${name.slice(1)} ${date.slice(0, 4)}`
    }
    case 'Year':
      return date.slice(0, 4)
  }
}

export function formatShortUnit(unit: DateUnit, date: string): string {
  switch (unit) {
    case 'Day':
      return formatDate(date).slice(0, 5)
    case 'Month':
      return shortMonthNameFormat.format(toDate(date))
    case 'Year':
      return date.slice(0, 4)
  }
}

/** Days between two dates, including both. */
export const countDays = (from: string, to: string): number =>
  Math.round((toDate(to).getTime() - toDate(from).getTime()) / 86_400_000) + 1
