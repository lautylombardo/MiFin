import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import FormControlLabel from '@mui/material/FormControlLabel'
import Radio from '@mui/material/Radio'
import RadioGroup from '@mui/material/RadioGroup'
import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm } from 'react-hook-form'
import { CONNECTION_ERROR_MESSAGE } from '../../api/errorMessages.ts'
import { BaseDialog } from '../../components/BaseDialog.tsx'
import { FormTextField } from '../../components/FormTextField.tsx'
import { getInactiveConflict, isNameTaken, type Category } from './categoryApi.ts'
import { categorySchema } from './categorySchema.ts'
import { useCreateCategory, useRenameCategory, useSetCategoryActive } from './useCategories.ts'

interface CategoryFormDialogProps {
  /** Category to rename. Without it, the dialog creates a new one. */
  category?: Category
  onClose: () => void
}

export function CategoryFormDialog({ category, onClose }: CategoryFormDialogProps) {
  const create = useCreateCategory()
  const rename = useRenameCategory()
  const reactivate = useSetCategoryActive()
  const save = category ? rename : create
  const isPending = save.isPending || reactivate.isPending

  const {
    register,
    handleSubmit,
    setError,
    clearErrors,
    control,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(categorySchema),
    defaultValues: { name: category?.name ?? '', type: category?.type ?? 'Expense' },
  })

  const onError = (error: Error) => {
    if (isNameTaken(error)) {
      setError(
        'name',
        {
          type: 'nameTaken',
          message: getInactiveConflict(error)
            ? 'Ya tenés una categoría con ese nombre, pero está desactivada.'
            : 'Ya tenés una categoría con ese nombre.',
        },
        { shouldFocus: true },
      )
    }
  }

  const onSubmit = handleSubmit((data) => {
    reactivate.reset()

    if (!category) {
      create.mutate(data, { onSuccess: onClose, onError })
    } else if (data.name === category.name) {
      onClose()
    } else {
      rename.mutate({ id: category.id, name: data.name }, { onSuccess: onClose, onError })
    }
  })

  const inactiveConflict =
    !category && errors.name?.type === 'nameTaken' ? getInactiveConflict(create.error) : null
  const hasOtherError = (save.isError && !isNameTaken(save.error)) || reactivate.isError

  return (
    <BaseDialog
      title={category ? 'Renombrar categoría' : 'Nueva categoría'}
      isPending={isPending}
      onClose={onClose}
      onSubmit={onSubmit}
      actions={
        <>
          <Button size="large" onClick={onClose} disabled={isPending}>
            Cancelar
          </Button>
          <Button
            type="submit"
            size="large"
            variant="contained"
            loading={save.isPending}
            disabled={isPending}
          >
            {category ? 'Guardar' : 'Crear'}
          </Button>
        </>
      }
    >
      {hasOtherError && <Alert severity="error">{CONNECTION_ERROR_MESSAGE}</Alert>}
      {!category && (
        <Controller
          name="type"
          control={control}
          render={({ field }) => (
            <RadioGroup
              row
              aria-label="Tipo"
              {...field}
              onChange={(event) => {
                field.onChange(event)
                clearErrors('name')
              }}
              sx={{ justifyContent: 'center' }}
            >
              <FormControlLabel value="Expense" control={<Radio />} label="Gasto" />
              <FormControlLabel value="Income" control={<Radio />} label="Ingreso" />
            </RadioGroup>
          )}
        />
      )}
      <FormTextField
        label="Nombre"
        autoComplete="off"
        autoFocus
        registration={register('name')}
        errorMessage={errors.name?.message}
      />
      {inactiveConflict && (
        <Button
          variant="outlined"
          loading={reactivate.isPending}
          onClick={() =>
            reactivate.mutate({ id: inactiveConflict.id, isActive: true }, { onSuccess: onClose })
          }
          sx={{ mt: 1, overflowWrap: 'anywhere', textTransform: 'none' }}
        >
          Reactivar “{inactiveConflict.name}”
        </Button>
      )}
    </BaseDialog>
  )
}
