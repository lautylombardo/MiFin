import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { accountKey } from '../account/useAccount.ts'
import {
  createTransaction,
  deleteTransaction,
  getTransactions,
  updateTransaction,
} from './transactionApi.ts'

const transactionsKey = ['transactions'] as const

export const useTransactions = () =>
  useQuery({ queryKey: transactionsKey, queryFn: getTransactions })

function useTransactionMutation<TVariables, TResult>(
  mutationFn: (variables: TVariables) => Promise<TResult>,
) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn,
    // Every change also affects the current balance.
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: transactionsKey }),
        queryClient.invalidateQueries({ queryKey: accountKey }),
      ]),
  })
}

export const useCreateTransaction = () => useTransactionMutation(createTransaction)

export const useUpdateTransaction = () => useTransactionMutation(updateTransaction)

export const useDeleteTransaction = () => useTransactionMutation(deleteTransaction)
