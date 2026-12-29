import type { TransactionType } from '../categories/categoryApi.ts'
import type { Transaction } from './transactionApi.ts'

export const ALL = 'all'
export const NO_CATEGORY = 'none'

export interface TransactionFilters {
  search: string
  type: TransactionType | typeof ALL
  /** Id of a category, ALL, or NO_CATEGORY. */
  category: string
  /** Dates as yyyy-mm-dd, both included. Empty means no limit. */
  from: string
  to: string
}

export const emptyFilters: TransactionFilters = {
  search: '',
  type: ALL,
  category: ALL,
  from: '',
  to: '',
}

const simplify = (text: string): string =>
  text.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase()

/** The search covers only the description (DEC-037). */
export function filterTransactions(
  transactions: Transaction[],
  { search, type, category, from, to }: TransactionFilters,
): Transaction[] {
  const text = simplify(search.trim())

  return transactions.filter(
    (transaction) =>
      (!text || simplify(transaction.description ?? '').includes(text)) &&
      (type === ALL || transaction.type === type) &&
      (category === ALL || (transaction.category?.id ?? NO_CATEGORY) === category) &&
      (!from || transaction.transactionDate >= from) &&
      (!to || transaction.transactionDate <= to),
  )
}

export const countPanelFilters = ({ type, category, from, to }: TransactionFilters): number =>
  [type !== ALL, category !== ALL, Boolean(from || to)].filter(Boolean).length
