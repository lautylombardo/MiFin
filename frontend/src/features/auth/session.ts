import type { QueryClient } from '@tanstack/react-query'
import type { User } from './authApi.ts'

const SESSION_SCOPE = 'session'

export const currentUserKey = [SESSION_SCOPE, 'currentUser'] as const
const loggedOutKey = [SESSION_SCOPE, 'loggedOut'] as const

function removeUserData(queryClient: QueryClient): void {
  queryClient.removeQueries({ predicate: (query) => query.queryKey[0] !== SESSION_SCOPE })
}

/**
 * Must be called before storing the user that the API reports. Removes everything loaded
 * for the previous one, who may have changed from another tab.
 */
export function prepareForUser(queryClient: QueryClient, user: User | null): void {
  const previousUser = queryClient.getQueryData<User | null>(currentUserKey)

  if (previousUser && previousUser.id !== user?.id) {
    removeUserData(queryClient)
  }

  if (user) {
    queryClient.removeQueries({ queryKey: loggedOutKey })
  }
}

/** Stores the user returned by login or register, so the public routes redirect. */
export async function startSession(queryClient: QueryClient, user: User): Promise<void> {
  // A check that is still running must not replace the new user.
  await queryClient.cancelQueries({ queryKey: currentUserKey })
  prepareForUser(queryClient, user)
  queryClient.setQueryData<User | null>(currentUserKey, user)
}

/**
 * Leaves the application without a user, so the private routes redirect to the login page.
 * @param loggedOut Whether the user asked for it, instead of the session having expired.
 */
export async function endSession(queryClient: QueryClient, loggedOut: boolean): Promise<void> {
  try {
    // A check that is still running must not restore the user.
    await queryClient.cancelQueries({ queryKey: currentUserKey })
  } finally {
    // The user goes first: if the cleanup failed, nobody would appear as logged in.
    queryClient.setQueryDefaults(loggedOutKey, { gcTime: Infinity })
    queryClient.setQueryData(loggedOutKey, loggedOut)
    queryClient.setQueryData<User | null>(currentUserKey, null)
    removeUserData(queryClient)
  }
}

/** After logging out, the last page is not remembered: another person may log in next. */
export const hasLoggedOut = (queryClient: QueryClient): boolean =>
  queryClient.getQueryData<boolean>(loggedOutKey) ?? false
