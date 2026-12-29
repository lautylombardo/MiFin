import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import { formatDate } from '../../utils/date.ts'
import { formatMoney } from '../../utils/money.ts'
import { getTitle } from '../transactions/transactionText.ts'
import type { Summary } from './summaryApi.ts'
import { SummarySection } from './SummarySection.tsx'

export function LargestExpenses({ summary }: { summary?: Summary }) {
  if (summary?.largestExpenses.length === 0) {
    return null
  }

  return (
    <SummarySection title="Gastos más grandes" isLoading={!summary} minHeight={200}>
      <Box component="ul" sx={{ display: 'grid', gap: 1.5, m: 0, p: 0, listStyle: 'none' }}>
        {summary?.largestExpenses.map((expense) => (
          <Box
            component="li"
            key={expense.id}
            sx={{
              display: 'grid',
              columnGap: 1.5,
              gridTemplateColumns: { xs: '1fr auto', sm: '1fr 1fr minmax(130px, auto)' },
              overflowWrap: 'anywhere',
            }}
          >
            <Typography variant="body2">{getTitle(expense)}</Typography>
            <Typography
              variant="body2"
              color="textSecondary"
              sx={{ gridRow: { xs: 2, sm: 'auto' } }}
            >
              {formatDate(expense.transactionDate)} · {expense.category?.name ?? 'Sin categoría'}
            </Typography>
            <Typography variant="body2" sx={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
              {formatMoney(expense.amount)}
            </Typography>
          </Box>
        ))}
      </Box>
    </SummarySection>
  )
}
