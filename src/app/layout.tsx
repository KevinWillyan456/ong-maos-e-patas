import type { Metadata } from 'next'
import { Roboto } from 'next/font/google'
import { NuqsAdapter } from 'nuqs/adapters/next/app'
import { Header } from './_components/header'
import { Toaster } from './_components/ui/sonner'
import { ThemeProvider } from './_components/ui/theme-provider'
import { AuthProvider } from './_contexts/AuthContext'
import './globals.css'

const roboto = Roboto({
  weight: ['400', '500', '600', '700'],
  subsets: ['latin']
})

export const metadata: Metadata = {
  title: 'Ong Mãos e Patas',
  description: 'Sistema de Adoção de Animais - Ong Mãos e Patas'
}

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <body className={`${roboto.className} antialiased`}>
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem={false}
          disableTransitionOnChange
        >
          <NuqsAdapter>
            <AuthProvider>
              <Header />
              {children}
              <Toaster position="top-right" />
            </AuthProvider>
          </NuqsAdapter>
        </ThemeProvider>
      </body>
    </html>
  )
}
