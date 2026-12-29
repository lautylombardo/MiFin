import { esES } from '@mui/material/locale'
import { createTheme } from '@mui/material/styles'

/** Styles shared by the whole application. The ones of a single screen stay in its component. */
export const theme = createTheme(
  {
    palette: {
      primary: { main: '#00695c' },
      success: { main: '#2e7d32' },
      error: { main: '#d32f2f' },
    },

    shape: { borderRadius: 4 },

    typography: {
      // System fonts, so no font files need to be downloaded.
      fontFamily: 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
    },

    components: {
      MuiPaper: {
        styleOverrides: {
          // Rows with a background must not cover the rounded corners.
          outlined: { overflow: 'hidden' },
        },
      },
      MuiDialog: {
        styleOverrides: {
          paper: ({ theme }) => ({ padding: theme.spacing(2), textAlign: 'center' }),
        },
      },
      MuiDialogTitle: {
        defaultProps: { variant: 'h5' },
      },
      MuiDialogActions: {
        styleOverrides: {
          root: ({ theme }) => ({ justifyContent: 'center', gap: theme.spacing(1) }),
        },
      },
    },
  },
  esES,
)
