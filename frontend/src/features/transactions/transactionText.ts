import { formatSignedMoney } from '../../utils/money.ts'
import type { Transaction } from './transactionApi.ts'

/** The description, or the type when there is none. */
export const getTitle = ({ type, description }: Transaction): string =>
  description ?? (type === 'Income' ? 'Ingreso' : 'Gasto')

export const formatSignedAmount = ({ type, amount }: Transaction): string =>
  formatSignedMoney(type === 'Income' ? amount : -amount)
