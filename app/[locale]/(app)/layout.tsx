import type { ReactNode } from "react"
import { Suspense } from 'react'

import { PrivateAppLayout } from "@/components/layout/private-app-layout"
import { AppShellSkeleton } from "@/components/layout/page-skeletons"

export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<AppShellSkeleton />}>
      <PrivateAppLayout>{children}</PrivateAppLayout>
    </Suspense>
  )
}