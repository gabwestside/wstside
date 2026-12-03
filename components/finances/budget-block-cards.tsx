import { HandCoins, PiggyBank, ShoppingBag, Wallet } from 'lucide-react'
import { getLocale, getTranslations } from 'next-intl/server'

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { type BudgetSummary, type SpendingBlock } from '@/lib/finances/budget'
import { cn } from '@/lib/utils'

/** Same colors as Financial Control '27. */
export const BLOCK_COLORS: Record<SpendingBlock, string> = {
  essential: '#e06666',
  non_essential: '#e69138',
  investment: '#6aa84f',
}

const BLOCK_ICONS = {
  essential: Wallet,
  non_essential: ShoppingBag,
  investment: PiggyBank,
} as const

type BudgetBlockCardsProps = {
  summary: BudgetSummary
}

export async function BudgetBlockCards({ summary }: BudgetBlockCardsProps) {
  const locale = await getLocale()
  const t = await getTranslations('Finances.budget.cards')
  const tBlocks = await getTranslations('Finances.budget.blocks')

  const currency = new Intl.NumberFormat(locale, { style: 'currency', currency: 'BRL' })
  const percent = new Intl.NumberFormat(locale, { style: 'percent', maximumFractionDigits: 1 })

  const blocks: SpendingBlock[] = ['essential', 'non_essential', 'investment']

  return (
    <section className='grid gap-4 md:grid-cols-2 xl:grid-cols-4'>
      <Card className='rounded-[2rem] border ws-border ws-surface shadow-xl'>
        <CardHeader className='flex flex-row items-start justify-between space-y-0 pb-3'>
          <div>
            <CardDescription className='font-bold uppercase tracking-wide text-[var(--ws-info)]'>
              {t('income.label')}
            </CardDescription>

            <CardTitle className='mt-2 text-3xl font-black ws-heading'>
              {currency.format(summary.incomeReceived)}
            </CardTitle>
          </div>

          <div
            className='flex size-11 items-center justify-center rounded-2xl'
            style={{
              background: 'color-mix(in srgb, var(--ws-info) 14%, transparent)',
              color: 'var(--ws-info)',
            }}
          >
            <HandCoins className='size-5' />
          </div>
        </CardHeader>

        <CardContent className='space-y-1 text-sm leading-6 ws-muted'>
          <p>{t('income.expected', { value: currency.format(summary.incomeExpected) })}</p>
          <p
            className={cn(
              'font-bold',
              summary.leftToAllocate < 0
                ? 'text-[var(--ws-danger)]'
                : 'text-[var(--ws-primary-text)]',
            )}
          >
            {t('income.left', { value: currency.format(summary.leftToAllocate) })}
          </p>
        </CardContent>
      </Card>

      {blocks.map((block) => {
        const data = summary.blocks[block]
        const Icon = BLOCK_ICONS[block]
        const color = BLOCK_COLORS[block]
        const progress = data.budget > 0 ? Math.min(100, (data.spent / data.budget) * 100) : 0
        const isInvestment = block === 'investment'
        const overBudget = !isInvestment && data.budget > 0 && data.spent > data.budget
        const overTarget = isInvestment ? data.share < data.target : data.share > data.target

        return (
          <Card key={block} className='rounded-[2rem] border ws-border ws-surface shadow-xl'>
            <CardHeader className='flex flex-row items-start justify-between space-y-0 pb-3'>
              <div>
                <CardDescription className='font-bold uppercase tracking-wide' style={{ color }}>
                  {tBlocks(block)}
                </CardDescription>

                <CardTitle className='mt-2 text-3xl font-black ws-heading'>
                  {currency.format(data.spent)}
                </CardTitle>
              </div>

              <div
                className='flex size-11 items-center justify-center rounded-2xl'
                style={{ background: `color-mix(in srgb, ${color} 16%, transparent)`, color }}
              >
                <Icon className='size-5' />
              </div>
            </CardHeader>

            <CardContent className='space-y-3'>
              <div className='h-2 w-full overflow-hidden rounded-full ws-surface-muted'>
                <div
                  className='h-full rounded-full transition-all'
                  style={{
                    width: `${progress}%`,
                    background: overBudget ? 'var(--ws-danger)' : color,
                  }}
                />
              </div>

              <div className='flex items-center justify-between text-sm'>
                <span className='ws-muted'>
                  {t(isInvestment ? 'block.goal' : 'block.budget', {
                    value: currency.format(data.budget),
                  })}
                </span>

                <span
                  className={cn(
                    'rounded-full px-2 py-0.5 text-xs font-black',
                    summary.incomeBase === 0 || data.spent === 0
                      ? 'ws-muted'
                      : overTarget
                        ? 'text-[var(--ws-warning)]'
                        : 'text-[var(--ws-primary-text)]',
                  )}
                >
                  {t('block.share', {
                    value: percent.format(data.share),
                    target: percent.format(data.target),
                  })}
                </span>
              </div>
            </CardContent>
          </Card>
        )
      })}
    </section>
  )
}
