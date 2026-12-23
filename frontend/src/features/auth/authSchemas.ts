import { z } from 'zod'
import { passwordRequirements } from './passwordRequirements.ts'

const EMAIL_MAX_LENGTH = 256

const email = z
  .string()
  .trim()
  .min(1, 'Ingresá tu email.')
  .max(EMAIL_MAX_LENGTH, 'El email es demasiado largo.')

// Login does not check formats: the API decides whether the credentials are correct.
export const loginSchema = z.object({
  email,
  password: z.string().min(1, 'Ingresá tu contraseña.'),
})

export const registerSchema = z
  .object({
    email: email.pipe(z.email('Ingresá un email válido.')),
    password: z
      .string()
      .min(1, 'Ingresá una contraseña.')
      .refine(
        (password) => passwordRequirements.every(({ isMet }) => isMet(password)),
        'La contraseña no cumple todos los requisitos.',
      ),
    confirmPassword: z.string().min(1, 'Repetí la contraseña.'),
  })
  .refine(({ password, confirmPassword }) => password === confirmPassword, {
    path: ['confirmPassword'],
    message: 'Las contraseñas no coinciden.',
  })
