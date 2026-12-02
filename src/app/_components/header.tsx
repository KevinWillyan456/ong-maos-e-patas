'use client'

import {
  ChevronDownIcon,
  ClipboardListIcon,
  LayoutDashboardIcon,
  LogOutIcon,
  MenuSquareIcon,
  PawPrintIcon,
  UserIcon
} from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { useState } from 'react'
import { useAuth } from '../_contexts/AuthContext'
import { Button } from './ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from './ui/dropdown-menu'
import { ModeToggle } from './ui/mode-toggle'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger
} from './ui/sheet'

const links = [
  { id: 2, href: '/adopt', label: 'Adotar', adminOnly: false },
  { id: 3, href: '/admin', label: 'Painel admin', adminOnly: true }
] as const

export function Header() {
  const [openSheet, setOpenSheet] = useState(false)

  const { user, logout } = useAuth()

  // O painel só aparece no menu para administradores
  const visibleLinks = links.filter(
    ({ adminOnly }) => !adminOnly || user?.tipo === 'ADMIN'
  )

  return (
    <header className="bg-primary flex h-20 w-full items-center shadow lg:px-20">
      <nav className="flex w-full items-center justify-between gap-10 px-5 lg:justify-start">
        <Link href="/" className="cursor-pointer">
          <div className="relative h-[46px] w-[210px]">
            <Image
              src="/logo.png"
              alt="Ong Mãos e Patas"
              fill
              className="pointer-events-none object-cover select-none"
              sizes="(max-width: 768px) 100vw, 210px"
              placeholder="blur"
              blurDataURL="/logo.png"
              priority={false}
            />
          </div>
        </Link>

        <Sheet open={openSheet} onOpenChange={setOpenSheet}>
          <SheetTrigger asChild>
            <button className="cursor-pointer lg:hidden">
              <MenuSquareIcon
                size={40}
                strokeWidth={1.5}
                className="shrink-0 text-white"
              />
            </button>
          </SheetTrigger>
          <SheetContent className="p-0">
            <SheetTitle className="px-5 pt-5">Ong Mãos & Patas</SheetTitle>
            <SheetDescription className="px-5">
              Somos uma organização sem fins lucrativos que visa ajudar animais
              em situação de risco.
            </SheetDescription>

            <ul className="my-6 flex flex-col gap-3 border-y px-5 py-3">
              {visibleLinks.map(({ href, label, id }) => (
                <li key={id}>
                  <NavLinkMobile
                    href={href}
                    onClick={() => {
                      setOpenSheet(false)
                    }}
                  >
                    {label}
                  </NavLinkMobile>
                </li>
              ))}
            </ul>

            <div className="flex flex-col gap-3 px-5">
              {user ? (
                <>
                  <h2 className="line-clamp-3">Bem-vindo, {user.nome}!</h2>
                  <Button variant="outline" asChild>
                    <Link
                      href="/minha-conta"
                      onClick={() => setOpenSheet(false)}
                    >
                      Minha conta
                    </Link>
                  </Button>
                  <Button variant="outline" asChild>
                    <Link
                      href="/minhas-solicitacoes"
                      onClick={() => setOpenSheet(false)}
                    >
                      Minhas solicitações
                    </Link>
                  </Button>
                  <Button onClick={logout}>Sair</Button>
                </>
              ) : (
                <>
                  <Button asChild>
                    <Link
                      href="/login"
                      onClick={() => {
                        setOpenSheet(false)
                      }}
                    >
                      Entrar
                    </Link>
                  </Button>

                  <Button asChild>
                    <Link
                      href="/register"
                      onClick={() => {
                        setOpenSheet(false)
                      }}
                    >
                      Cadastrar-se
                    </Link>
                  </Button>
                </>
              )}

              <div className="mt-2 flex items-center gap-2">
                <span className="text-muted-foreground text-sm">Tema:</span>
                <ModeToggle />
              </div>
            </div>
          </SheetContent>
        </Sheet>

        <ul className="hidden lg:flex lg:gap-5">
          {visibleLinks.map(({ href, label, id }) => (
            <li key={id}>
              <NavLink href={href}>{label}</NavLink>
            </li>
          ))}
        </ul>
      </nav>

      <div className="hidden w-md items-center justify-end lg:flex lg:gap-4">
        {user ? (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="secondary" className="max-w-[220px]">
                <span className="truncate">Olá, {user.nome}</span>
                <ChevronDownIcon className="size-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuLabel className="truncate">
                {user.email}
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild>
                <Link href="/minha-conta">
                  <UserIcon /> Minha conta
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href="/minhas-solicitacoes">
                  <ClipboardListIcon /> Minhas solicitações
                </Link>
              </DropdownMenuItem>
              {user.tipo === 'ADMIN' && (
                <DropdownMenuItem asChild>
                  <Link href="/admin">
                    <LayoutDashboardIcon /> Painel administrativo
                  </Link>
                </DropdownMenuItem>
              )}
              <DropdownMenuSeparator />
              <DropdownMenuItem variant="destructive" onClick={logout}>
                <LogOutIcon /> Sair
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        ) : (
          <>
            <Button asChild variant="secondary">
              <Link href="/login">Entrar</Link>
            </Button>

            <Button asChild variant="secondary">
              <Link href="/register">Cadastrar-se</Link>
            </Button>
          </>
        )}

        <ModeToggle />
      </div>
    </header>
  )
}

interface NavLinkProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  href: (typeof links)[number]['href']
}

function NavLink(props: NavLinkProps) {
  return (
    <Link
      className="cursor-pointer text-base font-normal text-white"
      {...props}
    ></Link>
  )
}

function NavLinkMobile(props: NavLinkProps) {
  return (
    <Link
      className="hover:text-primary flex cursor-pointer gap-1 text-base font-normal transition-colors"
      {...props}
    >
      <PawPrintIcon size={20} strokeWidth={1.5} className="shrink-0" />
      {props.children}
    </Link>
  )
}
