import ChevronLeftIcon from '@mui/icons-material/ChevronLeft'
import ChevronRightIcon from '@mui/icons-material/ChevronRight'
import Box from '@mui/material/Box'
import IconButton from '@mui/material/IconButton'
import TextField from '@mui/material/TextField'
import ToggleButton from '@mui/material/ToggleButton'
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup'
import Typography from '@mui/material/Typography'
import { formatUnit, moveUnit } from '../../utils/dateUnit.ts'
import { getRangeErrors, MAX_DATE, MIN_DATE, type DateRange } from './dateRange.ts'
import type { Period } from './summaryApi.ts'

interface PeriodSelectorProps {
  period: Period
  /** Any day of the month or year. */
  date: string
  range: DateRange
  onPeriodChange: (period: Period) => void
  onDateChange: (date: string) => void
  onRangeChange: (range: DateRange) => void
}

const options: { value: Period; label: string }[] = [
  { value: 'Range', label: 'Día' },
  { value: 'Month', label: 'Mes' },
  { value: 'Year', label: 'Año' },
]

const rangeFields = [
  { key: 'from', label: 'Desde' },
  { key: 'to', label: 'Hasta' },
] as const

export function PeriodSelector({
  period,
  date,
  range,
  onPeriodChange,
  onDateChange,
  onRangeChange,
}: PeriodSelectorProps) {
  const errors = getRangeErrors(range)

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1, mt: 1 }}>
      <ToggleButtonGroup
        exclusive
        size="small"
        color="primary"
        aria-label="Período"
        value={period}
        onChange={(_, value: Period | null) => value && onPeriodChange(value)}
      >
        {options.map(({ value, label }) => (
          <ToggleButton key={value} value={value} sx={{ width: 80, textTransform: 'none' }}>
            {label}
          </ToggleButton>
        ))}
      </ToggleButtonGroup>
      {period === 'Range' ? (
        <Box
          sx={{
            display: 'grid',
            gap: 2,
            gridTemplateColumns: { xs: '1fr', sm: '200px 200px' },
            width: { xs: '100%', sm: 'auto' },
            pt: 1,
          }}
        >
          {rangeFields.map(({ key, label }) => (
            <TextField
              key={key}
              type="date"
              id={`summary-${key}`}
              label={label}
              size="small"
              value={range[key]}
              onChange={(event) => onRangeChange({ ...range, [key]: event.target.value })}
              error={Boolean(errors[key])}
              helperText={errors[key]}
              slotProps={{
                htmlInput: { min: MIN_DATE, max: MAX_DATE },
                inputLabel: { shrink: true },
              }}
            />
          ))}
        </Box>
      ) : (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <IconButton
            aria-label={period === 'Month' ? 'Mes anterior' : 'Año anterior'}
            onClick={() => onDateChange(moveUnit(period, date, -1))}
          >
            <ChevronLeftIcon />
          </IconButton>
          <Typography
            component="h2"
            variant="h6"
            aria-live="polite"
            sx={{ minWidth: 180, textAlign: 'center' }}
          >
            {formatUnit(period, date)}
          </Typography>
          <IconButton
            aria-label={period === 'Month' ? 'Mes siguiente' : 'Año siguiente'}
            onClick={() => onDateChange(moveUnit(period, date, 1))}
          >
            <ChevronRightIcon />
          </IconButton>
        </Box>
      )}
    </Box>
  )
}
