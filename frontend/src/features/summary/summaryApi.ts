import { apiClient } from '../../api/apiClient.ts'
import type { DateUnit } from '../../utils/dateUnit.ts'
import type { DateRange } from './dateRange.ts'

export type Period = 'Month' | 'Year' | 'Range'

export type SummaryQuery =
  | { period: 'Month' | 'Year'; date: string }
  | ({ period: 'Range' } & DateRange)

export interface UnitTotals {
  /** First day, as yyyy-mm-dd. */
  from: string
  income: number
  expenses: number
}

export interface CategoryExpenses {
  /** Null for the expenses without category. */
  category: { id: string; name: string } | null
  amount: number
}

export interface Summary extends UnitTotals {
  /** Last day, included. */
  to: string
  balance: number
  /** From the highest amount to the lowest. */
  expensesByCategory: CategoryExpenses[]
  /** What each element of the evolution covers. */
  evolutionUnit: DateUnit
  /** From the oldest to the newest. */
  evolution: UnitTotals[]
}

export const getSummary = (query: SummaryQuery) =>
  apiClient.get<Summary>(`/api/summary?${new URLSearchParams({ ...query })}`)
