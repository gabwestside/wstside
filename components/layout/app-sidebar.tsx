'use client'

import {
  CalendarCheck2,
  ChevronLeft,
  Goal,
  LayoutDashboard,
  LogOut,
  Menu,
  Sparkles,
  WalletCards,
} from 'lucide-react'
import { useTranslations } from 'next-intl'
import { type ReactNode, useLayoutEffect, useSyncExternalStore } from 'react'

import { signOutAction } from '@/app/actions/auth'
import type { AppUser } from '@/components/layout/app-shell'
import { Link, usePathname } from '@/i18n/navigation'
import {
  applySidebarAttribute,
  getSidebarCollapsed,
  setSidebarCollapsed,
  subscribeSidebar,
} from '@/lib/sidebar'
import { cn } from '@/lib/utils'

const navigationItems = [
  {
    labelKey: 'dashboard',
    href: '/dashboard',
    icon: LayoutDashboard,
  },
  {
    labelKey: 'finances',
    href: '/finances',
    icon: WalletCards,
  },
  {
    labelKey: 'routine',
    href: '/routine',
    icon: CalendarCheck2,
  },
  {
    labelKey: 'goals',
    href: '/goals',
    icon: Goal,
  },
  {
    labelKey: 'menu',
    href: '/menu',
    icon: Menu,
  },
] as const

// Clips and fades the text next to an icon. It stays in the DOM, so links and
// buttons keep their accessible name while the sidebar is collapsed.
function SidebarText({ children }: { children: ReactNode }) {
  return (
    <div className='min-w-0 flex-1 overflow-hidden whitespace-nowrap text-left transition-opacity duration-200 motion-reduce:transition-none sidebar-collapsed:opacity-0'>
      {children}
    </div>
  )
}

// Label shown beside an icon on hover/focus, only while the sidebar is collapsed.
function SidebarTooltip({ children }: { children: ReactNode }) {
  return (
    <span
      aria-hidden='true'
      className='pointer-events-none absolute left-full top-1/2 z-50 ml-3 hidden -translate-y-1/2 whitespace-nowrap rounded-xl border ws-border ws-surface-solid px-3 py-2 text-xs font-bold ws-heading shadow-lg sidebar-collapsed:group-hover:block sidebar-collapsed:group-focus-visible:block'
    >
      {children}
    </span>
  )
}

type AppSidebarProps = {
  user: AppUser
}

export function AppSidebar({ user }: AppSidebarProps) {
  const pathname = usePathname()
  const tNavigation = useTranslations('Navigation')
  const tCommon = useTranslations('Common')
  const tSidebar = useTranslations('Sidebar')
  const collapsed = useSyncExternalStore(subscribeSidebar, getSidebarCollapsed, () => false)
  const toggleLabel = tSidebar(collapsed ? 'expand' : 'collapse')

  // React's dev remount clears attributes set on <html> by the inline script.
  useLayoutEffect(applySidebarAttribute, [])

  return (
    <aside
      id='app-sidebar'
      className='fixed inset-y-0 left-0 z-40 hidden w-72 border-r ws-sidebar ws-border px-5 py-6 shadow-2xl backdrop-blur-xl transition-[width,padding] duration-300 ease-out motion-reduce:transition-none sidebar-collapsed:w-20 sidebar-collapsed:px-4 lg:flex lg:flex-col'
    >
      <button
        type='button'
        aria-label={toggleLabel}
        aria-expanded={!collapsed}
        aria-controls='app-sidebar'
        title={toggleLabel}
        onClick={() => setSidebarCollapsed(!collapsed)}
        className='absolute -right-3.5 top-8 z-10 flex size-7 items-center justify-center rounded-full border ws-border ws-surface-solid ws-muted shadow-md transition-colors hover:text-[var(--ws-primary-text)]'
      >
        <ChevronLeft className='size-4 transition-transform duration-300 motion-reduce:transition-none sidebar-collapsed:rotate-180' />
      </button>

      <div className='flex items-center gap-3 px-2 transition-[padding] duration-300 ease-out motion-reduce:transition-none sidebar-collapsed:px-0.5'>
        <div className='flex size-11 shrink-0 items-center justify-center rounded-2xl ws-primary text-sm font-black shadow-lg'>
          W
        </div>

        <SidebarText>
          <p className='text-sm font-black uppercase tracking-[0.22em] ws-heading'>
            {tCommon('wstside')}
          </p>
          <p className='text-xs font-medium ws-muted'>{tCommon('tagline')}</p>
        </SidebarText>
      </div>

      <div className='group relative mt-8 rounded-[1.75rem] border ws-border ws-surface-muted p-4 transition-[padding,background-color,border-color] duration-300 ease-out motion-reduce:transition-none sidebar-collapsed:border-transparent sidebar-collapsed:bg-transparent sidebar-collapsed:px-0'>
        <div className='flex items-center gap-3'>
          <div className='flex size-11 shrink-0 items-center justify-center rounded-2xl ws-primary text-sm font-black shadow-sm'>
            {user.initials}
          </div>

          <SidebarText>
            <p className='w-[9.75rem] truncate text-sm font-bold ws-heading'>{user.name}</p>
            <p className='w-[9.75rem] truncate text-xs ws-muted'>{user.email}</p>
          </SidebarText>
        </div>
        <SidebarTooltip>{user.name}</SidebarTooltip>
      </div>

      <nav className='mt-8 grid grid-cols-1 gap-2'>
        {navigationItems.map((item) => {
          const Icon = item.icon
          const isActive =
            pathname === item.href || pathname.startsWith(`${item.href}/`)

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'group relative flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-semibold transition-all duration-300 ease-out motion-reduce:transition-none sidebar-collapsed:px-3.5',
                isActive
                  ? 'ws-primary shadow-lg'
                  : 'ws-muted hover:bg-[var(--ws-primary-soft)] hover:text-[var(--ws-primary-text)]',
              )}
            >
              <Icon
                className={cn(
                  'size-5 shrink-0 transition',
                  isActive
                    ? 'text-current'
                    : 'text-[var(--ws-muted)] group-hover:text-[var(--ws-primary-text)]',
                )}
              />
              <SidebarText>{tNavigation(item.labelKey)}</SidebarText>
              <SidebarTooltip>{tNavigation(item.labelKey)}</SidebarTooltip>
            </Link>
          )
        })}
      </nav>

      <div className='mt-auto grid grid-cols-1 gap-4'>
        <div className='group relative rounded-[1.75rem] border ws-border ws-surface-muted p-4 transition-[padding,background-color,border-color] duration-300 ease-out motion-reduce:transition-none sidebar-collapsed:border-transparent sidebar-collapsed:bg-transparent sidebar-collapsed:px-0.5'>
          <div className='flex items-center gap-3'>
            <div className='flex size-10 shrink-0 items-center justify-center rounded-2xl ws-surface-solid text-[var(--ws-primary)] shadow-sm'>
              <Sparkles className='size-5' />
            </div>

            <SidebarText>
              <p className='text-sm font-bold ws-heading'>
                {tSidebar('v1Title')}
              </p>
              <p className='w-40 whitespace-normal text-xs ws-muted'>
                {tSidebar('v1Description')}
              </p>
            </SidebarText>
          </div>
          <SidebarTooltip>{tSidebar('v1Title')}</SidebarTooltip>
        </div>

        <form action={signOutAction}>
          <button
            type='submit'
            className='group relative flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-sm font-semibold ws-muted transition-all duration-300 ease-out motion-reduce:transition-none sidebar-collapsed:px-3.5 hover:bg-[color-mix(in_srgb,var(--ws-danger)_12%,transparent)] hover:text-[var(--ws-danger)]'
          >
            <LogOut className='size-5 shrink-0' />
            <SidebarText>{tNavigation('logout')}</SidebarText>
            <SidebarTooltip>{tNavigation('logout')}</SidebarTooltip>
          </button>
        </form>
      </div>
    </aside>
  )
}
