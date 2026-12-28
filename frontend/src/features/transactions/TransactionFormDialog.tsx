import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import InputAdornment from '@mui/material/InputAdornment'
import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm } from 'react-hook-form'
import { ApiError } from '../../api/apiError.ts'
import { CONNECTION_ERROR_MESSAGE } from '../../api/errorMessages.ts'
import { BaseDialog } from '../../components/BaseDialog.tsx'
import { FormTextField } from '../../components/FormTextField.tsx'
import { TransactionTypeField } from '../../components/TransactionTypeField.tsx'
import { getToday } from '../../utils/date.ts'
import { formatMoneyInput } from '../../utils/money.ts'
import { CategorySelect } from './CategorySelect.tsx'
import { isCategoryRejected, type Transaction } from './transactionApi.ts'
import { transactionSchema } from './transactionSchema.ts'
import { useCreateTransaction, useUpdateTransaction } from './useTransactions.ts'

interface TransactionFormDialogProps {
  /** Transaction to edit. Without it, the dialog creates a new one. */
  transaction?: Transaction
  onClose: () => void
}

export function TransactionFormDialog({ transaction, onClose }: TransactionFormDialogProps) {
  const create = useCreateTransaction()
  const update = useUpdateTransaction()
  const save = transaction ? update : create

  const {
    register,
    handleSubmit,
    setError,
    setValue,
    control,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(transactionSchema),
    defaultValues: {
      type: transaction?.type ?? 'Expense',
      amount: transaction ? formatMoneyInput(transaction.amount) : '',
      transactionDate: transaction?.transactionDate ?? getToday(),
      categoryId: transaction?.category?.id ?? '',
      description: transaction?.description ?? '',
    },
  })

  const onError = (error: Error) => {
    if (isCategoryRejected(error)) {
      setError('categoryId', { message: 'Esa categoría ya no está disponible. Elegí otra.' })
    }
  }

  const onSubmit = handleSubmit((data) => {
    if (transaction) {
      update.mutate({ id: transaction.id, ...data }, { onSuccess: onClose, onError })
    } else {
      create.mutate(data, { onSuccess: onClose, onError })
    }
  })

  return (
    <BaseDialog
      title={transaction ? 'Editar movimiento' : 'Nuevo movimiento'}
      isPending={save.isPending}
      onClose={onClose}
      onSubmit={onSubmit}
      actions={
        <>
          <Button size="large" onClick={onClose} disabled={save.isPending}>
            Cancelar
          </Button>
          <Button type="submit" size="large" variant="contained" loading={save.isPending}>
            {transaction ? 'Guardar' : 'Crear'}
          </Button>
        </>
      }
    >
      {save.isError && !isCategoryRejected(save.error) && (
        <Alert severity="error">
          {save.error instanceof ApiError && save.error.status === 404
            ? 'Este movimiento ya no existe.'
            : CONNECTION_ERROR_MESSAGE}
        </Alert>
      )}
      <Controller
        name="type"
        control={control}
        render={({ field }) => (
          <TransactionTypeField
            {...field}
            onChange={(event) => {
              field.onChange(event)
              // The category must match the type (BR-020).
              setValue('categoryId', '', { shouldValidate: true })
            }}
          />
        )}
      />
      <FormTextField
        label="Importe"
        autoComplete="off"
        autoFocus
        slotProps={{
          htmlInput: { inputMode: 'decimal' },
          input: { startAdornment: <InputAdornment position="start">$</InputAdornment> },
        }}
        registration={register('amount')}
        errorMessage={errors.amount?.message}
      />
      <FormTextField
        label="Fecha"
        type="date"
        slotProps={{ htmlInput: { max: '9999-12-31' }, inputLabel: { shrink: true } }}
        registration={register('transactionDate')}
        errorMessage={errors.transactionDate?.message}
      />
      <CategorySelect control={control} currentCategory={transaction?.category ?? null} />
      <FormTextField
        label="Descripción (opcional)"
        autoComplete="off"
        registration={register('description')}
        errorMessage={errors.description?.message}
      />
    </BaseDialog>
  )
}
