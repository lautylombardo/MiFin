import Box from '@mui/material/Box'
import { formatMoney } from '../../utils/money.ts'
import { formatUnit, type DateUnit } from '../../utils/dateUnit.ts'
import type { UnitTotals } from './summaryApi.ts'

interface EvolutionTableProps {
  title: string
  unit: DateUnit
  evolution: UnitTotals[]
}

/** The data of the chart for screen readers. It is not visible. */
export function EvolutionTable({ title, unit, evolution }: EvolutionTableProps) {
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
      <table aria-label={`Ingresos y gastos: ${title}`}>
        <thead>
          <tr>
            <th scope="col">Período</th>
            <th scope="col">Ingresos</th>
            <th scope="col">Gastos</th>
          </tr>
        </thead>
        <tbody>
          {evolution.map(({ from, income, expenses }) => (
            <tr key={from}>
              <th scope="row">{formatUnit(unit, from)}</th>
              <td>{formatMoney(income)}</td>
              <td>{formatMoney(expenses)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </Box>
  )
}
