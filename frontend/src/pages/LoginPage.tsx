import Container from '@mui/material/Container'
import Link from '@mui/material/Link'
import Typography from '@mui/material/Typography'
import { Link as RouterLink, useLocation } from 'react-router'
import { LoginForm } from '../features/auth/LoginForm.tsx'

export function LoginPage() {
  const location = useLocation()

  return (
    <Container component="main" maxWidth="xs" sx={{ py: 6 }}>
      <Typography component="h1" variant="h4" gutterBottom>
        Ingresar
      </Typography>
      <LoginForm />
      {/* Keeps the page to return to after the session starts. */}
      <Link component={RouterLink} to="/registro" state={location.state}>
        Crear una cuenta
      </Link>
    </Container>
  )
}
