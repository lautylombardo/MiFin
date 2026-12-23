import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { logout } from './authApi.ts'
import { endSession } from './session.ts'

export function LogoutButton() {
  const queryClient = useQueryClient()
  const { mutate, isPending, isError } = useMutation({
    mutationFn: logout,
    onSuccess: () => endSession(queryClient, true),
  })

  return (
    <>
      {/* The user stays: without a response, the cookie may still be valid. */}
      {isError && (
        <Alert severity="error" sx={{ mb: 2 }}>
          No se pudo cerrar la sesión y es posible que siga abierta. Volvé a intentar.
        </Alert>
      )}
      <Button variant="outlined" loading={isPending} onClick={() => mutate()}>
        Cerrar sesión
      </Button>
    </>
  )
}
