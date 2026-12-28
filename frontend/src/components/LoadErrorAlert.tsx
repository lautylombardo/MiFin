import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'

/** For data that could not be loaded, with a button to try again. */
export function LoadErrorAlert({ onRetry }: { onRetry: () => void }) {
  return (
    <Alert
      severity="error"
      action={
        <Button color="inherit" size="small" onClick={onRetry}>
          Reintentar
        </Button>
      }
    >
      No se pudo conectar con el servidor.
    </Alert>
  )
}
