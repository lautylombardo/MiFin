import { afterEach, expect, it, vi } from 'vitest'
import { addMonths, formatMonth, formatShortMonth, getCurrentMonth } from './month.ts'

afterEach(() => {
  vi.useRealTimers()
})

it.each([
  ['2026-05', 1, '2026-06'],
  ['2026-12', 1, '2027-01'],
  ['2027-01', -1, '2026-12'],
  ['2026-03', -5, '2025-10'],
])('moves %s by %d', (month, count, expected) => {
  expect(addMonths(month, count)).toBe(expected)
})

it.each([
  ['2026-01', 'Enero 2026'],
  ['2026-12', 'Diciembre 2026'],
])('shows the name of %s', (month, expected) => {
  expect(formatMonth(month)).toBe(expected)
})

it('shortens the name of the month', () => {
  expect(formatShortMonth('2026-12')).toBe('dic')
})

it('uses the local date for the current month', () => {
  vi.useFakeTimers({ now: new Date(2026, 11, 31, 23, 30) })

  expect(getCurrentMonth()).toBe('2026-12')
})
