import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { getAccount, updateInitialBalance } from './accountApi.ts'

export const accountKey = ['account'] as const

export const useAccount = () => useQuery({ queryKey: accountKey, queryFn: getAccount })

export function useUpdateInitialBalance() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: updateInitialBalance,
    onSuccess: async (account) => {
      // A read that is still running must not restore the previous value.
      await queryClient.cancelQueries({ queryKey: accountKey })
      queryClient.setQueryData(accountKey, account)
    },
  })
}
