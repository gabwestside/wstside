import { ListChecks } from 'lucide-react'
import { getTranslations } from 'next-intl/server'

import { seedBudgetCategoriesAction } from '@/app/[locale]/(app)/finances/budget/actions'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'

export async function BudgetSetupCard() {
  const t = await getTranslations('Finances.budget.setup')

  return (
    <Card className='rounded-[2rem] border ws-border ws-surface shadow-xl'>
      <CardHeader className='space-y-4'>
        <div className='flex size-12 items-center justify-center rounded-2xl ws-primary shadow-lg'>
          <ListChecks className='size-6' />
        </div>

        <div>
          <CardTitle className='text-2xl font-black tracking-tight ws-heading'>
            {t('title')}
          </CardTitle>
          <CardDescription className='mt-2 max-w-2xl leading-6 ws-muted'>
            {t('description')}
          </CardDescription>
        </div>
      </CardHeader>

      <CardContent>
        <form action={seedBudgetCategoriesAction}>
          <Button
            type='submit'
            className='h-12 rounded-2xl ws-primary px-6 text-base font-semibold shadow-lg'
          >
            {t('submit')}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
