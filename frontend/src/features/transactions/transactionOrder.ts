import type { Transaction } from './transactionApi.ts'

export type TransactionOrder = 'newest' | 'oldest' | 'highest' | 'lowest'

export const DEFAULT_ORDER: TransactionOrder = 'newest'

export const orderOptions: { value: TransactionOrder; label: string }[] = [
  { value: 'newest', label: 'Más recientes' },
  { value: 'oldest', label: 'Más antiguos' },
  { value: 'highest', label: 'Mayor importe' },
  { value: 'lowest', label: 'Menor importe' },
]

/**
 * Expects the order of the API, which is the newest first.
 * The amounts are compared without sign, so an expense and an income of the same amount are equal.
 */
export function sortTransactions(
  transactions: Transaction[],
  order: TransactionOrder,
): Transaction[] {
  switch (order) {
    case 'newest':
      return transactions
    case 'oldest':
      return transactions.toReversed()
    case 'highest':
      return transactions.toSorted((a, b) => b.amount - a.amount)
    case 'lowest':
      return transactions.toSorted((a, b) => a.amount - b.amount)
  }
}
