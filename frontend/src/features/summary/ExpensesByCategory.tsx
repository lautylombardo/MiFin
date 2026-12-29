import Box from '@mui/material/Box'
import LinearProgress from '@mui/material/LinearProgress'
import Typography from '@mui/material/Typography'
import { formatMoney } from '../../utils/money.ts'
import type { Summary } from './summaryApi.ts'
import { SummarySection } from './SummarySection.tsx'

const percentFormat = new Intl.NumberFormat('es-AR', { style: 'percent' })

const formatShare = (share: number): string =>
  share < 0.01 ? `< ${percentFormat.format(0.01)}` : percentFormat.format(share)

export function ExpensesByCategory({ summary }: { summary?: Summary }) {
  return (
    <SummarySection title="Gastos por categoría" isLoading={!summary}>
      {summary?.expensesByCategory.length === 0 && (
        <Typography color="textSecondary" sx={{ py: 8, textAlign: 'center' }}>
          Sin gastos en este período
        </Typography>
      )}
      <Box component="ul" sx={{ display: 'grid', gap: 2, m: 0, p: 0, listStyle: 'none' }}>
        {summary?.expensesByCategory.map(({ category, amount }) => {
          const share = amount / summary.expenses

          return (
            <li key={category?.id ?? 'none'}>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', columnGap: 1.5, mb: 0.5 }}>
                <Typography variant="body2" sx={{ overflowWrap: 'anywhere' }}>
                  {category?.name ?? 'Sin categoría'}
                </Typography>
                <Typography variant="body2" sx={{ ml: 'auto' }}>
                  {formatMoney(amount)}
                </Typography>
                <Typography
                  variant="body2"
                  color="textSecondary"
                  sx={{ minWidth: 40, textAlign: 'right' }}
                >
                  {formatShare(share)}
                </Typography>
              </Box>
              <LinearProgress
                aria-hidden
                variant="determinate"
                value={share * 100}
                sx={{ height: 8, borderRadius: 1, bgcolor: 'action.selected' }}
              />
            </li>
          )
        })}
      </Box>
    </SummarySection>
  )
}
