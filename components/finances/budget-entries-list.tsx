import { ReceiptText, Trash2 } from 'lucide-react'
import { getLocale, getTranslations } from 'next-intl/server'

import { deleteFinanceEntryAction } from '@/app/[locale]/(app)/finances/budget/actions'
import { BLOCK_COLORS } from '@/components/finances/budget-block-cards'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import {
  type BudgetCategory,
  type FinanceEntry,
  VOUCHER_METHODS,
} from '@/lib/finances/budget'

type BudgetEntriesListProps = {
  entries: FinanceEntry[]
  categories: BudgetCategory[]
}

export async function BudgetEntriesList({ entries, categories }: BudgetEntriesListProps) {
  const locale = await getLocale()
  const t = await getTranslations('Finances.budget.entries')
  const tPayments = await getTranslations('Finances.budget.paymentMethods')

  const currency = new Intl.NumberFormat(locale, { style: 'currency', currency: 'BRL' })
  const dateFormat = new Intl.DateTimeFormat(locale, { day: '2-digit', month: 'short', timeZone: 'UTC' })
  const byId = new Map(categories.map((category) => [category.id, category]))

  return (
    <Card className='rounded-[2rem] border ws-border ws-surface shadow-xl'>
      <CardHeader>
        <CardTitle className='text-2xl font-black ws-heading'>{t('title')}</CardTitle>
        <CardDescription className='ws-muted'>
          {t('description', { count: entries.length })}
        </CardDescription>
      </CardHeader>

      <CardContent>
        {entries.length === 0 ? (
          <div className='rounded-[2rem] border border-dashed ws-border ws-surface-muted p-8 text-center'>
            <div className='mx-auto flex size-14 items-center justify-center rounded-2xl ws-surface-solid text-[var(--ws-primary)] shadow-sm'>
              <ReceiptText className='size-7' />
            </div>
            <h3 className='mt-4 text-lg font-black ws-heading'>{t('emptyTitle')}</h3>
            <p className='mt-2 text-sm leading-6 ws-muted'>{t('emptyDescription')}</p>
          </div>
        ) : (
          <div className='grid max-h-[32rem] gap-2 overflow-y-auto pr-1'>
            {entries.map((entry) => {
              const category = byId.get(entry.category_id)
              const isIncome = category?.block === 'income'
              const color =
                category && category.block !== 'income'
                  ? BLOCK_COLORS[category.block]
                  : 'var(--ws-info)'

              return (
                <div
                  key={entry.id}
                  className='flex items-center justify-between gap-3 rounded-[1.25rem] border ws-border ws-surface-muted p-3'
                >
                  <div className='flex min-w-0 items-center gap-3'>
                    <span className='h-10 w-1.5 shrink-0 rounded-full' style={{ background: color }} />

                    <div className='min-w-0'>
                      <div className='flex flex-wrap items-center gap-2'>
                        <p className='truncate font-bold ws-heading'>
                          {category?.name ?? t('unknownCategory')}
                        </p>
                        <Badge
                          variant='outline'
                          className='rounded-full border ws-border ws-surface-solid text-[11px] ws-muted'
                        >
                          {tPayments(entry.payment_method)}
                        </Badge>
                      </div>

                      <p className='truncate text-xs ws-muted'>
                        {dateFormat.format(new Date(`${entry.entry_date}T00:00:00Z`))}
                        {entry.description ? ` · ${entry.description}` : ''}
                      </p>
                    </div>
                  </div>

                  <div className='flex shrink-0 items-center gap-1'>
                    <p
                      className={
                        isIncome
                          ? 'text-sm font-black text-[var(--ws-info)]'
                          : VOUCHER_METHODS.includes(entry.payment_method)
                            ? 'text-sm font-black ws-muted'
                            : 'text-sm font-black ws-heading'
                      }
                    >
                      {isIncome ? '+ ' : ''}
                      {currency.format(Number(entry.amount))}
                    </p>

                    <form action={deleteFinanceEntryAction}>
                      <input type='hidden' name='entryId' value={entry.id} />
                      <Button
                        type='submit'
                        variant='ghost'
                        size='icon'
                        className='size-9 rounded-xl ws-muted transition hover:bg-[color-mix(in_srgb,var(--ws-danger)_12%,transparent)] hover:text-[var(--ws-danger)]'
                        aria-label={t('deleteAria', { name: category?.name ?? '' })}
                      >
                        <Trash2 className='size-4' />
                      </Button>
                    </form>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
