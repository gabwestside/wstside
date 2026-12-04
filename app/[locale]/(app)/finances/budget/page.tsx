import { hasLocale } from 'next-intl'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import { connection } from 'next/server'

import { BudgetBlockCards } from '@/components/finances/budget-block-cards'
import { BudgetCategoryProgress } from '@/components/finances/budget-category-progress'
import { BudgetEntriesList } from '@/components/finances/budget-entries-list'
import { BudgetEntryForm } from '@/components/finances/budget-entry-form'
import { BudgetMonthNavigator } from '@/components/finances/budget-month-navigator'
import { BudgetSetupCard } from '@/components/finances/budget-setup-card'
import { FinancesTabs } from '@/components/finances/finances-tabs'
import { Badge } from '@/components/ui/badge'
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { redirect } from '@/i18n/navigation'
import { routing } from '@/i18n/routing'
import {
  type BudgetCategory,
  buildBudgetSummary,
  type FinanceEntry,
  getDefaultEntryDate,
  parseBudgetMonth,
} from '@/lib/finances/budget'
import { createClient } from '@/lib/supabase/server'

type BudgetPageProps = {
  params: Promise<{ locale: string }>
  searchParams: Promise<{ month?: string | string[] }>
}

export default async function BudgetPage({ params, searchParams }: BudgetPageProps) {
  await connection()

  const { locale: rawLocale } = await params
  const locale = hasLocale(routing.locales, rawLocale) ? rawLocale : routing.defaultLocale
  setRequestLocale(locale)

  const t = await getTranslations({ locale, namespace: 'Finances.budget' })
  const month = parseBudgetMonth((await searchParams).month)

  const supabase = await createClient()

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser()

  if (userError || !user) {
    redirect({ href: '/auth/login', locale })
  }

  const [categoriesResult, entriesResult] = await Promise.all([
    supabase
      .from('budget_categories')
      .select('id, name, block, monthly_budget, sort_order')
      .eq('user_id', user?.id)
      .eq('is_active', true)
      .order('sort_order', { ascending: true }),
    supabase
      .from('finance_entries')
      .select('id, category_id, amount, entry_date, payment_method, description')
      .eq('user_id', user?.id)
      .gte('entry_date', month.start)
      .lte('entry_date', month.end)
      .order('entry_date', { ascending: false })
      .order('created_at', { ascending: false }),
  ])

  const loadError = categoriesResult.error ?? entriesResult.error
  const categories = (categoriesResult.data ?? []) as BudgetCategory[]
  const entries = (entriesResult.data ?? []) as FinanceEntry[]
  const summary = buildBudgetSummary(categories, entries)

  return (
    <div className='space-y-6'>
      <FinancesTabs active='budget' />

      <section className='flex flex-col justify-between gap-4 lg:flex-row lg:items-end'>
        <div className='space-y-2'>
          <Badge className='rounded-full border ws-border ws-primary-soft px-3 py-1 hover:bg-[var(--ws-primary-soft)]'>
            {t('badge')}
          </Badge>

          <div>
            <h1 className='text-3xl font-black tracking-tight ws-heading sm:text-4xl'>
              {t('title')}
            </h1>
            <p className='mt-2 max-w-2xl text-sm leading-6 ws-muted'>{t('description')}</p>
          </div>
        </div>

        <BudgetMonthNavigator month={month} />
      </section>

      {loadError ? (
        <Card className='rounded-[2rem] border ws-border ws-surface-muted shadow-xl'>
          <CardHeader>
            <CardTitle className='text-[var(--ws-danger)]'>{t('loadError.title')}</CardTitle>
            <CardDescription className='text-[var(--ws-danger)] opacity-80'>
              {t('loadError.description')}
            </CardDescription>
          </CardHeader>
        </Card>
      ) : categories.length === 0 ? (
        <BudgetSetupCard />
      ) : (
        <>
          {/* Mobile: quick entry first. Desktop: cards on top, form + categories side by side. */}
          <div className='grid gap-4 xl:grid-cols-[0.8fr_1.2fr]'>
            <div className='order-2 xl:order-1 xl:col-span-2'>
              <BudgetBlockCards summary={summary} />
            </div>

            <div className='order-1 xl:order-2'>
              <BudgetEntryForm
                categories={categories.map(({ id, name, block }) => ({ id, name, block }))}
                defaultDate={getDefaultEntryDate(month)}
              />
            </div>

            {/* On desktop the form sets the row height; categories fill it and scroll inside. */}
            <div className='order-3 xl:relative'>
              <div className='xl:absolute xl:inset-0'>
                <BudgetCategoryProgress summary={summary} />
              </div>
            </div>
          </div>

          <BudgetEntriesList entries={entries} categories={categories} />
        </>
      )}
    </div>
  )
}
