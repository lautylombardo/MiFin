import Box from '@mui/material/Box'
import { formatMoney } from '../../utils/money.ts'
import { formatMonth } from '../../utils/month.ts'
import type { MonthTotals } from './summaryApi.ts'

/** The data of the chart for screen readers. It is not visible. */
export function EvolutionTable({ evolution }: { evolution: MonthTotals[] }) {
  return (
    <Box
      sx={{
        position: 'absolute',
        width: '1px',
        height: '1px',
        overflow: 'hidden',
        clipPath: 'inset(50%)',
        whiteSpace: 'nowrap',
      }}
    >
      <table aria-label="Ingresos y gastos de los últimos 6 meses">
        <thead>
          <tr>
            <th scope="col">Mes</th>
            <th scope="col">Ingresos</th>
            <th scope="col">Gastos</th>
          </tr>
        </thead>
        <tbody>
          {evolution.map(({ month, income, expenses }) => (
            <tr key={month}>
              <th scope="row">{formatMonth(month)}</th>
              <td>{formatMoney(income)}</td>
              <td>{formatMoney(expenses)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </Box>
  )
}
