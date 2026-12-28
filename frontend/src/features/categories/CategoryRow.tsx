import EditOutlinedIcon from '@mui/icons-material/EditOutlined'
import ArchiveOutlinedIcon from '@mui/icons-material/ArchiveOutlined'
import UnarchiveOutlinedIcon from '@mui/icons-material/UnarchiveOutlined'
import IconButton from '@mui/material/IconButton'
import ListItem from '@mui/material/ListItem'
import Tooltip from '@mui/material/Tooltip'
import Typography from '@mui/material/Typography'
import type { Category } from './categoryApi.ts'

export interface CategoryActions {
  /** Category whose state is being saved. */
  pendingId?: string
  onRename: (category: Category) => void
  onDeactivate: (category: Category) => void
  onReactivate: (category: Category) => void
}

interface CategoryRowProps extends CategoryActions {
  category: Category
}

export function CategoryRow({
  category,
  pendingId,
  onRename,
  onDeactivate,
  onReactivate,
}: CategoryRowProps) {
  const { name, isActive } = category

  return (
    <ListItem sx={{ gap: 0.5, '&:hover': { bgcolor: 'action.hover' } }}>
      <Typography
        component="span"
        color={isActive ? undefined : 'textSecondary'}
        sx={{ flexGrow: 1, minWidth: 0, overflowWrap: 'anywhere' }}
      >
        {name}
      </Typography>
      <Tooltip title="Renombrar">
        <IconButton size="small" aria-label={`Renombrar ${name}`} onClick={() => onRename(category)}>
          <EditOutlinedIcon fontSize="small" />
        </IconButton>
      </Tooltip>
      <Tooltip title={isActive ? 'Desactivar' : 'Reactivar'}>
        <span>
          <IconButton
            size="small"
            aria-label={`${isActive ? 'Desactivar' : 'Reactivar'} ${name}`}
            loading={pendingId === category.id}
            onClick={() => (isActive ? onDeactivate : onReactivate)(category)}
          >
            {isActive ? (
              <ArchiveOutlinedIcon fontSize="small" />
            ) : (
              <UnarchiveOutlinedIcon fontSize="small" />
            )}
          </IconButton>
        </span>
      </Tooltip>
    </ListItem>
  )
}
