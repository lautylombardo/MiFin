import LogoutIcon from '@mui/icons-material/Logout'
import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import Snackbar from '@mui/material/Snackbar'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { logout } from './authApi.ts'
import { endSession } from './session.ts'

export function LogoutButton() {
  const queryClient = useQueryClient()
  const { mutate, reset, isPending, isError } = useMutation({
    mutationFn: logout,
    onSuccess: () => endSession(queryClient, true),
  })

  return (
    <>
      <Button
        color="inherit"
        startIcon={<LogoutIcon />}
        loading={isPending}
        loadingPosition="start"
        onClick={() => mutate()}
      >
        Cerrar sesión
      </Button>
      {/* The user stays: without a response, the cookie may still be valid. */}
      <Snackbar open={isError} anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}>
        <Alert severity="error" variant="filled" onClose={() => reset()}>
          No se pudo cerrar la sesión y es posible que siga abierta. Volvé a intentar.
        </Alert>
      </Snackbar>
    </>
  )
}
