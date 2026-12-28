import Container from '@mui/material/Container'
import type { ReactNode } from 'react'
import { LoadErrorAlert } from '../../components/LoadErrorAlert.tsx'
import { LoadingIndicator } from '../../components/LoadingIndicator.tsx'
import type { User } from './authApi.ts'
import { useCurrentUser } from './useCurrentUser.ts'

interface SessionCheckProps {
  children: (user: User | null) => ReactNode
}

/** Renders its content once it is known whether there is a session. */
export function SessionCheck({ children }: SessionCheckProps) {
  const { data: user, isFetching, refetch } = useCurrentUser()

  // If a later check fails, the known user is kept: an API error does not end the session.
  if (user !== undefined) {
    return children(user)
  }

  if (isFetching) {
    return <LoadingIndicator label="Comprobando la sesión" />
  }

  return (
    <Container component="main" maxWidth="sm" sx={{ py: 6 }}>
      <LoadErrorAlert onRetry={() => refetch()} />
    </Container>
  )
}
