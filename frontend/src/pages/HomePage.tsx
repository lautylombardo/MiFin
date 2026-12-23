import Alert from '@mui/material/Alert'
import CircularProgress from '@mui/material/CircularProgress'
import Container from '@mui/material/Container'
import Typography from '@mui/material/Typography'
import { useCurrentUser } from '../features/auth/useCurrentUser.ts'

/** Temporary page that shows whether the API responds. The dashboard will replace it. */
export function HomePage() {
  return (
    <Container component="main" maxWidth="sm" sx={{ py: 6 }}>
      <Typography component="h1" variant="h4" gutterBottom>
        mifin
      </Typography>
      <ApiStatus />
    </Container>
  )
}

function ApiStatus() {
  const { data: user, isPending, isError } = useCurrentUser()

  if (isPending) {
    return <CircularProgress aria-label="Conectando con la API" />
  }

  if (isError) {
    return <Alert severity="error">No se pudo conectar con la API.</Alert>
  }

  return (
    <Alert severity="success">
      {user ? `API conectada. Sesión iniciada como ${user.email}.` : 'API conectada. No hay una sesión iniciada.'}
    </Alert>
  )
}
