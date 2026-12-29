import { useQuery } from '@tanstack/react-query'
import { getToday } from '../../utils/date.ts'
import { getSummary, type SummaryQuery } from './summaryApi.ts'

export function useSummary(query: SummaryQuery) {
  const today = getToday()

  return useQuery({
    queryKey: ['summary', query, today],
    queryFn: () => getSummary(query, today),
  })
}
