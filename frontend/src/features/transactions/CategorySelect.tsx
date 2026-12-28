import MenuItem from '@mui/material/MenuItem'
import TextField from '@mui/material/TextField'
import { useController, useWatch, type Control } from 'react-hook-form'
import type { z } from 'zod'
import { useCategories } from '../categories/useCategories.ts'
import type { Transaction } from './transactionApi.ts'
import type { transactionSchema } from './transactionSchema.ts'

type FormValues = z.input<typeof transactionSchema>

interface CategorySelectProps {
  control: Control<FormValues, unknown, z.output<typeof transactionSchema>>
  /** The one that the transaction already has. It can be kept even if it is inactive (BR-013). */
  currentCategory: Transaction['category']
}

const byName = (a: { name: string }, b: { name: string }) => a.name.localeCompare(b.name, 'es')

export function CategorySelect({ control, currentCategory }: CategorySelectProps) {
  const { data: categories = [], isError } = useCategories()
  const type = useWatch({ control, name: 'type' })
  const { field, fieldState } = useController({ control, name: 'categoryId' })

  const options = categories
    .filter(
      (category) =>
        category.type === type && (category.isActive || category.id === currentCategory?.id),
    )
    .map(({ id, name, isActive }) => ({ id, name: isActive ? name : `${name} (desactivada)` }))

  if (currentCategory?.id === field.value && !options.some(({ id }) => id === field.value)) {
    options.push(currentCategory)
  }

  const loadError = isError ? 'No se pudieron cargar las categorías.' : undefined

  return (
    <TextField
      {...field}
      inputRef={field.ref}
      ref={undefined}
      select
      fullWidth
      margin="normal"
      id="transaction-category"
      label="Categoría (opcional)"
      error={Boolean(fieldState.error)}
      helperText={fieldState.error?.message ?? loadError}
      slotProps={{ select: { displayEmpty: true }, inputLabel: { shrink: true } }}
      sx={{ textAlign: 'left' }}
    >
      <MenuItem value="">Sin categoría</MenuItem>
      {options.toSorted(byName).map(({ id, name }) => (
        <MenuItem key={id} value={id}>
          {name}
        </MenuItem>
      ))}
    </TextField>
  )
}
