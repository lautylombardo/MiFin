import Paper from '@mui/material/Paper'
import Typography from '@mui/material/Typography'
import type { ReactNode } from 'react'

interface SummarySectionProps {
  title: string
  isLoading: boolean
  children: ReactNode
}

export function SummarySection({ title, isLoading, children }: SummarySectionProps) {
  return (
    <Paper
      variant="outlined"
      component="section"
      aria-label={title}
      aria-busy={isLoading}
      sx={{ p: 2, minHeight: 336, minWidth: 0 }}
    >
      <Typography component="h3" variant="subtitle1" sx={{ fontWeight: 600, mb: 2 }}>
        {title}
      </Typography>
      {children}
    </Paper>
  )
}
