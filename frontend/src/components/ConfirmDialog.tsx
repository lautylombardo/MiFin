import Button from '@mui/material/Button'
import DialogContentText from '@mui/material/DialogContentText'
import { useId, type ReactNode } from 'react'
import { BaseDialog } from './BaseDialog.tsx'

interface ConfirmDialogProps {
  title: string
  children: ReactNode
  isPending: boolean
  onConfirm: () => void
  onCancel: () => void
}

/** Render it only while the confirmation is needed. */
export function ConfirmDialog({ title, children, isPending, onConfirm, onCancel }: ConfirmDialogProps) {
  const descriptionId = useId()

  return (
    <BaseDialog
      title={title}
      isPending={isPending}
      onClose={onCancel}
      descriptionId={descriptionId}
      actions={
        <>
          <Button size="large" onClick={onCancel} disabled={isPending}>
            Cancelar
          </Button>
          <Button size="large" variant="contained" onClick={onConfirm} loading={isPending} autoFocus>
            Confirmar
          </Button>
        </>
      }
    >
      <DialogContentText id={descriptionId}>{children}</DialogContentText>
    </BaseDialog>
  )
}
