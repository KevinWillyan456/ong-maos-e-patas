import { MenuSquareIcon } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { Button } from './ui/button'

const links = [
  { href: '/animals-to-adopt', label: 'Adotar' },
  { href: '/lost-animals', label: 'Perdidos' }
] as const

export function Header() {
  return (
    <header className="flex h-20 w-full items-center bg-primary lg:px-20">
      <nav className="flex w-full items-center justify-between gap-10 px-5 lg:justify-start">
        <Link href="/" className="cursor-pointer">
          <div className="relative h-[46px] w-[210px]">
            <Image
              src="/logo.png"
              alt="Ong Mãos e Patas"
              fill
              className="pointer-events-none object-cover"
              sizes="(max-width: 768px) 100vw, 210px"
              priority
            />
          </div>
        </Link>

        <MenuSquareIcon
          size={40}
          strokeWidth={1.5}
          className="shrink-0 cursor-pointer text-white lg:hidden"
        />

        <ul className="hidden gap-5 lg:flex">
          {links.map(({ href, label }) => (
            <li key={href}>
              <NavLink href={href}>{label}</NavLink>
            </li>
          ))}
        </ul>
      </nav>

      <div className="hidden gap-3 lg:flex">
        <Link href="/login">
          <Button className="hover:bg-secondary-hover bg-secondary text-white">
            Entrar
          </Button>
        </Link>

        <Link href="/register">
          <Button className="hover:bg-accent-hover bg-accent text-white">
            Cadastrar-se
          </Button>
        </Link>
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
