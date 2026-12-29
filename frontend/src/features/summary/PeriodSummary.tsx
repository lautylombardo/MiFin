import ArrowDownwardIcon from '@mui/icons-material/ArrowDownward'
import ArrowUpwardIcon from '@mui/icons-material/ArrowUpward'
import DragHandleIcon from '@mui/icons-material/DragHandle'
import Box from '@mui/material/Box'
import { useState } from 'react'
import { AmountCard } from '../../components/AmountCard.tsx'
import { LoadErrorAlert } from '../../components/LoadErrorAlert.tsx'
import { formatMoney, formatSignedMoney } from '../../utils/money.ts'
import { getToday } from '../../utils/date.ts'
import { getUnitStart, moveUnit, preferToday } from '../../utils/dateUnit.ts'
import { getRangeErrors, type DateRange } from './dateRange.ts'
import { EvolutionChart } from './EvolutionChart.tsx'
import { ExpensesByCategory } from './ExpensesByCategory.tsx'
import { PeriodSelector } from './PeriodSelector.tsx'
import type { Period } from './summaryApi.ts'
import { useSummary } from './useSummary.ts'

const getLastWeek = (): DateRange => ({ from: moveUnit('Day', getToday(), -6), to: getToday() })

export function PeriodSummary() {
  const [period, setPeriod] = useState<Period>('Month')
  const [date, setDate] = useState(getToday)
  const [range, setRange] = useState(getLastWeek)
  // While a date is being typed, the page keeps showing the last valid range.
  const [validRange, setValidRange] = useState(range)
  const {
    data: summary,
    isFetching,
    refetch,
  } = useSummary(
    period === 'Range'
      ? { period, ...validRange }
      : { period, date: getUnitStart(period, date) },
  )

  const changeRange = (newRange: DateRange) => {
    setRange(newRange)

    if (Object.keys(getRangeErrors(newRange)).length === 0) {
      setValidRange(newRange)
    }
  }

  return (
    <>
      <PeriodSelector
        period={period}
        date={date}
        range={range}
        onPeriodChange={setPeriod}
        onDateChange={(newDate) => period !== 'Range' && setDate(preferToday(period, newDate))}
        onRangeChange={changeRange}
      />
      {!summary && !isFetching ? (
        <LoadErrorAlert onRetry={() => refetch()} />
      ) : (
        <>
          <Box
            sx={{
              display: 'grid',
              gap: 2,
              gridTemplateColumns: { xs: '1fr', sm: 'repeat(3, 1fr)' },
            }}
          >
            <AmountCard
              label="Ingresos"
              icon={<ArrowUpwardIcon fontSize="small" sx={{ color: 'success.main' }} />}
              value={summary && formatMoney(summary.income)}
            />
            <AmountCard
              label="Gastos"
              icon={<ArrowDownwardIcon fontSize="small" sx={{ color: 'error.main' }} />}
              value={summary && formatMoney(summary.expenses)}
            />
            <AmountCard
              label="Balance"
              icon={<DragHandleIcon fontSize="small" sx={{ color: 'text.secondary' }} />}
              value={summary && formatSignedMoney(summary.balance)}
            />
          </Box>
          <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' } }}>
            <ExpensesByCategory summary={summary} />
            <EvolutionChart period={period} summary={summary} />
          </Box>
        </>
      )}
    </>
  )
}
