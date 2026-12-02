import { endOfMonth, format, startOfMonth } from 'date-fns'

export const BUDGET_BLOCKS = [
  'essential',
  'non_essential',
  'investment',
  'income',
] as const

export type BudgetBlock = (typeof BUDGET_BLOCKS)[number]

export const SPENDING_BLOCKS = ['essential', 'non_essential', 'investment'] as const

export type SpendingBlock = (typeof SPENDING_BLOCKS)[number]

/** Share of the income each block should take (50/30/20). */
export const BLOCK_TARGETS: Record<SpendingBlock, number> = {
  essential: 0.5,
  non_essential: 0.3,
  investment: 0.2,
}

export const PAYMENT_METHODS = [
  'debit',
  'credit_card',
  'food_voucher',
  'gas_voucher',
  'cash',
] as const

export type PaymentMethod = (typeof PAYMENT_METHODS)[number]

/** Voucher spending is tracked, but does not count against the cash income. */
export const VOUCHER_METHODS: PaymentMethod[] = ['food_voucher', 'gas_voucher']

export type BudgetCategory = {
  id: string
  name: string
  block: BudgetBlock
  monthly_budget: number
  sort_order: number
}

export type FinanceEntry = {
  id: string
  category_id: string
  amount: number
  entry_date: string
  payment_method: PaymentMethod
  description: string | null
}

/** Categories from Financial Control '27 (Budget tab). */
export const DEFAULT_BUDGET_CATEGORIES: Array<
  Pick<BudgetCategory, 'name' | 'block' | 'monthly_budget'>
> = [
  { name: 'Home Bills', block: 'essential', monthly_budget: 1030 },
  { name: 'Elena Money', block: 'essential', monthly_budget: 800 },
  { name: 'College', block: 'essential', monthly_budget: 500 },
  { name: 'Nubank Bill', block: 'essential', monthly_budget: 175 },
  { name: 'Motor Security', block: 'essential', monthly_budget: 90 },
  { name: 'Supermarket', block: 'essential', monthly_budget: 300 },
  { name: 'Daily Meals', block: 'essential', monthly_budget: 80 },
  { name: 'Breakfast', block: 'essential', monthly_budget: 120 },
  { name: 'Health & Gym', block: 'essential', monthly_budget: 100 },
  { name: 'Phone Topup', block: 'essential', monthly_budget: 40 },
  { name: 'Dental Health', block: 'essential', monthly_budget: 75 },
  { name: 'Streamings & Study', block: 'essential', monthly_budget: 90 },
  { name: 'AI Plus', block: 'essential', monthly_budget: 54.16 },
  { name: 'iFood', block: 'non_essential', monthly_budget: 150 },
  { name: 'Hometown', block: 'non_essential', monthly_budget: 80 },
  { name: 'Going out', block: 'non_essential', monthly_budget: 200 },
  { name: 'Driving', block: 'non_essential', monthly_budget: 100 },
  { name: 'Haircut', block: 'non_essential', monthly_budget: 35 },
  { name: 'Selfcare', block: 'non_essential', monthly_budget: 50 },
  { name: 'Date', block: 'non_essential', monthly_budget: 80 },
  { name: 'Games', block: 'non_essential', monthly_budget: 40 },
  { name: 'Clothes', block: 'non_essential', monthly_budget: 60 },
  { name: 'Home Utilities', block: 'non_essential', monthly_budget: 40 },
  { name: 'Family Help', block: 'non_essential', monthly_budget: 150 },
  { name: 'Lucky', block: 'non_essential', monthly_budget: 25 },
  { name: 'Emergency Reserve (PicPay)', block: 'investment', monthly_budget: 0 },
  { name: 'Couple Reserve (C6)', block: 'investment', monthly_budget: 0 },
  { name: 'Car Fund', block: 'investment', monthly_budget: 0 },
  { name: 'Annual Bills Fund', block: 'investment', monthly_budget: 98.48 },
  { name: 'Leftovers (CDI NuBank)', block: 'investment', monthly_budget: 0 },
  { name: 'Salary', block: 'income', monthly_budget: 5900 },
  { name: 'Extra income', block: 'income', monthly_budget: 0 },
  { name: '13th salary', block: 'income', monthly_budget: 0 },
]

const TIME_ZONE = 'America/Sao_Paulo'

/** Today as YYYY-MM-DD in São Paulo time. */
export function getTodayISO() {
  return new Intl.DateTimeFormat('en-CA', { timeZone: TIME_ZONE }).format(
    new Date(),
  )
}

export type BudgetMonth = {
  key: string // YYYY-MM
  start: string // YYYY-MM-DD
  end: string // YYYY-MM-DD
  date: Date
}

function toMonth(date: Date): BudgetMonth {
  return {
    key: format(date, 'yyyy-MM'),
    start: format(startOfMonth(date), 'yyyy-MM-dd'),
    end: format(endOfMonth(date), 'yyyy-MM-dd'),
    date,
  }
}

/** Reads ?month=YYYY-MM, falling back to the current month. */
export function parseBudgetMonth(value?: string | string[]): BudgetMonth {
  const raw = Array.isArray(value) ? value[0] : value

  if (raw && /^\d{4}-(0[1-9]|1[0-2])$/.test(raw)) {
    const [year, month] = raw.split('-').map(Number)
    return toMonth(new Date(year, month - 1, 1))
  }

  const [year, month] = getTodayISO().split('-').map(Number)
  return toMonth(new Date(year, month - 1, 1))
}

export function shiftMonth(month: BudgetMonth, delta: number) {
  const date = new Date(month.date.getFullYear(), month.date.getMonth() + delta, 1)
  return format(date, 'yyyy-MM')
}

/** Default date for a new entry: today when viewing the current month, else day 1. */
export function getDefaultEntryDate(month: BudgetMonth) {
  const today = getTodayISO()
  return today.startsWith(month.key) ? today : month.start
}

/**
 * Parses amounts the way the spreadsheet is filled: "25,90", "1.029,17"
 * or sums like "10 + 15,50". Returns null when invalid.
 */
export function parseAmountExpression(value: string): number | null {
  const parts = value
    .trim()
    .replace(/^=/, '')
    .split('+')
    .map((part) => part.trim())
    .filter(Boolean)

  if (parts.length === 0) {
    return null
  }

  let total = 0

  for (const part of parts) {
    const normalized = part
      .replace(/\s/g, '')
      .replace('R$', '')
      .replace(/\.(?=\d{3}(\D|$))/g, '')
      .replace(',', '.')

    if (!/^\d+(\.\d{1,2})?$/.test(normalized)) {
      return null
    }

    total += Number(normalized)
  }

  return Math.round(total * 100) / 100
}

export type CategorySummary = BudgetCategory & {
  spent: number
  voucherSpent: number
  entriesCount: number
}

export type BlockSummary = {
  block: SpendingBlock
  spent: number
  budget: number
  share: number // spent / income base
  target: number
  categories: CategorySummary[]
}

export type BudgetSummary = {
  incomeReceived: number
  incomeExpected: number
  incomeBase: number
  blocks: Record<SpendingBlock, BlockSummary>
  incomeCategories: CategorySummary[]
  totalAllocated: number
  leftToAllocate: number
  vouchers: Record<'food_voucher' | 'gas_voucher', number>
}

export function buildBudgetSummary(
  categories: BudgetCategory[],
  entries: FinanceEntry[],
): BudgetSummary {
  const byCategory = new Map<string, CategorySummary>()

  for (const category of categories) {
    byCategory.set(category.id, {
      ...category,
      monthly_budget: Number(category.monthly_budget),
      spent: 0,
      voucherSpent: 0,
      entriesCount: 0,
    })
  }

  const vouchers = { food_voucher: 0, gas_voucher: 0 }

  for (const entry of entries) {
    const summary = byCategory.get(entry.category_id)
    const amount = Number(entry.amount)

    if (!summary) continue

    summary.entriesCount += 1

    if (VOUCHER_METHODS.includes(entry.payment_method)) {
      summary.voucherSpent += amount
      vouchers[entry.payment_method as keyof typeof vouchers] += amount
    } else {
      summary.spent += amount
    }
  }

  const all = [...byCategory.values()].sort((a, b) => a.sort_order - b.sort_order)
  const sum = (items: CategorySummary[], key: 'spent' | 'monthly_budget') =>
    items.reduce((total, item) => total + item[key], 0)

  const incomeCategories = all.filter((item) => item.block === 'income')
  const incomeReceived = sum(incomeCategories, 'spent')
  const incomeExpected = sum(incomeCategories, 'monthly_budget')
  const incomeBase = incomeReceived > 0 ? incomeReceived : incomeExpected

  const makeBlock = (block: SpendingBlock, budget?: number): BlockSummary => {
    const items = all.filter((item) => item.block === block)
    const spent = sum(items, 'spent')

    return {
      block,
      spent,
      budget: budget ?? sum(items, 'monthly_budget'),
      share: incomeBase > 0 ? spent / incomeBase : 0,
      target: BLOCK_TARGETS[block],
      categories: items,
    }
  }

  const essential = makeBlock('essential')
  const nonEssential = makeBlock('non_essential')
  // Like the spreadsheet: whatever is left after the two spending blocks goes to investments.
  const investment = makeBlock(
    'investment',
    Math.max(0, incomeBase - essential.budget - nonEssential.budget),
  )

  const totalAllocated = essential.spent + nonEssential.spent + investment.spent

  return {
    incomeReceived,
    incomeExpected,
    incomeBase,
    blocks: {
      essential,
      non_essential: nonEssential,
      investment,
    },
    incomeCategories,
    totalAllocated,
    leftToAllocate: incomeReceived - totalAllocated,
    vouchers,
  }
}
