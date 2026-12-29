import { useQuery } from '@tanstack/react-query'
import { getSummary } from './summaryApi.ts'

export const useSummary = (month: string) =>
  useQuery({ queryKey: ['summary', month], queryFn: () => getSummary(month) })
