import { z } from 'zod'
import { moneySchema } from '../../utils/moneySchema.ts'

export const initialBalanceSchema = z.object({
  initialBalance: moneySchema('Ingresá el saldo inicial.'),
})
