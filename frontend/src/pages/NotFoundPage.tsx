import Link from '@mui/material/Link'
import { Link as RouterLink } from 'react-router'
import { Page } from '../components/Page.tsx'

export function NotFoundPage() {
  return (
    <Page title="Página no encontrada">
      <Link component={RouterLink} to="/">
        Volver al inicio
      </Link>
    </Page>
  )
}
