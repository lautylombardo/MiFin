import Box from '@mui/material/Box'
import LinearProgress from '@mui/material/LinearProgress'
import Typography from '@mui/material/Typography'
import { formatMoney, formatPercent } from '../../utils/money.ts'
import type { Summary } from './summaryApi.ts'
import { SummarySection } from './SummarySection.tsx'

const VISIBLE_CATEGORIES = 5
// The visible categories, of 48px each, and the name of the next one to show that the list goes on.
const LIST_MAX_HEIGHT = 264

export function ExpensesByCategory({ summary }: { summary?: Summary }) {
  const isScrollable = (summary?.expensesByCategory.length ?? 0) > VISIBLE_CATEGORIES

  return (
    <SummarySection title="Gastos por categoría" isLoading={!summary}>
      {summary?.expensesByCategory.length === 0 && (
        <Typography color="textSecondary" sx={{ py: 8, textAlign: 'center' }}>
          Sin gastos en este período
        </Typography>
      )}
      <Box
        key={summary && `${summary.from}/${summary.to}`}
        component="ul"
        aria-label="Categorías con gastos"
        // Not every browser lets the keyboard reach a scrollable list on its own.
        tabIndex={isScrollable ? 0 : undefined}
        sx={{
          display: 'grid',
          gap: 2,
          m: 0,
          p: 0,
          listStyle: 'none',
          ...(isScrollable && {
            maxHeight: LIST_MAX_HEIGHT,
            overflowY: 'auto',
            pr: 1.5,
            scrollbarWidth: 'thin',
          }),
        }}
      >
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
                  {formatPercent(share)}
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
