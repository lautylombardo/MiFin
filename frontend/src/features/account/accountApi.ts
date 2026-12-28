import { apiClient } from '../../api/apiClient.ts'

export interface Account {
  name: string
  initialBalance: number
  currentBalance: number
}

export const getAccount = () => apiClient.get<Account>('/api/account')

export const updateInitialBalance = (initialBalance: number) =>
  apiClient.put<Account>('/api/account/initial-balance', { initialBalance })
