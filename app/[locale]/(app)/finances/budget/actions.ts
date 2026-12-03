'use server'

import { getTranslations } from 'next-intl/server'
import { revalidatePath } from 'next/cache'

import { DEFAULT_BUDGET_CATEGORIES } from '@/lib/finances/budget'
import { createClient } from '@/lib/supabase/server'
import { financeEntrySchema } from '@/lib/validations/finances'

export type FinanceEntryState = {
  error?: string
  success?: string
  savedAt?: number
}

function revalidateBudget() {
  revalidatePath('/[locale]/finances/budget', 'page')
  revalidatePath('/[locale]/dashboard', 'page')
}

export async function createFinanceEntryAction(
  _previousState: FinanceEntryState,
  formData: FormData,
): Promise<FinanceEntryState> {
  const locale = String(formData.get('locale') ?? 'pt-BR')
  const t = await getTranslations({ locale, namespace: 'Finances.budget.form' })

  const parsed = financeEntrySchema.safeParse({
    categoryId: formData.get('categoryId'),
    amount: formData.get('amount'),
    entryDate: formData.get('entryDate'),
    paymentMethod: formData.get('paymentMethod'),
    description: formData.get('description') ?? undefined,
  })

  if (!parsed.success) {
    const field = parsed.error.issues[0]?.path[0]

    if (field === 'categoryId') return { error: t('errors.category') }
    if (field === 'amount') return { error: t('errors.amount') }
    if (field === 'entryDate') return { error: t('errors.date') }

    return { error: t('errors.generic') }
  }

  const supabase = await createClient()

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser()

  if (userError || !user) {
    return { error: t('errors.session') }
  }

  const { categoryId, amount, entryDate, paymentMethod, description } =
    parsed.data

  const { error } = await supabase.from('finance_entries').insert({
    user_id: user.id,
    category_id: categoryId,
    amount,
    entry_date: entryDate,
    payment_method: paymentMethod,
    description,
  })

  if (error) {
    return { error: t('errors.generic') }
  }

  revalidateBudget()

  return { success: t('success'), savedAt: Date.now() }
}

export async function deleteFinanceEntryAction(formData: FormData) {
  const entryId = String(formData.get('entryId') ?? '')

  if (!entryId) return

  const supabase = await createClient()

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser()

  if (userError || !user) return

  await supabase
    .from('finance_entries')
    .delete()
    .eq('id', entryId)
    .eq('user_id', user.id)

  revalidateBudget()
}

/** Creates the categories from Financial Control '27 for a user with none yet. */
export async function seedBudgetCategoriesAction() {
  const supabase = await createClient()

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser()

  if (userError || !user) return

  const { count } = await supabase
    .from('budget_categories')
    .select('id', { count: 'exact', head: true })
    .eq('user_id', user.id)

  if ((count ?? 0) > 0) return

  await supabase.from('budget_categories').insert(
    DEFAULT_BUDGET_CATEGORIES.map((category, index) => ({
      ...category,
      user_id: user.id,
      sort_order: index,
    })),
  )

  revalidateBudget()
}
