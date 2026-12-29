import { expect, it } from 'vitest'
import type { Transaction } from './transactionApi.ts'
import {
  countPanelFilters,
  emptyFilters,
  filterTransactions,
  NO_CATEGORY,
  type TransactionFilters,
} from './transactionFilters.ts'

const coffee: Transaction = {
  id: 'coffee',
  type: 'Expense',
  amount: 10,
  transactionDate: '2026-12-10',
  category: { id: 'food', name: 'Comida' },
  description: 'Café con Ana',
}
const rent: Transaction = {
  ...coffee,
  id: 'rent',
  transactionDate: '2026-12-01',
  category: null,
  description: 'Alquiler',
}
const salary: Transaction = {
  ...coffee,
  id: 'salary',
  type: 'Income',
  transactionDate: '2026-12-31',
  category: { id: 'salary', name: 'Sueldo' },
  description: null,
}

it.each<[string, Partial<TransactionFilters>, string[]]>([
  ['nothing', {}, ['coffee', 'rent', 'salary']],
  ['text without accents or case', { search: ' CAFE ' }, ['coffee']],
  ['text with accents', { search: 'álquiler' }, ['rent']],
  ['the category name, which is not searched', { search: 'Sueldo' }, []],
  ['type', { type: 'Income' }, ['salary']],
  ['category', { category: 'food' }, ['coffee']],
  ['no category', { category: NO_CATEGORY }, ['rent']],
  ['start date, included', { from: '2026-12-10' }, ['coffee', 'salary']],
  ['end date, included', { to: '2026-12-10' }, ['coffee', 'rent']],
  ['a single day', { from: '2026-12-10', to: '2026-12-10' }, ['coffee']],
  ['several filters together', { type: 'Expense', to: '2026-12-05' }, ['rent']],
  ['a reversed range', { from: '2026-12-31', to: '2026-12-01' }, []],
])('filters by %s', (_, filters, expected) => {
  const result = filterTransactions([coffee, rent, salary], { ...emptyFilters, ...filters })

  expect(result.map(({ id }) => id)).toEqual(expected)
})

it('counts both dates as one filter, and does not count the search', () => {
  expect(countPanelFilters({ ...emptyFilters, search: 'a' })).toBe(0)
  expect(countPanelFilters({ ...emptyFilters, from: '2026-01-01', to: '2026-01-02' })).toBe(1)
  expect(
    countPanelFilters({ ...emptyFilters, type: 'Income', category: 'food', to: '2026-01-02' }),
  ).toBe(3)
})
