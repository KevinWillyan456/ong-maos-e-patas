import { MenuSquareIcon } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { Button } from './ui/button'

const links = [
  { href: '/adotar', label: 'Adotar' },
  { href: '/perdidos', label: 'Perdidos' }
] as const

export function Header() {
  return (
    <header className="flex h-20 w-full items-center bg-primary lg:px-20">
      <nav className="flex w-full items-center justify-between gap-10 px-5 lg:justify-start">
        <Link href="/" className="cursor-pointer">
          <div className="relative h-[46px] w-[210px]">
            <Image
              src="/logo.svg"
              alt="Ong Mãos e Patas"
              fill
              className="pointer-events-none object-cover"
              priority
            />
          </div>
        </Link>

        <MenuSquareIcon
          size={40}
          strokeWidth={1.5}
          className="cursor-pointer text-white lg:hidden"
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
          <Button className="bg-secondary text-white hover:bg-secondary-foreground">
            Entrar
          </Button>
        </Link>

        <Link href="/register">
          <Button className="bg-accent text-white hover:bg-secondary-foreground">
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
