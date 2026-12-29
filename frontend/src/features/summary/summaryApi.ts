import { apiClient } from '../../api/apiClient.ts'
import type { DateUnit } from '../../utils/dateUnit.ts'
import type { Transaction } from '../transactions/transactionApi.ts'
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

export interface ExpenseChange extends CategoryExpenses {
  previousAmount: number
}

export interface Comparison {
  /** The dates of both sides, all included. */
  from: string
  to: string
  previousFrom: string
  previousTo: string
  income: number
  previousIncome: number
  expenses: number
  previousExpenses: number
  /** Only the categories that changed, from the highest increase to the highest decrease. */
  expenseChanges: ExpenseChange[]
}

export interface Summary extends UnitTotals {
  /** Last day, included. */
  to: string
  balance: number
  /** From the highest amount to the lowest. */
  expensesByCategory: CategoryExpenses[]
  /** Up to five, from the highest amount to the lowest. */
  largestExpenses: Transaction[]
  /** Null when the period has not started. */
  comparison: Comparison | null
  /** What each element of the evolution covers. */
  evolutionUnit: DateUnit
  /** From the oldest to the newest. */
  evolution: UnitTotals[]
}

/** Today is needed to compare a period in progress up to the same day. */
export const getSummary = (query: SummaryQuery, today: string) =>
  apiClient.get<Summary>(`/api/summary?${new URLSearchParams({ ...query, today })}`)
