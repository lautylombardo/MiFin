import VisibilityIcon from '@mui/icons-material/Visibility'
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff'
import IconButton from '@mui/material/IconButton'
import InputAdornment from '@mui/material/InputAdornment'
import { useState, type ComponentProps } from 'react'
import { FormTextField } from '../../components/FormTextField.tsx'

type PasswordFieldProps = Omit<ComponentProps<typeof FormTextField>, 'type' | 'slotProps' | 'sx'>

/** Password field with a button to show or hide what the user types. */
export function PasswordField(props: PasswordFieldProps) {
  const [isVisible, setIsVisible] = useState(false)

  return (
    <FormTextField
      {...props}
      type={isVisible ? 'text' : 'password'}
      // Edge adds its own button to password fields.
      sx={{ '& input::-ms-reveal': { display: 'none' } }}
      slotProps={{
        input: {
          endAdornment: (
            <InputAdornment position="end">
              <IconButton
                edge="end"
                aria-label={isVisible ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                onClick={() => setIsVisible((visible) => !visible)}
                // Keeps the focus in the field.
                onMouseDown={(event) => event.preventDefault()}
              >
                {isVisible ? <VisibilityOffIcon /> : <VisibilityIcon />}
              </IconButton>
            </InputAdornment>
          ),
        },
      }}
    />
  )
}
