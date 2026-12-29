import { useQuery } from '@tanstack/react-query'
import { getSummary, type SummaryQuery } from './summaryApi.ts'

export const useSummary = (query: SummaryQuery) =>
  useQuery({ queryKey: ['summary', query], queryFn: () => getSummary(query) })
