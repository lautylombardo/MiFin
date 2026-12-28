import Typography from '@mui/material/Typography'
import { Page } from '../components/Page.tsx'
import { useCurrentUser } from '../features/auth/useCurrentUser.ts'

/** Temporary page. The dashboard will replace it. */
export function HomePage() {
  const { data: user } = useCurrentUser()

  return (
    <Page title="Inicio">
      <Typography>Sesión iniciada como {user?.email}</Typography>
    </Page>
  )
}
