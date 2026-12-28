import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { CONNECTION_ERROR_MESSAGE } from '../../api/errorMessages.ts'
import { FormTextField } from '../../components/FormTextField.tsx'
import { initialBalanceSchema } from './initialBalanceSchema.ts'
import { formatMoneyInput } from './money.ts'
import { useUpdateInitialBalance } from './useAccount.ts'

interface InitialBalanceFormProps {
  initialBalance: number
  onClose: () => void
}

export function InitialBalanceForm({ initialBalance, onClose }: InitialBalanceFormProps) {
  const update = useUpdateInitialBalance()
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(initialBalanceSchema),
    defaultValues: { initialBalance: formatMoneyInput(initialBalance) },
  })

  const onSubmit = handleSubmit((values) =>
    update.mutate(values.initialBalance, { onSuccess: onClose }),
  )

  return (
    <Box component="form" onSubmit={onSubmit} noValidate sx={{ maxWidth: 360 }}>
      {update.isError && <Alert severity="error">{CONNECTION_ERROR_MESSAGE}</Alert>}
      <FormTextField
        label="Saldo inicial"
        autoComplete="off"
        autoFocus
        registration={register('initialBalance')}
        errorMessage={errors.initialBalance?.message}
      />
      <Box sx={{ display: 'flex', gap: 1, mt: 1 }}>
        <Button type="submit" variant="contained" loading={update.isPending}>
          Guardar
        </Button>
        <Button onClick={onClose} disabled={update.isPending}>
          Cancelar
        </Button>
      </Box>
    </Box>
  )
}
