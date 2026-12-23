import { MutationCache, QueryCache, QueryClient } from '@tanstack/react-query'
import { ApiError } from '../api/apiError.ts'
import { currentUserKey, endSession } from '../features/auth/session.ts'

const MAX_RETRIES = 2

export function createQueryClient(): QueryClient {
  // With a user, a 401 means that the session expired. Other errors do not end it.
  const onError = (error: Error) => {
    const hasUser = Boolean(queryClient.getQueryData(currentUserKey))

    if (hasUser && error instanceof ApiError && error.status === 401) {
      void endSession(queryClient, false)
    }
  }

  const queryClient = new QueryClient({
    queryCache: new QueryCache({ onError }),
    mutationCache: new MutationCache({ onError }),
    defaultOptions: {
      queries: {
        // Repeating a request that the API rejected (4xx) gives the same result.
        retry: (failureCount, error) =>
          !(error instanceof ApiError && error.status < 500) && failureCount < MAX_RETRIES,
        // Without a network, reports an error instead of waiting indefinitely.
        networkMode: 'always',
      },
      mutations: { networkMode: 'always' },
    },
  })

  return queryClient
}
