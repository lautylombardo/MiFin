import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm, useWatch } from 'react-hook-form'
import { ApiError } from '../../api/apiError.ts'
import { CONNECTION_ERROR_MESSAGE } from '../../api/errorMessages.ts'
import { FormTextField } from '../../components/FormTextField.tsx'
import { registerSchema } from './authSchemas.ts'
import { PasswordField } from './PasswordField.tsx'
import { PasswordRequirementList } from './PasswordRequirementList.tsx'
import { useRegister } from './useStartSession.ts'

interface FieldError {
  field: 'email' | 'password'
  message: string
}

/** Errors that the user can fix in a field. The API messages are in English, so they are not shown. */
function getFieldErrors(error: Error | null): FieldError[] {
  if (!(error instanceof ApiError)) {
    return []
  }

  if (error.status === 409) {
    return [{ field: 'email', message: 'El email ya está registrado.' }]
  }

  const rejectedFields = Object.keys(error.fieldErrors).map((field) => field.toLowerCase())
  const messages: FieldError[] = [
    { field: 'email', message: 'El email no es válido o tiene caracteres no permitidos.' },
    { field: 'password', message: 'La contraseña no cumple todos los requisitos.' },
  ]
  return messages.filter(({ field }) => rejectedFields.includes(field))
}

export function RegisterForm() {
  const register = useRegister()
  const {
    register: registerField,
    handleSubmit,
    setError,
    control,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(registerSchema),
    defaultValues: { email: '', password: '', confirmPassword: '' },
  })
  const password = useWatch({ control, name: 'password' })

  const onSubmit = handleSubmit(({ email, password }) =>
    register.mutate(
      { email, password },
      {
        onError: (error) =>
          getFieldErrors(error).forEach(({ field, message }) =>
            setError(field, { message }, { shouldFocus: true }),
          ),
      },
    ),
  )

  return (
    <form onSubmit={onSubmit} noValidate>
      {register.error && getFieldErrors(register.error).length === 0 && (
        <Alert severity="error">{CONNECTION_ERROR_MESSAGE}</Alert>
      )}
      <FormTextField
        label="Email"
        type="email"
        autoComplete="email"
        registration={registerField('email')}
        errorMessage={errors.email?.message}
      />
      <PasswordField
        label="Contraseña"
        autoComplete="new-password"
        // Checks the confirmation again when the password changes.
        registration={registerField('password', { deps: ['confirmPassword'] })}
        errorMessage={errors.password?.message}
      />
      <PasswordRequirementList password={password} />
      <PasswordField
        label="Repetir contraseña"
        autoComplete="new-password"
        registration={registerField('confirmPassword')}
        errorMessage={errors.confirmPassword?.message}
      />
      <Button type="submit" variant="contained" fullWidth loading={register.isPending} sx={{ my: 2 }}>
        Crear cuenta
      </Button>
    </form>
  )
}
