import ArrowDownwardIcon from '@mui/icons-material/ArrowDownward'
import ArrowUpwardIcon from '@mui/icons-material/ArrowUpward'
import DragHandleIcon from '@mui/icons-material/DragHandle'
import Box from '@mui/material/Box'
import { useState } from 'react'
import { AmountCard } from '../../components/AmountCard.tsx'
import { LoadErrorAlert } from '../../components/LoadErrorAlert.tsx'
import { formatMoney, formatSignedMoney } from '../../utils/money.ts'
import { getCurrentMonth } from '../../utils/month.ts'
import { EvolutionChart } from './EvolutionChart.tsx'
import { ExpensesByCategory } from './ExpensesByCategory.tsx'
import { MonthSelector } from './MonthSelector.tsx'
import { useSummary } from './useSummary.ts'

export function MonthlySummary() {
  const [month, setMonth] = useState(getCurrentMonth)
  const { data: summary, isFetching, refetch } = useSummary(month)

  return (
    <>
      <MonthSelector month={month} onChange={setMonth} />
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
            <EvolutionChart summary={summary} />
          </Box>
        </>
      )}
    </>
  )
}
