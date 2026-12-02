'use client'

import { ArrowRight, Plus } from 'lucide-react'
import { useLocale, useTranslations } from 'next-intl'
import { useActionState } from 'react'
import { useFormStatus } from 'react-dom'

import {
  createFinanceEntryAction,
  type FinanceEntryState,
} from '@/app/[locale]/(app)/finances/budget/actions'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  BUDGET_BLOCKS,
  type BudgetBlock,
  PAYMENT_METHODS,
} from '@/lib/finances/budget'

type CategoryOption = {
  id: string
  name: string
  block: BudgetBlock
}

type BudgetEntryFormProps = {
  categories: CategoryOption[]
  defaultDate: string
}

const initialState: FinanceEntryState = {}

const fieldClass =
  'h-12 w-full rounded-2xl border ws-border ws-surface-muted px-4 text-base ws-heading shadow-none outline-none transition placeholder:text-[var(--ws-muted)] focus:ring-2 focus:ring-[var(--ws-primary)] focus-visible:ring-[var(--ws-primary)]'

function SubmitButton() {
  const { pending } = useFormStatus()
  const t = useTranslations('Finances.budget.form')

  return (
    <Button
      type='submit'
      disabled={pending}
      className='h-12 w-full rounded-2xl ws-primary text-base font-semibold shadow-lg disabled:cursor-not-allowed disabled:opacity-70'
    >
      {pending ? t('submitting') : t('submit')}
      {!pending && <ArrowRight className='ml-2 size-4' />}
    </Button>
  )
}

export function BudgetEntryForm({ categories, defaultDate }: BudgetEntryFormProps) {
  const locale = useLocale()
  const t = useTranslations('Finances.budget.form')
  const tBlocks = useTranslations('Finances.budget.blocks')
  const tPayments = useTranslations('Finances.budget.paymentMethods')

  const [state, formAction] = useActionState(
    createFinanceEntryAction,
    initialState,
  )

  return (
    <Card className='rounded-[2rem] border ws-border ws-surface shadow-xl'>
      <CardHeader className='space-y-4'>
        <div className='flex items-center justify-between'>
          <div className='flex size-12 items-center justify-center rounded-2xl ws-primary shadow-lg'>
            <Plus className='size-6' />
          </div>

          <div className='rounded-full border ws-border ws-primary-soft px-3 py-1 text-xs font-bold uppercase tracking-wide'>
            {t('badge')}
          </div>
        </div>

        <div>
          <CardTitle className='text-2xl font-black tracking-tight ws-heading'>
            {t('title')}
          </CardTitle>

          <CardDescription className='mt-2 leading-6 ws-muted'>
            {t('description')}
          </CardDescription>
        </div>
      </CardHeader>

      <CardContent>
        <form action={formAction} className='space-y-5'>
          <input type='hidden' name='locale' value={locale} />

          {state.error ? (
            <Alert className='rounded-2xl border border-[color-mix(in_srgb,var(--ws-danger)_28%,transparent)] bg-[color-mix(in_srgb,var(--ws-danger)_10%,transparent)] text-[var(--ws-danger)]'>
              <AlertDescription>{state.error}</AlertDescription>
            </Alert>
          ) : null}

          {state.success ? (
            <Alert
              key={state.savedAt}
              className='rounded-2xl border ws-border ws-primary-soft'
            >
              <AlertDescription>{state.success}</AlertDescription>
            </Alert>
          ) : null}

          <div className='space-y-2'>
            <Label htmlFor='categoryId' className='font-semibold ws-heading'>
              {t('category')}
            </Label>

            <select
              id='categoryId'
              name='categoryId'
              required
              defaultValue=''
              className={fieldClass}
            >
              <option value='' disabled>
                {t('categoryPlaceholder')}
              </option>

              {BUDGET_BLOCKS.map((block) => {
                const options = categories.filter((item) => item.block === block)

                if (options.length === 0) return null

                return (
                  <optgroup key={block} label={tBlocks(block)}>
                    {options.map((category) => (
                      <option key={category.id} value={category.id}>
                        {category.name}
                      </option>
                    ))}
                  </optgroup>
                )
              })}
            </select>
          </div>

          <div className='grid gap-5 sm:grid-cols-2'>
            <div className='space-y-2'>
              <Label htmlFor='amount' className='font-semibold ws-heading'>
                {t('amount')}
              </Label>

              <Input
                id='amount'
                name='amount'
                required
                inputMode='decimal'
                autoComplete='off'
                placeholder={t('amountPlaceholder')}
                className={fieldClass}
              />
            </div>

            <div className='space-y-2'>
              <Label htmlFor='entryDate' className='font-semibold ws-heading'>
                {t('date')}
              </Label>

              <Input
                id='entryDate'
                name='entryDate'
                type='date'
                required
                defaultValue={defaultDate}
                className={fieldClass}
              />
            </div>
          </div>

          <div className='space-y-2'>
            <Label htmlFor='paymentMethod' className='font-semibold ws-heading'>
              {t('paymentMethod')}
            </Label>

            <select
              id='paymentMethod'
              name='paymentMethod'
              defaultValue='debit'
              className={fieldClass}
            >
              {PAYMENT_METHODS.map((method) => (
                <option key={method} value={method}>
                  {tPayments(method)}
                </option>
              ))}
            </select>
          </div>

          <div className='space-y-2'>
            <Label htmlFor='description' className='font-semibold ws-heading'>
              {t('note')}
            </Label>

            <Input
              id='description'
              name='description'
              maxLength={140}
              autoComplete='off'
              placeholder={t('notePlaceholder')}
              className={fieldClass}
            />
          </div>

          <SubmitButton />

          <p className='text-xs leading-5 ws-muted'>{t('hint')}</p>
        </form>
      </CardContent>
    </Card>
  )
}
