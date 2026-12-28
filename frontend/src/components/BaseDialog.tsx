import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import { useId, type ReactNode, type SubmitEventHandler } from 'react'

interface BaseDialogProps {
  title: string
  children: ReactNode
  /** Buttons at the bottom. */
  actions: ReactNode
  isPending: boolean
  onClose: () => void
  /** With it, the content is a form. */
  onSubmit?: SubmitEventHandler<HTMLFormElement>
  descriptionId?: string
}

/** Render it only while the dialog is needed. */
export function BaseDialog({
  title,
  children,
  actions,
  isPending,
  onClose,
  onSubmit,
  descriptionId,
}: BaseDialogProps) {
  const titleId = useId()

  const content = (
    <>
      <DialogTitle id={titleId} variant="h5">
        {title}
      </DialogTitle>
      <DialogContent>{children}</DialogContent>
      <DialogActions sx={{ justifyContent: 'center', gap: 1 }}>{actions}</DialogActions>
    </>
  )

  return (
    <Dialog
      open
      fullWidth
      maxWidth="xs"
      slotProps={{ paper: { sx: { p: 2, textAlign: 'center' } } }}
      onClose={isPending ? undefined : onClose}
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
    >
      {onSubmit ? (
        <form onSubmit={onSubmit} noValidate>
          {content}
        </form>
      ) : (
        content
      )}
    </Dialog>
  )
}
