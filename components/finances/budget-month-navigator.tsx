import { ChevronLeft, ChevronRight } from 'lucide-react'
import { getLocale, getTranslations } from 'next-intl/server'

import { Link } from '@/i18n/navigation'
import { type BudgetMonth, shiftMonth } from '@/lib/finances/budget'

type BudgetMonthNavigatorProps = {
  month: BudgetMonth
}

export async function BudgetMonthNavigator({ month }: BudgetMonthNavigatorProps) {
  const locale = await getLocale()
  const t = await getTranslations('Finances.budget.month')

  const formatted = new Intl.DateTimeFormat(locale, {
    month: 'long',
    year: 'numeric',
  }).format(month.date)
  const label = formatted.charAt(0).toLocaleUpperCase(locale) + formatted.slice(1)

  const buttonClass =
    'flex size-10 items-center justify-center rounded-xl ws-muted transition hover:bg-[var(--ws-primary-soft)] hover:text-[var(--ws-primary-text)]'

  return (
    <div className='flex items-center gap-1 rounded-2xl border ws-border ws-surface p-1 shadow-sm'>
      <Link
        href={{ pathname: '/finances/budget', query: { month: shiftMonth(month, -1) } }}
        className={buttonClass}
        aria-label={t('previous')}
      >
        <ChevronLeft className='size-5' />
      </Link>

      <p className='min-w-40 text-center text-sm font-black ws-heading'>
        {label}
      </p>

      <Link
        href={{ pathname: '/finances/budget', query: { month: shiftMonth(month, 1) } }}
        className={buttonClass}
        aria-label={t('next')}
      >
        <ChevronRight className='size-5' />
      </Link>
    </div>
  )
}
