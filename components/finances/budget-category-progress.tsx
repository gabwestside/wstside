import { getLocale, getTranslations } from 'next-intl/server'

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { BLOCK_COLORS } from '@/components/finances/budget-block-cards'
import { type BudgetSummary, type SpendingBlock } from '@/lib/finances/budget'
import { cn } from '@/lib/utils'

type BudgetCategoryProgressProps = {
  summary: BudgetSummary
}

export async function BudgetCategoryProgress({ summary }: BudgetCategoryProgressProps) {
  const locale = await getLocale()
  const t = await getTranslations('Finances.budget.categories')
  const tBlocks = await getTranslations('Finances.budget.blocks')

  const currency = new Intl.NumberFormat(locale, { style: 'currency', currency: 'BRL' })

  const blocks: SpendingBlock[] = ['essential', 'non_essential', 'investment']

  return (
    <Card className='rounded-[2rem] border ws-border ws-surface shadow-xl'>
      <CardHeader>
        <CardTitle className='text-2xl font-black ws-heading'>{t('title')}</CardTitle>
        <CardDescription className='ws-muted'>{t('description')}</CardDescription>
      </CardHeader>

      <CardContent className='space-y-6'>
        {blocks.map((block) => {
          const color = BLOCK_COLORS[block]
          const items = summary.blocks[block].categories

          return (
            <div key={block} className='space-y-3'>
              <div className='flex items-center gap-2'>
                <span className='size-2.5 rounded-full' style={{ background: color }} />
                <p className='text-xs font-black uppercase tracking-wide' style={{ color }}>
                  {tBlocks(block)}
                </p>
              </div>

              <div className='grid gap-2 sm:grid-cols-2'>
                {items.map((item) => {
                  const hasBudget = item.monthly_budget > 0
                  const progress = hasBudget
                    ? Math.min(100, (item.spent / item.monthly_budget) * 100)
                    : item.spent > 0
                      ? 100
                      : 0
                  const over =
                    block !== 'investment' && hasBudget && item.spent > item.monthly_budget
                  const reached = block === 'investment' && hasBudget && item.spent >= item.monthly_budget

                  return (
                    <div
                      key={item.id}
                      className={cn(
                        'rounded-2xl border ws-border p-3',
                        over
                          ? 'bg-[color-mix(in_srgb,var(--ws-danger)_8%,transparent)]'
                          : 'ws-surface-muted',
                      )}
                    >
                      <div className='flex items-baseline justify-between gap-2'>
                        <p className='truncate text-sm font-bold ws-heading'>{item.name}</p>
                        <p
                          className={cn(
                            'shrink-0 text-sm font-black',
                            over
                              ? 'text-[var(--ws-danger)]'
                              : reached
                                ? 'text-[var(--ws-primary-text)]'
                                : 'ws-heading',
                          )}
                        >
                          {currency.format(item.spent)}
                        </p>
                      </div>

                      <div className='mt-2 h-1.5 w-full overflow-hidden rounded-full ws-surface-solid'>
                        <div
                          className='h-full rounded-full'
                          style={{
                            width: `${progress}%`,
                            background: over ? 'var(--ws-danger)' : color,
                            opacity: hasBudget ? 1 : 0.5,
                          }}
                        />
                      </div>

                      <p className='mt-1.5 text-xs ws-muted'>
                        {hasBudget
                          ? t('ofBudget', { value: currency.format(item.monthly_budget) })
                          : t('noBudget')}
                        {item.voucherSpent > 0
                          ? ` · ${t('voucher', { value: currency.format(item.voucherSpent) })}`
                          : ''}
                      </p>
                    </div>
                  )
                })}
              </div>
            </div>
          )
        })}
      </CardContent>
    </Card>
  )
}
