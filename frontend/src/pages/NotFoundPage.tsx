import Container from '@mui/material/Container'
import Link from '@mui/material/Link'
import Typography from '@mui/material/Typography'
import { Link as RouterLink } from 'react-router'

export function NotFoundPage() {
  return (
    <Container component="main" maxWidth="sm" sx={{ py: 6 }}>
      <Typography component="h1" variant="h4" gutterBottom>
        Página no encontrada
      </Typography>
      <Link component={RouterLink} to="/">
        Volver al inicio
      </Link>
    </Container>
  )
}
