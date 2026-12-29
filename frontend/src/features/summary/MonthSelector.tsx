import ChevronLeftIcon from '@mui/icons-material/ChevronLeft'
import ChevronRightIcon from '@mui/icons-material/ChevronRight'
import Box from '@mui/material/Box'
import IconButton from '@mui/material/IconButton'
import Typography from '@mui/material/Typography'
import { addMonths, formatMonth } from '../../utils/month.ts'

interface MonthSelectorProps {
  month: string
  onChange: (month: string) => void
}

export function MonthSelector({ month, onChange }: MonthSelectorProps) {
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1 }}>
      <IconButton aria-label="Mes anterior" onClick={() => onChange(addMonths(month, -1))}>
        <ChevronLeftIcon />
      </IconButton>
      <Typography
        component="h2"
        variant="h6"
        aria-live="polite"
        sx={{ minWidth: 180, textAlign: 'center' }}
      >
        {formatMonth(month)}
      </Typography>
      <IconButton aria-label="Mes siguiente" onClick={() => onChange(addMonths(month, 1))}>
        <ChevronRightIcon />
      </IconButton>
    </Box>
  )
}
