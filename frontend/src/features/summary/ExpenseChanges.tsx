import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import { formatMoney, formatSignedMoney } from '../../utils/money.ts'
import { describePrevious } from './comparisonText.ts'
import type { ExpenseChange, Period, Summary } from './summaryApi.ts'
import { SummarySection } from './SummarySection.tsx'

const MAX_CHANGES = 3

const getDifference = ({ amount, previousAmount }: ExpenseChange) => amount - previousAmount

function ChangeList({ title, changes }: { title: string; changes: ExpenseChange[] }) {
  return (
    <div>
      <Typography variant="body2" color="textSecondary" sx={{ mb: 1 }}>
        {title}
      </Typography>
      {changes.length === 0 && <Typography variant="body2">Ninguna categoría</Typography>}
      <Box
        component="ul"
        aria-label={title}
        sx={{ display: 'grid', gap: 1, m: 0, p: 0, listStyle: 'none' }}
      >
        {changes.map((change) => (
          <Box
            component="li"
            key={change.category?.id ?? 'none'}
            sx={{ display: 'flex', flexWrap: 'wrap', columnGap: 1.5 }}
          >
            <Typography variant="body2" sx={{ overflowWrap: 'anywhere' }}>
              {change.category?.name ?? 'Sin categoría'}
            </Typography>
            <Typography variant="body2" sx={{ ml: 'auto' }}>
              {formatSignedMoney(getDifference(change))}
            </Typography>
          </Box>
        ))}
      </Box>
    </div>
  )
}

export function ExpenseChanges({ period, summary }: { period: Period; summary?: Summary }) {
  const comparison = summary?.comparison

  return (
    <SummarySection title="Qué cambió" isLoading={!summary} minHeight={200}>
      {summary && !comparison && (
        <Typography color="textSecondary">Este período todavía no empezó.</Typography>
      )}
      {summary && comparison && (
        <Details period={period} summary={{ ...summary, comparison }} />
      )}
    </SummarySection>
  )
}

function Details({
  period,
  summary,
}: {
  period: Period
  summary: Summary & { comparison: NonNullable<Summary['comparison']> }
}) {
  const { expenses, previousExpenses, expenseChanges } = summary.comparison
  const previous = describePrevious(period, summary)
  const difference = expenses - previousExpenses

  if (previousExpenses === 0) {
    return (
      <Typography color="textSecondary">
        {`No hay gastos ${previous} para comparar.`}
      </Typography>
    )
  }

  return (
    <>
      <Typography sx={{ mb: 2 }}>
        {difference === 0
          ? `Gastaste lo mismo que ${previous}.`
          : `Gastaste ${formatMoney(Math.abs(difference))} ${difference > 0 ? 'más' : 'menos'} que ${previous}.`}
      </Typography>
      {expenseChanges.length > 0 && (
        <Box
          sx={{
            display: 'grid',
            columnGap: 6,
            rowGap: 2,
            gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
          }}
        >
          <ChangeList
            title="Gastaste más en"
            changes={expenseChanges.filter((change) => getDifference(change) > 0).slice(0, MAX_CHANGES)}
          />
          <ChangeList
            title="Gastaste menos en"
            changes={expenseChanges
              .filter((change) => getDifference(change) < 0)
              .slice(-MAX_CHANGES)
              .toReversed()}
          />
        </Box>
      )}
    </>
  )
}
