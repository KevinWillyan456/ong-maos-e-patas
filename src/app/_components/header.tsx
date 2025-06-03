'use client'

import { MenuSquareIcon, PawPrintIcon } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { useState } from 'react'
import { useAuth } from '../_contexts/AuthContext'
import { Button } from './ui/button'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger
} from './ui/sheet'

const links = [
  { id: 1, href: '/adopt', label: 'Adotar' }
  // { id: 2, href: '/lost-animals', label: 'Perdidos' }
] as const

export function Header() {
  const [openSheet, setOpenSheet] = useState(false)

  const { user, logout } = useAuth()

  return (
    <header className="bg-primary flex h-20 w-full items-center lg:px-20">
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
            <MenuSquareIcon
              size={40}
              strokeWidth={1.5}
              className="shrink-0 cursor-pointer text-white lg:hidden"
            />
          </SheetTrigger>
          <SheetContent className="p-0">
            <SheetTitle className="px-5 pt-5">Ong Mãos & Patas</SheetTitle>
            <SheetDescription className="px-5">
              Somos uma organização sem fins lucrativos que visa ajudar animais
              em situação de risco.
            </SheetDescription>

            <ul className="my-6 flex flex-col gap-3 border-y border-gray-300 px-5 py-3">
              {links.map(({ href, label, id }) => (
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
                  <h2 className="flex text-base font-normal text-black">
                    Bem-vindo, {user.name}!
                  </h2>
                  <Button
                    className="bg-secondary hover:bg-secondary-hover w-full text-white"
                    onClick={logout}
                  >
                    Sair
                  </Button>
                </>
              ) : (
                <>
                  <Link
                    href="/login"
                    onClick={() => {
                      setOpenSheet(false)
                    }}
                  >
                    <Button className="bg-secondary hover:bg-secondary-hover w-full text-white">
                      Entrar
                    </Button>
                  </Link>

                  <Link
                    href="/register"
                    onClick={() => {
                      setOpenSheet(false)
                    }}
                  >
                    <Button className="bg-accent hover:bg-accent-hover w-full text-white">
                      Cadastrar-se
                    </Button>
                  </Link>
                </>
              )}
            </div>
          </SheetContent>
        </Sheet>

        <ul className="hidden lg:flex lg:gap-5">
          {links.map(({ href, label, id }) => (
            <li key={id}>
              <NavLink href={href}>{label}</NavLink>
            </li>
          ))}
        </ul>
      </nav>

      <div className="hidden lg:flex lg:gap-3">
        {user ? (
          <>
            <h2 className="flex text-base font-normal text-white">
              Bem-vindo, {user.name}!
            </h2>
            <Button
              className="bg-secondary hover:bg-secondary-hover text-white"
              onClick={logout}
            >
              Sair
            </Button>
          </>
        ) : (
          <>
            <Link href="/login">
              <Button className="bg-secondary hover:bg-secondary-hover text-white">
                Entrar
              </Button>
            </Link>

            <Link href="/register">
              <Button className="bg-accent hover:bg-accent-hover text-white">
                Cadastrar-se
              </Button>
            </Link>
          </>
        )}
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
      className="hover:text-primary flex cursor-pointer gap-1 text-base font-normal text-black transition-colors"
      {...props}
    >
      <PawPrintIcon size={20} strokeWidth={1.5} className="shrink-0" />
      {props.children}
    </Link>
  )
}
