'use client'

import { ChevronDown } from 'lucide-react'
import { type ReactNode, useId, useState } from 'react'

import { cn } from '@/lib/utils'

export type BudgetCategoryAccordionSection = {
  key: string
  label: string
  color: string
  summary: ReactNode
  content: ReactNode
}

type BudgetCategoryAccordionProps = {
  sections: BudgetCategoryAccordionSection[]
  defaultOpen?: string
}

// Header is h-12 (3rem) + 1px top/bottom border. Closed sections collapse to exactly this.
const COLLAPSED_BASIS = 'calc(3rem + 2px)'
const EASING = 'cubic-bezier(0.32, 0.72, 0, 1)'

/**
 * Single-open accordion. The open section grows into the remaining height of
 * the parent and scrolls internally, so the card keeps a fixed size. Opening
 * and closing animate flex-grow, so one section shrinks while the other grows.
 */
export function BudgetCategoryAccordion({ sections, defaultOpen }: BudgetCategoryAccordionProps) {
  const [open, setOpen] = useState<string | null>(defaultOpen ?? sections[0]?.key ?? null)
  const baseId = useId()

  return (
    <div className='flex min-h-0 flex-1 flex-col gap-2'>
      {sections.map((section) => {
        const isOpen = open === section.key
        const buttonId = `${baseId}-${section.key}-button`
        const panelId = `${baseId}-${section.key}-panel`

        return (
          <div
            key={section.key}
            className='flex min-h-0 flex-col overflow-hidden rounded-2xl border ws-border ws-surface-muted motion-reduce:!transition-none'
            style={{
              flexGrow: isOpen ? 1 : 0,
              flexShrink: 0,
              flexBasis: COLLAPSED_BASIS,
              transition: `flex-grow 550ms ${EASING}`,
            }}
          >
            <button
              id={buttonId}
              type='button'
              aria-expanded={isOpen}
              aria-controls={panelId}
              onClick={() => setOpen(isOpen ? null : section.key)}
              className='flex h-12 w-full shrink-0 items-center gap-3 rounded-2xl px-4 text-left transition-colors duration-300 hover:bg-[color-mix(in_srgb,var(--ws-primary)_6%,transparent)]'
            >
              <span className='size-2.5 shrink-0 rounded-full' style={{ background: section.color }} />
              <span
                className='flex-1 truncate text-xs font-black uppercase tracking-wide'
                style={{ color: section.color }}
              >
                {section.label}
              </span>
              <span className='shrink-0 text-xs font-bold ws-muted'>{section.summary}</span>
              <ChevronDown
                className={cn(
                  'size-4 shrink-0 ws-muted transition-transform duration-500 motion-reduce:transition-none',
                  isOpen && 'rotate-180',
                )}
                style={{ transitionTimingFunction: EASING }}
              />
            </button>

            <div
              id={panelId}
              role='region'
              aria-labelledby={buttonId}
              inert={!isOpen}
              className={cn(
                'min-h-0 flex-1 overflow-y-auto px-3 pb-3 transition-[opacity,transform] motion-reduce:transition-none',
                isOpen
                  ? 'translate-y-0 opacity-100 delay-150 duration-500'
                  : '-translate-y-1 opacity-0 duration-200',
              )}
              style={{ transitionTimingFunction: EASING }}
            >
              {section.content}
            </div>
          </div>
        )
      })}
    </div>
  )
}
