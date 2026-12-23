import { Navigate, Outlet, useLocation } from 'react-router'
import { getReturnPath } from './returnPath.ts'
import { SessionCheck } from './SessionCheck.tsx'

/** Only without a session. With one, goes to the page that the user tried to open. */
export function PublicOnlyRoute() {
  const location = useLocation()

  return (
    <SessionCheck>
      {(user) => (user ? <Navigate to={getReturnPath(location.state)} replace /> : <Outlet />)}
    </SessionCheck>
  )
}
