import { apiClient } from '../../api/apiClient.ts'

export interface MonthTotals {
  /** As yyyy-mm. */
  month: string
  income: number
  expenses: number
}

export interface CategoryExpenses {
  /** Null for the expenses without category. */
  category: { id: string; name: string } | null
  amount: number
}

export interface Summary extends MonthTotals {
  balance: number
  /** From the highest amount to the lowest. */
  expensesByCategory: CategoryExpenses[]
  /** The last six months, from the oldest to the requested one. */
  evolution: MonthTotals[]
}

export const getSummary = (month: string) =>
  apiClient.get<Summary>(`/api/summary?month=${month}`)
