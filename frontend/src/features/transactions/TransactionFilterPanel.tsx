import Box from '@mui/material/Box'
import MenuItem from '@mui/material/MenuItem'
import Paper from '@mui/material/Paper'
import TextField from '@mui/material/TextField'
import type { Category } from '../categories/categoryApi.ts'
import { byName, getCategoryLabel } from '../categories/categoryText.ts'
import { useCategories } from '../categories/useCategories.ts'
import { getValueSx } from './fieldStyles.ts'
import { ALL, NO_CATEGORY, type TransactionFilters } from './transactionFilters.ts'

interface TransactionFilterPanelProps {
  filters: TransactionFilters
  onChange: (changes: Partial<TransactionFilters>) => void
}

export function TransactionFilterPanel({ filters, onChange }: TransactionFilterPanelProps) {
  const { data: categories = [], isError } = useCategories()
  const { type, category, from, to } = filters
  const isRangeInvalid = Boolean(from && to && from > to)

  const changeType = (newType: TransactionFilters['type']) => {
    const selected = categories.find(({ id }) => id === category)
    const isIncompatible = selected && newType !== ALL && selected.type !== newType

    onChange({ type: newType, ...(isIncompatible && { category: ALL }) })
  }

  const options = categories
    .filter((option) => type === ALL || option.type === type)
    .toSorted(byName)

  // Two categories can have the same name if their type is different (BR-018).
  const getOptionLabel = (option: Category) => {
    const isRepeated = options.some(
      ({ id, name }) => id !== option.id && name.toLowerCase() === option.name.toLowerCase(),
    )
    const suffix = option.type === 'Income' ? ' (ingreso)' : ' (gasto)'

    return getCategoryLabel(option) + (isRepeated ? suffix : '')
  }

  return (
    <Paper variant="outlined" sx={{ p: 2, mb: 2 }}>
      <Box
        sx={{
          display: 'grid',
          gap: 2,
          gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', lg: 'repeat(4, 1fr)' },
        }}
      >
        <TextField
          select
          id="filter-type"
          label="Tipo"
          size="small"
          value={type}
          sx={getValueSx(type !== ALL)}
          onChange={(event) => changeType(event.target.value as TransactionFilters['type'])}
        >
          <MenuItem value={ALL}>Todos</MenuItem>
          <MenuItem value="Expense">Gastos</MenuItem>
          <MenuItem value="Income">Ingresos</MenuItem>
        </TextField>
        <TextField
          select
          id="filter-category"
          label="Categoría"
          size="small"
          value={category}
          sx={getValueSx(category !== ALL)}
          onChange={(event) => onChange({ category: event.target.value })}
          helperText={isError && 'No se pudieron cargar las categorías.'}
        >
          <MenuItem value={ALL}>Todas</MenuItem>
          <MenuItem value={NO_CATEGORY}>Sin categoría</MenuItem>
          {options.map((option) => (
            <MenuItem key={option.id} value={option.id}>
              {getOptionLabel(option)}
            </MenuItem>
          ))}
        </TextField>
        <TextField
          type="date"
          id="filter-from"
          label="Desde"
          size="small"
          value={from}
          sx={getValueSx(from !== '')}
          onChange={(event) => onChange({ from: event.target.value })}
          slotProps={{ htmlInput: { max: '9999-12-31' }, inputLabel: { shrink: true } }}
        />
        <TextField
          type="date"
          id="filter-to"
          label="Hasta"
          size="small"
          value={to}
          sx={getValueSx(to !== '')}
          onChange={(event) => onChange({ to: event.target.value })}
          error={isRangeInvalid}
          helperText={isRangeInvalid && 'Tiene que ser igual o posterior a “Desde”.'}
          slotProps={{ htmlInput: { max: '9999-12-31' }, inputLabel: { shrink: true } }}
        />
      </Box>
    </Paper>
  )
}
