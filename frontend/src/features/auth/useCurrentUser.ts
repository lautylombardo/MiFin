import { useQuery } from '@tanstack/react-query'
import { getCurrentUser } from './authApi.ts'
import { currentUserKey, prepareForUser } from './session.ts'

const ONE_MINUTE = 60_000

/**
 * The session lives only in the cookie, so the API is the one that knows the user.
 * The data is undefined while it is unknown, and null when there is no session.
 */
export const useCurrentUser = () =>
  useQuery({
    queryKey: currentUserKey,
    queryFn: async ({ client }) => {
      const user = await getCurrentUser()
      prepareForUser(client, user)
      return user
    },
    // Avoids asking again in every component. It is checked again when returning to the tab.
    staleTime: ONE_MINUTE,
  })
