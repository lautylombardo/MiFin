import { expect, it } from 'vitest'
import { describeChange, describePrevious } from './comparisonText.ts'
import type { Period } from './summaryApi.ts'

const amounts = {
  income: 0,
  previousIncome: 0,
  expenses: 0,
  previousExpenses: 0,
  expenseChanges: [],
}

it.each<[Period, string, string, string, string, string, string]>([
  ['Month', '2026-12-31', '2026-12-01', '2026-12-31', '2026-11-01', '2026-11-30', 'en noviembre'],
  ['Month', '2026-12-31', '2026-12-01', '2026-12-10', '2026-11-01', '2026-11-10', 'a esta altura de noviembre'],
  ['Year', '2026-12-31', '2026-01-01', '2026-12-31', '2025-01-01', '2025-12-31', 'en 2025'],
  ['Year', '2026-12-31', '2026-01-01', '2026-12-10', '2025-01-01', '2025-12-10', 'a esta altura de 2025'],
  ['Range', '2026-12-29', '2026-12-29', '2026-12-29', '2026-12-28', '2026-12-28', 'el día anterior'],
  ['Range', '2027-01-02', '2026-12-25', '2027-01-02', '2026-12-16', '2026-12-24', 'en los 9 días anteriores'],
])('names what a %s until %s is compared with', (period, to, from, end, previousFrom, previousTo, expected) => {
  const comparison = { ...amounts, from, to: end, previousFrom, previousTo }

  expect(describePrevious(period, { to, comparison })).toBe(expected)
})

it.each([
  [118, 100, '18% más que en noviembre'],
  [25, 100, '75% menos que en noviembre'],
  [100.1, 100, '< 1% más que en noviembre'],
  [100, 100, 'Igual que en noviembre'],
  [0, 0, 'Igual que en noviembre'],
  [100, 0, 'Sin datos en noviembre'],
  [0, 100, '100% menos que en noviembre'],
])('describes the change to %d from %d', (amount, previousAmount, expected) => {
  expect(describeChange(amount, previousAmount, 'en noviembre')).toBe(expected)
})
