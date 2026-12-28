import MenuIcon from '@mui/icons-material/Menu'
import AppBar from '@mui/material/AppBar'
import Box from '@mui/material/Box'
import Drawer from '@mui/material/Drawer'
import IconButton from '@mui/material/IconButton'
import Toolbar from '@mui/material/Toolbar'
import Typography from '@mui/material/Typography'
import { useTheme } from '@mui/material/styles'
import useMediaQuery from '@mui/material/useMediaQuery'
import { useState } from 'react'
import { Outlet } from 'react-router'
import { LogoutButton } from '../features/auth/LogoutButton.tsx'
import { NavigationList } from './NavigationList.tsx'

const SIDEBAR_WIDTH = 240

/** Shared structure of the private pages: a header, and the navigation in a sidebar (DEC-023). */
export function AppLayout() {
  const theme = useTheme()
  const isDesktop = useMediaQuery(theme.breakpoints.up('md'))
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const closeMenu = () => setIsMenuOpen(false)

  return (
    <>
      {/* On desktop, the header stays above the sidebar. On small screens, the menu covers it. */}
      <AppBar position="sticky" sx={{ zIndex: { md: theme.zIndex.drawer + 1 } }}>
        {/* Same horizontal padding as the navigation items, so the name lines up with them. */}
        <Toolbar disableGutters sx={{ px: 2 }}>
          {!isDesktop && (
            <IconButton
              color="inherit"
              edge="start"
              aria-label="Abrir menú de navegación"
              onClick={() => setIsMenuOpen(true)}
              sx={{ mr: 1 }}
            >
              <MenuIcon />
            </IconButton>
          )}
          <Typography variant="h6" component="span" sx={{ flexGrow: 1 }}>
            mifin
          </Typography>
          <LogoutButton />
        </Toolbar>
      </AppBar>
      <Box sx={{ display: 'flex' }}>
        {isDesktop ? (
          <Drawer
            variant="permanent"
            sx={{ width: SIDEBAR_WIDTH, flexShrink: 0, '& .MuiDrawer-paper': { width: SIDEBAR_WIDTH } }}
          >
            {/* Space for the header. */}
            <Toolbar />
            <NavigationList />
          </Drawer>
        ) : (
          <Drawer
            open={isMenuOpen}
            onClose={closeMenu}
            slotProps={{ paper: { sx: { width: SIDEBAR_WIDTH } } }}
          >
            <NavigationList onNavigate={closeMenu} />
          </Drawer>
        )}
        <Box component="main" sx={{ flexGrow: 1, minWidth: 0 }}>
          <Outlet />
        </Box>
      </Box>
    </>
  )
}
