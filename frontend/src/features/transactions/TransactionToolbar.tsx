import FilterListIcon from '@mui/icons-material/FilterList'
import SearchIcon from '@mui/icons-material/Search'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import InputAdornment from '@mui/material/InputAdornment'
import MenuItem from '@mui/material/MenuItem'
import TextField from '@mui/material/TextField'
import { getValueSx } from './fieldStyles.ts'
import { DEFAULT_ORDER, orderOptions, type TransactionOrder } from './transactionOrder.ts'

interface TransactionToolbarProps {
  search: string
  onSearchChange: (search: string) => void
  filterCount: number
  isPanelOpen: boolean
  onTogglePanel: () => void
  order: TransactionOrder
  onOrderChange: (order: TransactionOrder) => void
}

export function TransactionToolbar({
  search,
  onSearchChange,
  filterCount,
  isPanelOpen,
  onTogglePanel,
  order,
  onOrderChange,
}: TransactionToolbarProps) {
  return (
    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.5, mb: 2 }}>
      <TextField
        type="search"
        size="small"
        placeholder="Buscar por descripción"
        value={search}
        onChange={(event) => onSearchChange(event.target.value)}
        slotProps={{
          htmlInput: { 'aria-label': 'Buscar por descripción' },
          input: {
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon fontSize="small" />
              </InputAdornment>
            ),
          },
        }}
        // Same gray as the other fields. MUI makes placeholders lighter with an opacity.
        sx={{
          flexGrow: 1,
          flexBasis: { xs: '100%', sm: 0 },
          '& .MuiInputBase-input::placeholder': { color: 'text.secondary', opacity: 1 },
        }}
      />
      <Button
        variant="outlined"
        startIcon={<FilterListIcon />}
        aria-expanded={isPanelOpen}
        onClick={onTogglePanel}
      >
        {filterCount > 0 ? `Filtros (${filterCount})` : 'Filtros'}
      </Button>
      <TextField
        select
        id="transaction-order"
        label="Ordenar por"
        size="small"
        value={order}
        onChange={(event) => onOrderChange(event.target.value as TransactionOrder)}
        sx={{
          flexGrow: { xs: 1, sm: 0 },
          minWidth: { xs: 140, sm: 180 },
          ...getValueSx(order !== DEFAULT_ORDER),
        }}
      >
        {orderOptions.map(({ value, label }) => (
          <MenuItem key={value} value={value}>
            {label}
          </MenuItem>
        ))}
      </TextField>
    </Box>
  )
}
