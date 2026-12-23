import TextField, { type TextFieldProps } from '@mui/material/TextField'
import type { UseFormRegisterReturn } from 'react-hook-form'

type FormTextFieldProps = Omit<TextFieldProps, 'error' | 'helperText'> & {
  registration: UseFormRegisterReturn
  errorMessage?: string
}

/** Material UI text field connected to React Hook Form. */
export function FormTextField({ registration, errorMessage, ...props }: FormTextFieldProps) {
  const { ref, ...field } = registration

  return (
    <TextField
      fullWidth
      margin="normal"
      {...props}
      {...field}
      inputRef={ref}
      error={Boolean(errorMessage)}
      helperText={errorMessage}
    />
  )
}
