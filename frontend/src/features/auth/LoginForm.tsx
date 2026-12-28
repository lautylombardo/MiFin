import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { ApiError } from '../../api/apiError.ts'
import { CONNECTION_ERROR_MESSAGE } from '../../api/errorMessages.ts'
import { FormTextField } from '../../components/FormTextField.tsx'
import { loginSchema } from './authSchemas.ts'
import { PasswordField } from './PasswordField.tsx'
import { useLogin } from './useStartSession.ts'

// The API locks the user after five, but it does not report it (DEC-038).
const ATTEMPTS_BEFORE_LOCKOUT_HINT = 3

const isRejectedLogin = (error: Error) => error instanceof ApiError && error.status === 401

export function LoginForm() {
  const login = useLogin()
  const [failedAttempts, setFailedAttempts] = useState(0)
  const {
    register: registerField,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  })

  const onSubmit = handleSubmit((credentials) =>
    login.mutate(credentials, {
      onError: (error) => {
        if (isRejectedLogin(error)) {
          setFailedAttempts((attempts) => attempts + 1)
        }
      },
    }),
  )

  return (
    <form onSubmit={onSubmit} noValidate>
      {login.error && (
        <Alert severity="error">
          {isRejectedLogin(login.error) ? 'Email o contraseña incorrectos.' : CONNECTION_ERROR_MESSAGE}
          {isRejectedLogin(login.error) && failedAttempts >= ATTEMPTS_BEFORE_LOCKOUT_HINT && (
            <>
              {' '}
              Después de varios intentos fallidos, el acceso se bloquea temporalmente. Esperá unos
              minutos antes de volver a intentar.
            </>
          )}
        </Alert>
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
        autoComplete="current-password"
        registration={registerField('password')}
        errorMessage={errors.password?.message}
      />
      <Button type="submit" variant="contained" fullWidth loading={login.isPending} sx={{ my: 2 }}>
        Ingresar
      </Button>
    </form>
  )
}
