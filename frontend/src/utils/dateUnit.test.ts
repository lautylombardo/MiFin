import { afterEach, expect, it, vi } from 'vitest'
import { countDays, formatShortUnit, formatUnit, moveUnit, preferToday } from './dateUnit.ts'

afterEach(() => {
  vi.useRealTimers()
})

it.each([
  ['Day', '2026-12-31', 1, '2027-01-01'],
  ['Day', '2028-03-01', -1, '2028-02-29'],
  ['Month', '2027-01-31', 1, '2027-02-01'],
  ['Month', '2027-01-31', -1, '2026-12-01'],
  ['Year', '2028-02-29', -1, '2027-01-01'],
] as const)('moves the %s of %s by %d', (unit, date, count, expected) => {
  expect(moveUnit(unit, date, count)).toBe(expected)
})

it.each([
  ['Day', '29/12/2026', '29/12'],
  ['Month', 'Diciembre 2026', 'dic'],
  ['Year', '2026', '2026'],
] as const)('shows the name of the %s', (unit, name, shortName) => {
  expect(formatUnit(unit, '2026-12-29')).toBe(name)
  expect(formatShortUnit(unit, '2026-12-29')).toBe(shortName)
})

it('prefers today in the current unit', () => {
  vi.useFakeTimers({ now: new Date(2026, 11, 29, 23, 30) })

  expect(preferToday('Year', '2026-01-01')).toBe('2026-12-29')
  expect(preferToday('Year', '2025-06-20')).toBe('2025-01-01')
})

it.each([
  ['2026-12-29', '2026-12-29', 1],
  ['2026-12-25', '2027-01-02', 9],
  ['2028-02-01', '2028-03-01', 30],
])('counts the days from %s to %s', (from, to, expected) => {
  expect(countDays(from, to)).toBe(expected)
})
