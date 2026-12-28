import Box from '@mui/material/Box'
import List from '@mui/material/List'
import ListItem from '@mui/material/ListItem'
import ListItemButton from '@mui/material/ListItemButton'
import ListItemIcon from '@mui/material/ListItemIcon'
import ListItemText from '@mui/material/ListItemText'
import { NavLink } from 'react-router'
import { navigationItems } from './navigationItems.ts'

interface NavigationListProps {
  onNavigate?: () => void
}

/** Vertical navigation, for the sidebar and the mobile menu. */
export function NavigationList({ onNavigate }: NavigationListProps) {
  return (
    <Box component="nav" aria-label="Principal">
      <List>
        {navigationItems.map(({ label, path, Icon }) => (
          <ListItem key={path} disablePadding>
            {/* NavLink adds the "active" class and aria-current to the current page. */}
            <ListItemButton
              component={NavLink}
              to={path}
              end={path === '/'}
              onClick={onNavigate}
              sx={{
                '&.active': { bgcolor: 'action.selected', color: 'primary.main' },
                '&.active .MuiListItemIcon-root': { color: 'inherit' },
              }}
            >
              <ListItemIcon sx={{ minWidth: 40 }}>
                <Icon />
              </ListItemIcon>
              <ListItemText primary={label} />
            </ListItemButton>
          </ListItem>
        ))}
      </List>
    </Box>
  )
}
