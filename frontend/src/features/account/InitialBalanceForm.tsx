import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { CONNECTION_ERROR_MESSAGE } from '../../api/errorMessages.ts'
import { ConfirmDialog } from '../../components/ConfirmDialog.tsx'
import { FormTextField } from '../../components/FormTextField.tsx'
import { initialBalanceSchema } from './initialBalanceSchema.ts'
import { formatMoney, formatMoneyInput } from '../../utils/money.ts'
import { useUpdateInitialBalance } from './useAccount.ts'

const FIELD_ID = 'initial-balance'

interface InitialBalanceFormProps {
  initialBalance: number
  onClose: () => void
}

/** Looks like the balance in AccountDetails, so nothing moves when editing starts. */
export function InitialBalanceForm({ initialBalance, onClose }: InitialBalanceFormProps) {
  const update = useUpdateInitialBalance()
  const [newBalance, setNewBalance] = useState<number | null>(null)
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(initialBalanceSchema),
    defaultValues: { initialBalance: formatMoneyInput(initialBalance) },
  })

  const onSubmit = handleSubmit((values) => {
    if (values.initialBalance === initialBalance) {
      onClose()
    } else {
      setNewBalance(values.initialBalance)
    }
  })

  const save = (balance: number) =>
    update.mutate(balance, { onSuccess: onClose, onError: () => setNewBalance(null) })

  return (
    <Box component="form" onSubmit={onSubmit} noValidate sx={{ maxWidth: 360 }}>
      {update.isError && <Alert severity="error">{CONNECTION_ERROR_MESSAGE}</Alert>}
      <Typography component="label" htmlFor={FIELD_ID} color="textSecondary" sx={{ display: 'block' }}>
        Saldo inicial
      </Typography>
      <FormTextField
        id={FIELD_ID}
        autoComplete="off"
        autoFocus
        variant="standard"
        margin="none"
        slotProps={{ input: { startAdornment: <span aria-hidden>$&nbsp;</span> } }}
        sx={{
          '& .MuiInput-root': { typography: 'h5' },
          '& .MuiInput-input': { height: 'auto', p: 0 },
        }}
        registration={register('initialBalance')}
        errorMessage={errors.initialBalance?.message}
      />
      <Box sx={{ display: 'flex', gap: 1, mt: 2 }}>
        <Button type="submit" variant="contained">
          Guardar
        </Button>
        <Button onClick={onClose}>Cancelar</Button>
      </Box>
      {newBalance !== null && (
        <ConfirmDialog
          title="¿Cambiar el saldo inicial?"
          isPending={update.isPending}
          onConfirm={() => save(newBalance)}
          onCancel={() => setNewBalance(null)}
        >
          Pasará de {formatMoney(initialBalance)} a {formatMoney(newBalance)}.
        </ConfirmDialog>
      )}
    </Box>
  )
}
