import { ThemeProvider } from '@/components/theme-provider'
import { SIDEBAR_INIT_SCRIPT } from '@/lib/sidebar'
import { DEFAULT_WSTSIDE_THEME, WSTSIDE_THEME_VALUES } from '@/lib/themes'

import './globals.css'

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang='pt-BR' suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: SIDEBAR_INIT_SCRIPT }} />
      </head>
      <body className='min-h-svh bg-background text-foreground antialiased'>
        <ThemeProvider
          attribute='class'
          defaultTheme={DEFAULT_WSTSIDE_THEME}
          themes={[...WSTSIDE_THEME_VALUES]}
          enableSystem={false}
          disableTransitionOnChange
        >
          {children}
        </ThemeProvider>
      </body>
    </html>
  )
}
