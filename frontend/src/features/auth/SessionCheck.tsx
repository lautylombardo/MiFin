import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import CircularProgress from '@mui/material/CircularProgress'
import Container from '@mui/material/Container'
import type { ReactNode } from 'react'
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
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
        <CircularProgress aria-label="Comprobando la sesión" />
      </Box>
    )
  }

  return (
    <Container component="main" maxWidth="sm" sx={{ py: 6 }}>
      <Alert
        severity="error"
        action={
          <Button color="inherit" size="small" onClick={() => refetch()}>
            Reintentar
          </Button>
        }
      >
        No se pudo conectar con el servidor.
      </Alert>
    </Container>
  )
}
