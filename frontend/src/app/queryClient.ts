import { QueryClient } from '@tanstack/react-query'
import { ApiError } from '../api/apiError.ts'

const MAX_RETRIES = 2

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Repeating a request that the API rejected (4xx) gives the same result.
      retry: (failureCount, error) =>
        !(error instanceof ApiError && error.status < 500) && failureCount < MAX_RETRIES,
    },
  },
})
