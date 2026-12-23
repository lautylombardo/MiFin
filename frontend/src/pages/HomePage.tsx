import Container from '@mui/material/Container'
import Typography from '@mui/material/Typography'
import { LogoutButton } from '../features/auth/LogoutButton.tsx'
import { useCurrentUser } from '../features/auth/useCurrentUser.ts'

/** Temporary page. The dashboard will replace it. */
export function HomePage() {
  const { data: user } = useCurrentUser()

  return (
    <Container component="main" maxWidth="sm" sx={{ py: 6 }}>
      <Typography component="h1" variant="h4" gutterBottom>
        mifin
      </Typography>
      <Typography sx={{ mb: 2 }}>Sesión iniciada como {user?.email}</Typography>
      <LogoutButton />
    </Container>
  )
}
