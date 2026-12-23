import { useQueryClient } from '@tanstack/react-query'
import { Navigate, Outlet, useLocation } from 'react-router'
import { createReturnState } from './returnPath.ts'
import { hasLoggedOut } from './session.ts'
import { SessionCheck } from './SessionCheck.tsx'

/** Requires a session. Without one, goes to the login page. */
export function PrivateRoute() {
  const location = useLocation()
  const queryClient = useQueryClient()

  return (
    <SessionCheck>
      {(user) =>
        user ? (
          // The key discards the state of the pages if the user changes.
          <Outlet key={user.id} />
        ) : (
          <Navigate
            to="/ingresar"
            replace
            state={hasLoggedOut(queryClient) ? null : createReturnState(location)}
          />
        )
      }
    </SessionCheck>
  )
}
