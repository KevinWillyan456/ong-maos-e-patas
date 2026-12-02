'use client'

import { Button } from '@/app/_components/ui/button'
import { Card, CardContent } from '@/app/_components/ui/card'
import { useAuth } from '@/app/_contexts/AuthContext'
import { cn } from '@/app/_lib/utils'
import {
  ClipboardListIcon,
  ExternalLinkIcon,
  LayoutDashboardIcon,
  PawPrintIcon,
  ShieldAlertIcon
} from 'lucide-react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useEffect } from 'react'

const adminLinks = [
  { id: 1, href: '/admin', label: 'Painel', icon: LayoutDashboardIcon },
  {
    id: 2,
    href: '/admin/animais',
    label: 'Animais',
    icon: PawPrintIcon
  },
  {
    id: 3,
    href: '/admin/solicitacoes',
    label: 'Solicitações',
    icon: ClipboardListIcon
  }
] as const

/**
 * Marca o link atual. O painel (/admin) só fica ativo na própria página para
 * não conflitar com as subseções, que ativam em suas próprias rotas.
 */
function isLinkActive(pathname: string, href: string) {
  return href === '/admin' ? pathname === href : pathname.startsWith(href)
}

/**
 * Layout da área administrativa.
 *
 * O token fica no localStorage, então o guard precisa rodar no cliente: o
 * Next não lê o token no servidor. A proteção real continua no backend,
 * que exige ADMIN nas rotas de administração.
 */
export default function AdminLayout({
  children
}: {
  children: React.ReactNode
}) {
  const { user, isLoading } = useAuth()
  const router = useRouter()
  const pathname = usePathname()

  const isAdmin = user?.tipo === 'ADMIN'

  useEffect(() => {
    if (isLoading) return

    if (!user) {
      router.replace('/login?redirect=/admin')
      return
    }

    if (!isAdmin) router.replace('/')
  }, [isLoading, user, isAdmin, router])

  if (isLoading) {
    return (
      <div className="mx-auto w-full max-w-[1300px] p-5">
        <Card className="rounded-2xl">
          <CardContent>
            <p className="animate-pulse text-center text-2xl">
              Carregando... 🐾
            </p>
          </CardContent>
        </Card>
      </div>
    )
  }

  // Sem sessão de administrador: o effect acima está redirecionando
  if (!user || !isAdmin) {
    return (
      <div className="mx-auto w-full max-w-[1300px] p-5">
        <Card className="animate-enter-from-center rounded-2xl">
          <CardContent className="flex flex-col items-center gap-4 text-center">
            <ShieldAlertIcon className="text-destructive size-10" />
            <h1 className="text-xl font-bold">Acesso restrito</h1>
            <p className="text-muted-foreground max-w-[420px] text-sm">
              Esta área é exclusiva para administradores da ONG.
            </p>
            <Button variant="outline" asChild>
              <Link href="/">Voltar para o site</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="mx-auto w-full max-w-[1300px] p-5">
      <div className="flex flex-col gap-4 lg:flex-row">
        <aside className="w-full shrink-0 lg:w-[260px]">
          <Card className="animate-enter-from-center sticky top-5 rounded-2xl">
            <CardContent className="space-y-1">
              <div className="mb-3 space-y-1 px-3">
                <p className="text-primary text-lg font-bold">Administração</p>
                <p className="text-muted-foreground truncate text-xs">
                  {user.email}
                </p>
              </div>

              <nav className="space-y-1">
                {adminLinks.map(({ id, href, label, icon: Icon }) => (
                  <Link
                    key={id}
                    href={href}
                    className={cn(
                      'flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                      isLinkActive(pathname, href)
                        ? 'bg-primary/10 text-primary'
                        : 'hover:bg-muted'
                    )}
                  >
                    <Icon className="size-4 shrink-0" />
                    {label}
                  </Link>
                ))}
              </nav>

              <div className="border-t pt-3">
                <Link
                  href="/"
                  className="hover:bg-muted flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors"
                >
                  <ExternalLinkIcon className="size-4 shrink-0" />
                  Ver site
                </Link>
              </div>
            </CardContent>
          </Card>
        </aside>

        <main className="min-w-0 flex-1">{children}</main>
      </div>
    </div>
  )
}
