import { Footer } from '@/app/_components/footer'
import { Card, CardContent } from '@/app/_components/ui/card'
import {
  HeartHandshakeIcon,
  PawPrintIcon,
  ShieldCheckIcon,
  Users2Icon
} from 'lucide-react'
import Image from 'next/image'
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

          <div>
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
          </div>

          <div className="flex flex-col gap-10">
            {animalsCards.map((animal, idx) => {
              const Icon = animal.icon
              return (
                <section
                  key={animal.id}
                  className={`flex flex-col-reverse md:flex-row ${idx % 2 === 1 ? 'md:flex-row-reverse' : ''} group from-primary/10 to-secondary/10 animate-fade-in relative mx-auto w-full max-w-4xl items-center justify-center overflow-hidden rounded-3xl bg-gradient-to-br via-white shadow-xl transition-all duration-300 md:p-6`}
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
                </section>
              )
            })}
          </div>
        </div>
      </div>
      <Footer />
    </>
  )
}
