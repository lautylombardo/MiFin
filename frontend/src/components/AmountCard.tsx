import Box from '@mui/material/Box'
import Paper from '@mui/material/Paper'
import Skeleton from '@mui/material/Skeleton'
import Typography from '@mui/material/Typography'
import type { ReactNode } from 'react'

interface AmountCardProps {
  label: string
  icon?: ReactNode
  /** Already formatted. Without it, the card shows that it is loading. */
  value?: string
  /** Small text below the amount. An empty one keeps its space while it loads. */
  detail?: string
  size?: 'medium' | 'large'
}

export function AmountCard({ label, icon, value, detail, size = 'medium' }: AmountCardProps) {
  return (
    <Paper variant="outlined" role="group" aria-label={label} sx={{ p: 2 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
        {icon}
        <Typography color="textSecondary">{label}</Typography>
      </Box>
      <Typography
        component="p"
        variant={size === 'large' ? 'h4' : 'h5'}
        sx={{ overflowWrap: 'anywhere' }}
      >
        {value ?? (
          <Skeleton
            variant="rounded"
            aria-label="Cargando"
            width={72}
            height={10}
            sx={{ display: 'inline-block', verticalAlign: 'middle' }}
          />
        )}
      </Typography>
      {detail !== undefined && (
        <Typography variant="body2" color="textSecondary" sx={{ mt: 0.5, minHeight: '1lh' }}>
          {detail}
        </Typography>
      )}
    </Paper>
  )
}
