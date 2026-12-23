import Container from '@mui/material/Container'
import Link from '@mui/material/Link'
import Typography from '@mui/material/Typography'
import { Link as RouterLink, useLocation } from 'react-router'
import { RegisterForm } from '../features/auth/RegisterForm.tsx'

export function RegisterPage() {
  const location = useLocation()

  return (
    <Container component="main" maxWidth="xs" sx={{ py: 6 }}>
      <Typography component="h1" variant="h4" gutterBottom>
        Crear cuenta
      </Typography>
      <RegisterForm />
      {/* Keeps the page to return to after the session starts. */}
      <Link component={RouterLink} to="/ingresar" state={location.state}>
        Ya tengo una cuenta
      </Link>
    </Container>
  )
}
