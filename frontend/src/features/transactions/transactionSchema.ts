import { z } from 'zod'
import { moneySchema } from '../../utils/moneySchema.ts'

// Same limit as the API.
const DESCRIPTION_MAX_LENGTH = 250

export const transactionSchema = z.object({
  type: z.enum(['Income', 'Expense']),
  amount: moneySchema('Ingresá el importe.').refine(
    (value) => value > 0,
    'El importe tiene que ser mayor que cero.',
  ),
  transactionDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Ingresá una fecha válida.'),
  categoryId: z.string().transform((id) => id || null),
  description: z
    .string()
    .trim()
    .max(
      DESCRIPTION_MAX_LENGTH,
      `La descripción puede tener hasta ${DESCRIPTION_MAX_LENGTH} caracteres.`,
    )
    .transform((text) => text || null),
})
