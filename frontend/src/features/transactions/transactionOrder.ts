import type { Transaction } from './transactionApi.ts'

export type TransactionOrder = 'newest' | 'oldest' | 'highest' | 'lowest'

export const orderOptions: { value: TransactionOrder; label: string }[] = [
  { value: 'newest', label: 'Más recientes' },
  { value: 'oldest', label: 'Más antiguos' },
  { value: 'highest', label: 'Mayor importe' },
  { value: 'lowest', label: 'Menor importe' },
]

const signedAmount = ({ type, amount }: Transaction) => (type === 'Income' ? amount : -amount)

/** Expects the order of the API, which is the newest first. */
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
      return transactions.toSorted((a, b) => signedAmount(b) - signedAmount(a))
    case 'lowest':
      return transactions.toSorted((a, b) => signedAmount(a) - signedAmount(b))
  }
}
