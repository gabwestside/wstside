import { z } from 'zod'

import { PAYMENT_METHODS, parseAmountExpression } from '@/lib/finances/budget'

export const financeEntrySchema = z.object({
  categoryId: z.string().uuid(),
  amount: z
    .string()
    .trim()
    .min(1)
    .transform((value, ctx) => {
      const parsed = parseAmountExpression(value)

      if (parsed === null || parsed <= 0) {
        ctx.addIssue({ code: 'custom', message: 'invalidAmount' })
        return z.NEVER
      }

      return parsed
    }),
  entryDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  paymentMethod: z.enum(PAYMENT_METHODS),
  description: z
    .string()
    .trim()
    .max(140)
    .optional()
    .transform((value) => (value ? value : null)),
})

export type FinanceEntryInput = z.infer<typeof financeEntrySchema>
