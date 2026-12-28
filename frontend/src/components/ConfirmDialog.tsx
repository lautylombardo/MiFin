import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogContentText from '@mui/material/DialogContentText'
import DialogTitle from '@mui/material/DialogTitle'
import { useId, type ReactNode } from 'react'

interface ConfirmDialogProps {
  title: string
  children: ReactNode
  isPending: boolean
  onConfirm: () => void
  onCancel: () => void
}

/** Render it only while the confirmation is needed. */
export function ConfirmDialog({ title, children, isPending, onConfirm, onCancel }: ConfirmDialogProps) {
  const titleId = useId()
  const descriptionId = useId()

  return (
    <Dialog
      open
      fullWidth
      maxWidth="xs"
      slotProps={{ paper: { sx: { p: 2, textAlign: 'center' } } }}
      onClose={isPending ? undefined : onCancel}
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
    >
      <DialogTitle id={titleId} variant="h5">{title}</DialogTitle>
      <DialogContent>
        <DialogContentText id={descriptionId}>{children}</DialogContentText>
      </DialogContent>
      <DialogActions sx={{ justifyContent: 'center', gap: 1 }}>
        <Button size="large" onClick={onCancel} disabled={isPending}>
          Cancelar
        </Button>
        <Button size="large" variant="contained" onClick={onConfirm} loading={isPending} autoFocus>
          Confirmar
        </Button>
      </DialogActions>
    </Dialog>
  )
}
