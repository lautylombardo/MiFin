import { z } from 'zod'

// Same limit as the API.
const NAME_MAX_LENGTH = 100

export const categorySchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Ingresá un nombre.')
    .max(NAME_MAX_LENGTH, `El nombre puede tener hasta ${NAME_MAX_LENGTH} caracteres.`),
  type: z.enum(['Income', 'Expense']),
})
