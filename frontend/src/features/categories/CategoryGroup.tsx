import ArrowDownwardIcon from '@mui/icons-material/ArrowDownward'
import ArrowUpwardIcon from '@mui/icons-material/ArrowUpward'
import CategoryOutlinedIcon from '@mui/icons-material/CategoryOutlined'
import ExpandMoreIcon from '@mui/icons-material/ExpandMore'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Collapse from '@mui/material/Collapse'
import Divider from '@mui/material/Divider'
import List from '@mui/material/List'
import Paper from '@mui/material/Paper'
import Typography from '@mui/material/Typography'
import { useState } from 'react'
import type { Category, TransactionType } from './categoryApi.ts'
import { CategoryRow, type CategoryActions } from './CategoryRow.tsx'

interface CategoryGroupProps extends CategoryActions {
  type: TransactionType
  title: string
  categories: Category[]
}

const appearance = {
  Expense: { color: 'error.main', Icon: ArrowDownwardIcon },
  Income: { color: 'success.main', Icon: ArrowUpwardIcon },
}

const byName = (a: Category, b: Category) => a.name.localeCompare(b.name, 'es')

export function CategoryGroup({ type, title, categories, ...actions }: CategoryGroupProps) {
  const [showInactive, setShowInactive] = useState(false)
  const { color, Icon } = appearance[type]
  const sorted = categories.toSorted(byName)
  const active = sorted.filter(({ isActive }) => isActive)
  const inactive = sorted.filter(({ isActive }) => !isActive)

  return (
    <Paper variant="outlined" sx={{ overflow: 'hidden' }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, px: 2, py: 1.5 }}>
        <Icon fontSize="small" sx={{ color }} />
        <Typography component="h2" variant="subtitle1" sx={{ fontWeight: 600, flexGrow: 1 }}>
          {title}
        </Typography>
        <Typography color="textSecondary">{active.length}</Typography>
      </Box>
      <Divider />
      {active.length > 0 ? (
        <List aria-label={title}>
          {active.map((category) => (
            <CategoryRow key={category.id} category={category} {...actions} />
          ))}
        </List>
      ) : (
        <Box sx={{ py: 4, textAlign: 'center', color: 'text.secondary' }}>
          <CategoryOutlinedIcon sx={{ fontSize: 36, opacity: 0.4 }} />
          <Typography variant="body2">
            {inactive.length > 0 ? 'Sin categorías activas' : 'Sin categorías'}
          </Typography>
        </Box>
      )}
      {inactive.length > 0 && (
        <>
          <Divider />
          <Button
            fullWidth
            color="inherit"
            aria-expanded={showInactive}
            onClick={() => setShowInactive((isShown) => !isShown)}
            endIcon={
              <ExpandMoreIcon
                sx={{ transform: showInactive ? 'rotate(180deg)' : 'none', transition: '0.2s' }}
              />
            }
            sx={{
              justifyContent: 'space-between',
              px: 2,
              borderRadius: 0,
              color: 'text.secondary',
              textTransform: 'none',
            }}
          >
            Desactivadas ({inactive.length})
          </Button>
          <Collapse in={showInactive} unmountOnExit>
            <List disablePadding aria-label={`${title}: desactivadas`} sx={{ pb: 1 }}>
              {inactive.map((category) => (
                <CategoryRow key={category.id} category={category} {...actions} />
              ))}
            </List>
          </Collapse>
        </>
      )}
    </Paper>
  )
}
