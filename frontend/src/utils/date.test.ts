import { afterEach, expect, it, vi } from 'vitest'
import { formatDate, getToday } from './date.ts'

afterEach(() => {
  vi.useRealTimers()
})

it('shows the day, the month, and the year', () => {
  expect(formatDate('2026-01-05')).toBe('05/01/2026')
})

it.each([0, 23])('returns the local date at %d hours', (hour) => {
  vi.useFakeTimers({ now: new Date(2026, 0, 5, hour, 30) })

  expect(getToday()).toBe('2026-01-05')
})
