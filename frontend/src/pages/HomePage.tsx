import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import { Page } from '../components/Page.tsx'
import { CurrentBalanceCard } from '../features/account/CurrentBalanceCard.tsx'
import { useCurrentUser } from '../features/auth/useCurrentUser.ts'
import { MonthlySummary } from '../features/summary/MonthlySummary.tsx'

export function HomePage() {
  const { data: user } = useCurrentUser()

  return (
    <Page title="Inicio">
      <Box sx={{ display: 'grid', gap: 2 }}>
        <Typography variant="body2" color="textSecondary">
          Sesión iniciada como {user?.email}
        </Typography>
        <CurrentBalanceCard />
        <MonthlySummary />
      </Box>
    </Page>
  )
}
