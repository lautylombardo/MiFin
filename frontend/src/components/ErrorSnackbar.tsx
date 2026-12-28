import Alert from '@mui/material/Alert'
import Snackbar from '@mui/material/Snackbar'
import type { ReactNode } from 'react'

interface ErrorSnackbarProps {
  open: boolean
  onClose: () => void
  children: ReactNode
}

/** It stays until the user closes it or tries again. */
export function ErrorSnackbar({ open, onClose, children }: ErrorSnackbarProps) {
  return (
    <Snackbar open={open} anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}>
      <Alert severity="error" variant="filled" onClose={onClose}>
        {children}
      </Alert>
    </Snackbar>
  )
}
