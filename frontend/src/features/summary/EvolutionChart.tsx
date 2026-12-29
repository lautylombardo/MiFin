import Box from '@mui/material/Box'
import { useTheme } from '@mui/material/styles'
import Typography from '@mui/material/Typography'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { formatCompactNumber, formatMoney } from '../../utils/money.ts'
import { formatShortUnit, formatUnit } from '../../utils/dateUnit.ts'
import { EvolutionTable } from './EvolutionTable.tsx'
import type { Period, Summary, UnitTotals } from './summaryApi.ts'
import { SummarySection } from './SummarySection.tsx'

const hasTransactions = ({ income, expenses }: UnitTotals) => income > 0 || expenses > 0

const titles: Record<Period, string> = {
  Month: 'Últimos 6 meses',
  Year: 'Últimos 5 años',
  Range: 'Evolución',
}

interface EvolutionChartProps {
  period: Period
  summary?: Summary
}

/** Income is always on the left, so the bars do not depend only on the color. */
export function EvolutionChart({ period, summary }: EvolutionChartProps) {
  const { palette, shape } = useTheme()
  const series = [
    { key: 'income', name: 'Ingresos', color: palette.success.main },
    { key: 'expenses', name: 'Gastos', color: palette.error.main },
  ]
  const axis = { tickLine: false, tick: { fill: palette.text.secondary, fontSize: 12 } }

  return (
    <SummarySection title={titles[period]} isLoading={!summary}>
      {summary && !summary.evolution.some(hasTransactions) && (
        <Typography color="textSecondary" sx={{ py: 8, textAlign: 'center' }}>
          Sin movimientos para mostrar
        </Typography>
      )}
      {summary?.evolution.some(hasTransactions) && (
        <>
          <Box aria-hidden>
            <Box sx={{ display: 'flex', gap: 2, mb: 1 }}>
              {series.map(({ key, name, color }) => (
                <Box key={key} sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                  <Box sx={{ width: 10, height: 10, borderRadius: '2px', bgcolor: color }} />
                  <Typography variant="body2" color="textSecondary">
                    {name}
                  </Typography>
                </Box>
              ))}
            </Box>
            <ResponsiveContainer width="100%" height={230}>
              <BarChart
                data={summary.evolution}
                barGap={2}
                margin={{ top: 8, right: 0, bottom: 0, left: 0 }}
                accessibilityLayer={false}
              >
                <CartesianGrid vertical={false} stroke={palette.divider} />
                <XAxis
                  {...axis}
                  dataKey="from"
                  tickFormatter={(from) => formatShortUnit(summary.evolutionUnit, from)}
                  axisLine={{ stroke: palette.divider }}
                />
                <YAxis {...axis} width="auto" axisLine={false} tickFormatter={formatCompactNumber} />
                <Tooltip
                  separator=": "
                  itemSorter={({ dataKey }) => (dataKey === 'income' ? 0 : 1)}
                  formatter={(value) => formatMoney(Number(value))}
                  labelFormatter={(from) => formatUnit(summary.evolutionUnit, String(from))}
                  cursor={{ fill: palette.action.hover, stroke: 'none' }}
                  contentStyle={{ borderRadius: shape.borderRadius, borderColor: palette.divider }}
                  itemStyle={{ color: palette.text.primary }}
                />
                {series.map(({ key, name, color }) => (
                  <Bar
                    key={key}
                    dataKey={key}
                    name={name}
                    fill={color}
                    maxBarSize={24}
                    radius={[4, 4, 0, 0]}
                  />
                ))}
              </BarChart>
            </ResponsiveContainer>
          </Box>
          <EvolutionTable
            title={titles[period]}
            unit={summary.evolutionUnit}
            evolution={summary.evolution}
          />
        </>
      )}
    </SummarySection>
  )
}
