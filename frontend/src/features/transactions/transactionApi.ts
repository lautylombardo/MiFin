import { apiClient } from '../../api/apiClient.ts'
import { ApiError } from '../../api/apiError.ts'
import type { TransactionType } from '../categories/categoryApi.ts'

export interface Transaction {
  id: string
  type: TransactionType
  amount: number
  /** Calendar date, as yyyy-mm-dd. */
  transactionDate: string
  category: { id: string; name: string } | null
  description: string | null
}

export interface TransactionData {
  type: TransactionType
  amount: number
  transactionDate: string
  categoryId: string | null
  description: string | null
}

export const getTransactions = () => apiClient.get<Transaction[]>('/api/transactions')

export const createTransaction = (data: TransactionData) =>
  apiClient.post<Transaction>('/api/transactions', data)

export const updateTransaction = ({ id, ...data }: TransactionData & { id: string }) =>
  apiClient.put<Transaction>(`/api/transactions/${id}`, data)

export const isCategoryRejected = (error: unknown): boolean =>
  error instanceof ApiError && 'CategoryId' in error.fieldErrors

/** Succeeds if the transaction no longer exists. */
export async function deleteTransaction(id: string): Promise<void> {
  try {
    await apiClient.delete(`/api/transactions/${id}`)
  } catch (error) {
    if (!(error instanceof ApiError && error.status === 404)) {
      throw error
    }
  }
}
