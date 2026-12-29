import { expect, it } from 'vitest'
import { getRangeErrors } from './dateRange.ts'

it.each([
  ['2026-12-27', '2026-12-29', []],
  ['2026-12-29', '2026-12-29', []],
  ['2026-12-30', '2026-12-29', ['to']],
  ['', '2026-12-29', ['from']],
  ['0202-12-27', '2026-12-29', ['from']],
  ['2026-12-27', '2101-01-01', ['to']],
  ['', '', ['from', 'to']],
])('checks the range from "%s" to "%s"', (from, to, fields) => {
  expect(Object.keys(getRangeErrors({ from, to }))).toEqual(fields)
})
