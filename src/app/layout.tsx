import type { Metadata } from 'next'
import { Roboto } from 'next/font/google'
import { Header } from './_components/header'
import { AuthProvider } from './_contexts/AuthContext'
import './globals.css'

const roboto = Roboto({
  weight: ['400', '500', '600', '700'],
  subsets: ['latin']
})

export const metadata: Metadata = {
  title: 'Ong Mãos e Patas',
  description: 'Site de adoção de animais'
}

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="pt-br">
      <body className={`${roboto.className} antialiased`}>
        <AuthProvider>
          <Header />
          {children}
        </AuthProvider>
      </body>
    </html>
  )
}
