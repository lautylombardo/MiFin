import { esES } from '@mui/material/locale'
import { createTheme } from '@mui/material/styles'

export const theme = createTheme(
  {
    palette: {
      primary: { main: '#00695c' },
    },
    typography: {
      // System fonts, so no font files need to be downloaded.
      fontFamily: 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
    },
  },
  esES,
)
