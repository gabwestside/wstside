import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils'

function SkeletonCard({
  className,
  children,
}: {
  className?: string
  children: React.ReactNode
}) {
  return (
    <div
      className={cn(
        'rounded-[2rem] border ws-border ws-surface p-5 shadow-xl sm:p-6',
        className,
      )}
    >
      {children}
    </div>
  )
}

function PageHeaderSkeleton({ withAction = false }: { withAction?: boolean }) {
  return (
    <section className='flex flex-col justify-between gap-4 lg:flex-row lg:items-end'>
      <div className='space-y-3'>
        <Skeleton className='h-6 w-28 rounded-full' />
        <Skeleton className='h-9 w-64 rounded-xl sm:h-10 sm:w-80' />
        <Skeleton className='h-4 w-full max-w-xl' />
      </div>

      {withAction ? <Skeleton className='h-11 w-full rounded-2xl sm:w-64' /> : null}
    </section>
  )
}

function TabsSkeleton() {
  return (
    <div className='inline-flex w-full gap-1 rounded-2xl border ws-border ws-surface p-1 shadow-sm sm:w-auto'>
      <Skeleton className='h-9 flex-1 rounded-xl sm:w-32 sm:flex-none' />
      <Skeleton className='h-9 flex-1 rounded-xl sm:w-32 sm:flex-none' />
    </div>
  )
}

function MetricCardSkeleton() {
  return (
    <SkeletonCard>
      <div className='flex items-start justify-between gap-4'>
        <div className='flex-1 space-y-3'>
          <Skeleton className='h-3 w-24' />
          <Skeleton className='h-8 w-36 rounded-lg' />
        </div>
        <Skeleton className='size-11 rounded-2xl' />
      </div>
      <div className='mt-5 space-y-2'>
        <Skeleton className='h-3 w-full' />
        <Skeleton className='h-3 w-2/3' />
      </div>
    </SkeletonCard>
  )
}

function ListRowsSkeleton({ rows = 4 }: { rows?: number }) {
  return (
    <div className='space-y-3'>
      {Array.from({ length: rows }).map((_, index) => (
        <div
          key={index}
          className='flex items-center gap-3 rounded-[1.25rem] border ws-border ws-surface-muted p-4'
        >
          <Skeleton className='size-10 shrink-0 rounded-2xl' />
          <div className='flex-1 space-y-2'>
            <Skeleton className='h-4 w-1/2' />
            <Skeleton className='h-3 w-1/3' />
          </div>
          <Skeleton className='h-5 w-20' />
        </div>
      ))}
    </div>
  )
}

function FormSkeleton({ fields = 4 }: { fields?: number }) {
  return (
    <SkeletonCard>
      <div className='space-y-2'>
        <Skeleton className='h-7 w-48 rounded-lg' />
        <Skeleton className='h-4 w-64' />
      </div>
      <div className='mt-6 space-y-4'>
        {Array.from({ length: fields }).map((_, index) => (
          <div key={index} className='space-y-2'>
            <Skeleton className='h-3 w-24' />
            <Skeleton className='h-11 w-full rounded-2xl' />
          </div>
        ))}
        <Skeleton className='h-12 w-full rounded-2xl' />
      </div>
    </SkeletonCard>
  )
}

function SrLoading() {
  return <span className='sr-only'>Carregando...</span>
}

export function PageSkeleton() {
  return (
    <div className='space-y-6' aria-busy='true'>
      <SrLoading />
      <PageHeaderSkeleton />
      <section className='grid gap-4 md:grid-cols-2 xl:grid-cols-3'>
        <MetricCardSkeleton />
        <MetricCardSkeleton />
        <MetricCardSkeleton />
      </section>
      <SkeletonCard>
        <ListRowsSkeleton rows={3} />
      </SkeletonCard>
    </div>
  )
}

export function DashboardSkeleton() {
  return (
    <div className='space-y-5 pb-6' aria-busy='true'>
      <SrLoading />
      <section className='flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between'>
        <div className='flex items-center gap-4'>
          <Skeleton className='size-14 rounded-[1.5rem]' />
          <div className='space-y-2'>
            <Skeleton className='h-4 w-40' />
            <Skeleton className='h-9 w-64 rounded-xl sm:h-10' />
          </div>
        </div>
        <Skeleton className='h-8 w-40 rounded-full' />
      </section>

      <section className='grid gap-4 lg:grid-cols-3'>
        <MetricCardSkeleton />
        <MetricCardSkeleton />
        <MetricCardSkeleton />
      </section>

      <section className='grid gap-4 xl:grid-cols-[1.25fr_0.75fr]'>
        <SkeletonCard>
          <div className='space-y-2'>
            <Skeleton className='h-7 w-48 rounded-lg' />
            <Skeleton className='h-4 w-64' />
          </div>
          <Skeleton className='mt-6 h-56 w-full rounded-[1.5rem]' />
        </SkeletonCard>
        <SkeletonCard>
          <Skeleton className='h-7 w-40 rounded-lg' />
          <div className='mt-6 space-y-5'>
            {Array.from({ length: 3 }).map((_, index) => (
              <div key={index} className='space-y-2'>
                <div className='flex justify-between'>
                  <Skeleton className='h-4 w-28' />
                  <Skeleton className='h-4 w-12' />
                </div>
                <Skeleton className='h-2 w-full rounded-full' />
              </div>
            ))}
          </div>
        </SkeletonCard>
      </section>

      <section className='grid gap-4 xl:grid-cols-[0.9fr_1.1fr]'>
        <SkeletonCard>
          <Skeleton className='mb-6 h-7 w-44 rounded-lg' />
          <ListRowsSkeleton rows={3} />
        </SkeletonCard>
        <SkeletonCard>
          <div className='flex items-center gap-3'>
            <Skeleton className='size-11 rounded-2xl' />
            <Skeleton className='h-7 w-40 rounded-lg' />
          </div>
          <div className='mt-6 space-y-2'>
            <Skeleton className='h-4 w-full' />
            <Skeleton className='h-4 w-11/12' />
            <Skeleton className='h-4 w-3/4' />
          </div>
        </SkeletonCard>
      </section>
    </div>
  )
}

export function FinancesSkeleton() {
  return (
    <div className='space-y-6' aria-busy='true'>
      <SrLoading />
      <TabsSkeleton />
      <PageHeaderSkeleton />

      <section className='grid gap-4 md:grid-cols-2 xl:grid-cols-4'>
        <MetricCardSkeleton />
        <MetricCardSkeleton />
        <MetricCardSkeleton />
        <MetricCardSkeleton />
      </section>

      <section className='grid gap-4 xl:grid-cols-[0.9fr_1.1fr]'>
        <FormSkeleton fields={3} />
        <SkeletonCard>
          <div className='mb-6 space-y-2'>
            <Skeleton className='h-7 w-44 rounded-lg' />
            <Skeleton className='h-4 w-60' />
          </div>
          <ListRowsSkeleton rows={4} />
        </SkeletonCard>
      </section>
    </div>
  )
}

export function BudgetSkeleton() {
  return (
    <div className='space-y-6' aria-busy='true'>
      <SrLoading />
      <TabsSkeleton />
      <PageHeaderSkeleton withAction />

      <div className='grid gap-4 xl:grid-cols-[0.8fr_1.2fr] xl:items-start'>
        <div className='order-2 grid gap-4 md:grid-cols-3 xl:order-1 xl:col-span-2'>
          <MetricCardSkeleton />
          <MetricCardSkeleton />
          <MetricCardSkeleton />
        </div>

        <div className='order-1 xl:order-2'>
          <FormSkeleton fields={4} />
        </div>

        <div className='order-3'>
          <SkeletonCard>
            <Skeleton className='mb-6 h-7 w-48 rounded-lg' />
            <div className='space-y-5'>
              {Array.from({ length: 4 }).map((_, index) => (
                <div key={index} className='space-y-2'>
                  <div className='flex justify-between'>
                    <Skeleton className='h-4 w-32' />
                    <Skeleton className='h-4 w-16' />
                  </div>
                  <Skeleton className='h-2 w-full rounded-full' />
                </div>
              ))}
            </div>
          </SkeletonCard>
        </div>
      </div>

      <SkeletonCard>
        <Skeleton className='mb-6 h-7 w-40 rounded-lg' />
        <ListRowsSkeleton rows={4} />
      </SkeletonCard>
    </div>
  )
}

export function MenuSkeleton() {
  return (
    <div className='space-y-4 sm:space-y-6' aria-busy='true'>
      <SrLoading />
      <PageHeaderSkeleton />

      <section className='grid gap-4 xl:grid-cols-[0.85fr_1.15fr]'>
        <SkeletonCard className='rounded-[1.5rem] shadow-none sm:rounded-[2rem]'>
          <Skeleton className='size-10 rounded-2xl sm:size-12' />
          <div className='mt-4 space-y-2'>
            <Skeleton className='h-7 w-40 rounded-lg' />
            <Skeleton className='h-4 w-full' />
          </div>
          <Skeleton className='mt-6 h-24 w-full rounded-[1.25rem]' />
        </SkeletonCard>

        <SkeletonCard className='rounded-[1.5rem] shadow-none sm:rounded-[2rem]'>
          <div className='space-y-2'>
            <Skeleton className='h-7 w-32 rounded-lg' />
            <Skeleton className='h-4 w-56' />
          </div>
          <div className='mt-6 grid gap-3 sm:grid-cols-2'>
            {Array.from({ length: 4 }).map((_, index) => (
              <Skeleton key={index} className='h-20 rounded-[1.25rem]' />
            ))}
          </div>
        </SkeletonCard>

        <SkeletonCard className='rounded-[1.5rem] shadow-none sm:rounded-[2rem] xl:col-span-2'>
          <div className='space-y-2'>
            <Skeleton className='h-7 w-32 rounded-lg' />
            <Skeleton className='h-4 w-56' />
          </div>
          <div className='mt-6 grid gap-3 sm:grid-cols-3'>
            {Array.from({ length: 3 }).map((_, index) => (
              <Skeleton key={index} className='h-14 rounded-2xl' />
            ))}
          </div>
        </SkeletonCard>
      </section>
    </div>
  )
}

export function AppShellSkeleton() {
  return (
    <div className='min-h-svh ws-app-bg' aria-busy='true'>
      <aside className='fixed inset-y-0 left-0 z-40 hidden w-72 sidebar-collapsed:w-20 border-r ws-sidebar ws-border px-5 sidebar-collapsed:px-4 py-6 shadow-2xl backdrop-blur-xl lg:flex lg:flex-col'>
        <div className='flex items-center gap-3 px-2 sidebar-collapsed:px-0.5'>
          <Skeleton className='size-11 shrink-0 rounded-2xl' />
          <div className='space-y-2 sidebar-collapsed:hidden'>
            <Skeleton className='h-4 w-24' />
            <Skeleton className='h-3 w-32' />
          </div>
        </div>

        <Skeleton className='mt-8 h-20 w-full rounded-[1.75rem]' />

        <div className='mt-8 grid gap-2'>
          {Array.from({ length: 5 }).map((_, index) => (
            <Skeleton key={index} className='h-11 w-full rounded-2xl' />
          ))}
        </div>

        <Skeleton className='mt-auto h-20 w-full rounded-[1.75rem]' />
      </aside>

      <div className='lg:pl-72 lg:sidebar-collapsed:pl-20'>
        <main className='mx-auto min-h-svh w-full max-w-7xl px-4 pb-28 pt-5 sm:px-6 lg:px-8 lg:pb-10 lg:pt-8'>
          <PageSkeleton />
        </main>
      </div>

      <div className='fixed inset-x-3 bottom-3 z-50 rounded-[2rem] border ws-sidebar ws-border p-2 shadow-2xl backdrop-blur-xl lg:hidden'>
        <div className='grid grid-cols-5 gap-1'>
          {Array.from({ length: 5 }).map((_, index) => (
            <Skeleton key={index} className='h-14 rounded-2xl' />
          ))}
        </div>
      </div>
    </div>
  )
}
