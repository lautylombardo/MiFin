import { z } from 'zod'
import { parseMoney } from './money.ts'

// Same limit as the API, in both directions.
const MAX_INITIAL_BALANCE = 999_999_999_999.99

export const initialBalanceSchema = z.object({
  initialBalance: z
    .string()
    .trim()
    .min(1, 'Ingresá el saldo inicial.')
    .transform((text, context) => {
      const value = parseMoney(text)

      if (value === null) {
        context.addIssue({
          code: 'custom',
          message: 'Ingresá un importe con hasta dos decimales, por ejemplo 1.234,56.',
        })
        return z.NEVER
      }

      if (Math.abs(value) > MAX_INITIAL_BALANCE) {
        context.addIssue({ code: 'custom', message: 'El importe es demasiado grande.' })
        return z.NEVER
      }

      return value
    }),
})
