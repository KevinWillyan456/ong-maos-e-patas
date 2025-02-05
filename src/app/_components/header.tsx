import { MenuSquareIcon } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { Button } from './ui/button'

const links = [
  { id: 1, href: '/animals-to-adopt', label: 'Adotar' },
  { id: 2, href: '/lost-animals', label: 'Perdidos' }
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
              className="pointer-events-none select-none object-cover"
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
          {links.map(({ href, label, id }) => (
            <li key={id}>
              <NavLink href={href}>{label}</NavLink>
            </li>
          ))}
        </ul>
      </nav>

      <div className="hidden gap-3 lg:flex">
        <Link href="/login">
          <Button className="bg-secondary text-white hover:bg-secondary-hover">
            Entrar
          </Button>
        </Link>

        <Link href="/register">
          <Button className="bg-accent text-white hover:bg-accent-hover">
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
