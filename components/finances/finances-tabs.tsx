import { CalendarRange, WalletCards } from 'lucide-react'
import { getTranslations } from 'next-intl/server'

import { Link } from '@/i18n/navigation'
import { cn } from '@/lib/utils'

type FinancesTabsProps = {
  active: 'assets' | 'budget'
}

const tabs = [
  { key: 'budget', href: '/finances/budget', icon: CalendarRange },
  { key: 'assets', href: '/finances', icon: WalletCards },
] as const

export async function FinancesTabs({ active }: FinancesTabsProps) {
  const t = await getTranslations('Finances.tabs')

  return (
    <nav
      aria-label={t('label')}
      className='inline-flex w-full gap-1 rounded-2xl border ws-border ws-surface p-1 shadow-sm sm:w-auto'
    >
      {tabs.map((tab) => {
        const Icon = tab.icon
        const isActive = tab.key === active

        return (
          <Link
            key={tab.key}
            href={tab.href}
            aria-current={isActive ? 'page' : undefined}
            className={cn(
              'flex flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-xl px-3 py-2 text-sm font-bold transition sm:flex-none sm:px-4',
              isActive
                ? 'ws-primary shadow-md'
                : 'ws-muted hover:bg-[var(--ws-primary-soft)] hover:text-[var(--ws-primary-text)]',
            )}
          >
            <Icon className='size-4' />
            {t(tab.key)}
          </Link>
        )
      })}
    </nav>
  )
}
