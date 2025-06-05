import { Footer } from '@/app/_components/footer'
import { Card, CardContent } from '@/app/_components/ui/card'
import {
  HeartHandshakeIcon,
  PawPrintIcon,
  ShieldCheckIcon,
  Users2Icon
} from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { Banner } from './_components/banner'

const animalsCards = [
  {
    id: 1,
    name: 'Salvar uma vida',
    description:
      'Adote e dê uma nova chance a um animal que precisa de cuidado e carinho.',
    url: 'https://i.ibb.co/N6H40DTf/dog-3.png',
    icon: HeartHandshakeIcon
  },
  {
    id: 2,
    name: 'Companheiro fiel',
    description:
      'Adotar é ganhar um amigo leal e amoroso para todos os momentos.',
    url: 'https://i.ibb.co/99sWzZ4h/dog-2.png',
    icon: PawPrintIcon
  },
  {
    id: 3,
    name: 'Combater o abandono',
    description:
      'Ao adotar, você ajuda a diminuir o abandono de animais nas ruas.',
    url: 'https://i.ibb.co/b5sw0jpH/dog-4.png',
    icon: ShieldCheckIcon
  },
  {
    id: 4,
    name: 'Contribuir com a mudança',
    description:
      'Adotar é um ato responsável que incentiva práticas mais humanas.',
    url: 'https://i.ibb.co/8D7RTT5m/dog-8.png',
    icon: Users2Icon
  }
]

export default function Home() {
  return (
    <>
      <div className="mx-auto max-w-[1300px] p-5 md:px-10 md:py-5">
        <div className="space-y-8">
          <Banner />

          <section className="animate-enter-from-center from-primary/10 to-secondary/10 mx-auto my-10 flex max-w-2xl flex-col items-center justify-center gap-6 rounded-3xl bg-gradient-to-br via-white p-6 shadow-xl">
            <h2 className="text-primary text-center text-2xl font-extrabold md:text-3xl">
              Siga-nos nas redes sociais
            </h2>

            <div className="flex flex-col gap-4 md:flex-row md:gap-6">
              <Link
                href="https://www.instagram.com/ongmaosepatasnavirai/"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 rounded-full bg-gradient-to-r from-pink-600 to-yellow-500 px-4 py-3 font-bold text-white shadow-lg transition hover:opacity-90"
              >
                <svg
                  fill="currentColor"
                  width="36"
                  height="36"
                  viewBox="0 0 32 32"
                >
                  <g id="SVGRepo_iconCarrier">
                    <path d="M20.445 5h-8.891A6.559 6.559 0 0 0 5 11.554v8.891A6.559 6.559 0 0 0 11.554 27h8.891a6.56 6.56 0 0 0 6.554-6.555v-8.891A6.557 6.557 0 0 0 20.445 5zm4.342 15.445a4.343 4.343 0 0 1-4.342 4.342h-8.891a4.341 4.341 0 0 1-4.341-4.342v-8.891a4.34 4.34 0 0 1 4.341-4.341h8.891a4.342 4.342 0 0 1 4.341 4.341l.001 8.891z" />

                    <path d="M16 10.312c-3.138 0-5.688 2.551-5.688 5.688s2.551 5.688 5.688 5.688 5.688-2.551 5.688-5.688-2.55-5.688-5.688-5.688zm0 9.163a3.475 3.475 0 1 1-.001-6.95 3.475 3.475 0 0 1 .001 6.95zM21.7 8.991a1.363 1.363 0 1 1-1.364 1.364c0-.752.51-1.364 1.364-1.364z" />
                  </g>
                </svg>
                Instagram
              </Link>
              <Link
                href="https://www.facebook.com/ongmaosepatasdenaviraims/"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 rounded-full bg-blue-600 px-6 py-4 font-bold text-white shadow-lg transition hover:opacity-90"
              >
                <svg
                  width="24"
                  height="24"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path d="M22.675 0h-21.35C.595 0 0 .592 0 1.326v21.348C0 23.408.595 24 1.325 24h11.495v-9.294H9.692v-3.622h3.128V8.413c0-3.1 1.893-4.788 4.659-4.788 1.325 0 2.463.099 2.797.143v3.24l-1.918.001c-1.504 0-1.797.715-1.797 1.763v2.313h3.587l-.467 3.622h-3.12V24h6.116C23.406 24 24 23.408 24 22.674V1.326C24 .592 23.406 0 22.675 0" />
                </svg>
                Facebook
              </Link>
            </div>
          </section>

          <section className="animate-enter-from-center">
            <Card className="from-primary/10 to-secondary/10 rounded-3xl border-0 bg-gradient-to-br via-white shadow-xl">
              <CardContent className="space-y-4 px-8 py-8">
                <h2 className="text-primary text-center text-2xl font-extrabold md:text-3xl">
                  Porque Adotar?
                </h2>
                <p className="text-muted-foreground text-center text-base md:text-lg">
                  Somos uma organização dedicada a promover o bem-estar dos
                  animais. Nossa missão é resgatar, cuidar e encontrar lares
                  amorosos para pets que precisam de uma segunda chance. Juntos,
                  podemos transformar vidas e garantir que cada animal receba o
                  amor e o cuidado que merece.
                </p>
              </CardContent>
            </Card>
          </section>

          <section className="flex flex-col gap-10">
            {animalsCards.map((animal, idx) => {
              const Icon = animal.icon
              return (
                <article
                  key={animal.id}
                  className={`flex flex-col-reverse md:flex-row ${idx % 2 === 1 ? 'md:flex-row-reverse' : ''} group from-primary/10 to-secondary/10 animate-enter-from-center relative mx-auto w-full max-w-4xl items-center justify-center overflow-hidden rounded-3xl bg-gradient-to-br via-white shadow-xl transition-all duration-300 md:p-6`}
                >
                  <div className="flex w-full flex-1 flex-col items-start justify-center px-6 py-8 md:py-14">
                    <div className="mb-4 flex items-center gap-3">
                      <span className="bg-primary/10 inline-flex rounded-full p-2">
                        <Icon className="text-primary" size={36} />
                      </span>
                      <h2 className="text-primary text-2xl font-extrabold tracking-tight drop-shadow-sm md:text-3xl">
                        {animal.name || 'Título do Card'}
                      </h2>
                    </div>
                    <p className="text-muted-foreground text-base leading-relaxed font-medium md:text-lg">
                      {animal.description || 'Sem descrição'}
                    </p>
                  </div>

                  <div className="flex min-h-[220px] w-full flex-1 items-center justify-center p-0 md:min-h-[320px] md:p-4">
                    <div className="relative aspect-4/3 w-full">
                      <Image
                        src={animal.url}
                        alt={animal.name}
                        fill
                        sizes="(max-width: 768px) 100vw, 420px"
                        className="pointer-events-none rounded-t-3xl object-cover shadow-lg lg:rounded-3xl"
                        priority={false}
                        placeholder="blur"
                        blurDataURL={animal.url}
                      />
                    </div>
                  </div>
                </article>
              )
            })}
          </section>
        </div>
      </div>

      <Footer />
    </>
  )
}
