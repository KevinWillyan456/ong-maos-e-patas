'use client'

import { ChevronUpIcon } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { useEffect, useState } from 'react'

const linksFooter = [
  {
    id: 1,
    title: 'Adote',
    links: [{ href: '/', label: 'Abrir página de adoção' }]
  },
  {
    id: 2,
    title: 'Divulge um animal',
    links: [{ href: '/', label: 'Abrir página de divulgação' }]
  },
  {
    id: 3,
    title: 'Colabore',
    links: [{ href: '/', label: 'Doe qualquer valor' }]
  },
  {
    id: 4,
    title: 'Sobre',
    links: [
      { href: '/', label: 'Sobre nós' },
      { href: '/', label: 'Perguntas frequentes' }
    ]
  },
  {
    id: 5,
    title: 'Perfil',
    links: [
      { href: '/', label: 'Minha página de perfil' },
      { href: '/register', label: 'Cadastrar-se' },
      { href: '/login', label: 'Entrar' }
    ]
  }
] as const

export function Footer() {
  return (
    <>
      <footer className="bg-secondary border-primary/20 flex w-full items-center rounded-t-3xl border-t-4 p-5 shadow-2xl">
        <div className="flex w-full flex-col items-center gap-7 self-stretch md:mx-auto md:max-w-[1300px] md:px-5">
          <div className="flex w-full flex-col items-center justify-center gap-10 text-center md:flex-row md:items-start md:justify-between md:text-start">
            {linksFooter.map((links) => (
              <NavLink title={links.title} key={links.id} links={links.links} />
            ))}
          </div>

          <div className="flex items-center gap-6">
            <Link
              href="https://www.instagram.com/ongmaosepatasnavirai"
              className="transition-transform hover:scale-110"
              target="_blank"
              rel="noopener noreferrer"
            >
              <svg
                width="23"
                height="22"
                viewBox="0 0 23 22"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M17 5.5H17.01M6.5 1H16.5C19.2614 1 21.5 3.23858 21.5 6V16C21.5 18.7614 19.2614 21 16.5 21H6.5C3.73858 21 1.5 18.7614 1.5 16V6C1.5 3.23858 3.73858 1 6.5 1ZM15.5 10.37C15.6234 11.2022 15.4813 12.0522 15.0938 12.799C14.7063 13.5458 14.0931 14.1514 13.3416 14.5297C12.5901 14.9079 11.7384 15.0396 10.9078 14.9059C10.0771 14.7723 9.30976 14.3801 8.71484 13.7852C8.11992 13.1902 7.72773 12.4229 7.59407 11.5922C7.4604 10.7616 7.59207 9.90989 7.97033 9.15837C8.34859 8.40685 8.95419 7.79374 9.70098 7.40624C10.4478 7.01874 11.2978 6.87659 12.13 7C12.9789 7.12588 13.7649 7.52146 14.3717 8.12831C14.9785 8.73515 15.3741 9.52108 15.5 10.37Z"
                  stroke="white"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </Link>

            <Link
              href="https://www.facebook.com/ongmaosepatasdenaviraims"
              className="transition-transform hover:scale-110"
              target="_blank"
              rel="noopener noreferrer"
            >
              <svg
                width="14"
                height="22"
                viewBox="0 0 14 22"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M12.5 1H9.5C8.17392 1 6.90215 1.52678 5.96447 2.46447C5.02678 3.40215 4.5 4.67392 4.5 6V9H1.5V13H4.5V21H8.5V13H11.5L12.5 9H8.5V6C8.5 5.73478 8.60536 5.48043 8.79289 5.29289C8.98043 5.10536 9.23478 5 9.5 5H12.5V1Z"
                  stroke="white"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </Link>
          </div>

          <div className="flex flex-col items-center gap-3">
            <Image
              className="pointer-events-none rounded-full shadow-lg select-none"
              src="/icon.png"
              alt="Ong Mãos e Patas"
              width={60}
              height={60}
              priority={false}
              placeholder="blur"
              blurDataURL="/icon.png"
            />

            <p className="text-center text-xs font-medium text-white">
              &copy; {new Date().getFullYear()} Todos os direitos reservados.
            </p>
          </div>
        </div>
      </footer>

      <ScrollToTopButton />
    </>
  )
}

interface NavLinkProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  links: (typeof linksFooter)[number]['links']
  title: (typeof linksFooter)[number]['title']
}

function NavLink(props: NavLinkProps) {
  return (
    <div className="space-y-2 text-white">
      <h2 className="text-sm font-bold md:text-base">{props.title}</h2>
      <ul>
        {props.links.map(({ href, label }) => (
          <li key={label}>
            <Link href={href} className="text-sm md:text-base">
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}

function ScrollToTopButton() {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const onScroll = () => {
      setVisible(window.scrollY > 200)
    }
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <button
      type="button"
      aria-label="Voltar ao topo"
      onClick={scrollToTop}
      className={`bg-primary hover:bg-primary-hover fixed right-6 bottom-6 z-50 cursor-pointer rounded-full p-3 shadow-lg transition-all focus:outline-none ${
        visible ? 'opacity-100' : 'pointer-events-none opacity-0'
      }`}
      style={{ transition: 'opacity 0.2s' }}
    >
      <ChevronUpIcon className="text-white" size={28} />
    </button>
  )
}
