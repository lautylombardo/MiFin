import DeleteOutlinedIcon from '@mui/icons-material/DeleteOutlined'
import EditOutlinedIcon from '@mui/icons-material/EditOutlined'
import Box from '@mui/material/Box'
import IconButton from '@mui/material/IconButton'
import ListItem from '@mui/material/ListItem'
import ListItemText from '@mui/material/ListItemText'
import Tooltip from '@mui/material/Tooltip'
import Typography from '@mui/material/Typography'
import { formatDate } from '../../utils/date.ts'
import type { Transaction } from './transactionApi.ts'
import { formatSignedAmount, getTitle } from './transactionText.ts'

const twoLines = {
  display: '-webkit-box',
  WebkitBoxOrient: 'vertical',
  WebkitLineClamp: 2,
  overflow: 'hidden',
}

interface TransactionRowProps {
  transaction: Transaction
  onEdit: (transaction: Transaction) => void
  onDelete: (transaction: Transaction) => void
}

export function TransactionRow({ transaction, onEdit, onDelete }: TransactionRowProps) {
  const { type, category, transactionDate } = transaction
  const title = getTitle(transaction)

  return (
    <ListItem sx={{ gap: 2, '&:hover': { bgcolor: 'action.hover' } }}>
      <ListItemText
        primary={title}
        secondary={`${formatDate(transactionDate)} · ${category?.name ?? 'Sin categoría'}`}
        slotProps={{ primary: { sx: twoLines } }}
        sx={{ overflowWrap: 'anywhere' }}
      />
      <Box
        sx={{
          display: 'flex',
          flexDirection: { xs: 'column', sm: 'row' },
          alignItems: { xs: 'flex-end', sm: 'center' },
          columnGap: 1,
        }}
      >
        <Typography
          component="span"
          sx={{
            color: type === 'Income' ? 'success.main' : undefined,
            fontWeight: 500,
            whiteSpace: 'nowrap',
          }}
        >
          {formatSignedAmount(transaction)}
        </Typography>
        <Box sx={{ whiteSpace: 'nowrap' }}>
          <Tooltip title="Editar">
            <IconButton size="small" aria-label={`Editar ${title}`} onClick={() => onEdit(transaction)}>
              <EditOutlinedIcon fontSize="small" />
            </IconButton>
          </Tooltip>
          <Tooltip title="Eliminar">
            <IconButton
              size="small"
              aria-label={`Eliminar ${title}`}
              onClick={() => onDelete(transaction)}
            >
              <DeleteOutlinedIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        </Box>
      </Box>
    </ListItem>
  )
}
