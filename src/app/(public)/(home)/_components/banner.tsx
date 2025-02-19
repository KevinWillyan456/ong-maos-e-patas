import { Button } from '@/app/_components/ui/button'
import { Card, CardContent } from '@/app/_components/ui/card'
import { PawPrintIcon, SendIcon } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'

export function Banner() {
  return (
    <section>
      <Card>
        <CardContent className="p-5 sm:p-10">
          <div className="w-full lg:flex lg:items-center lg:justify-between">
            <div className="sm:w-[520px]">
              <h1 className="text-2xl font-bold sm:text-[40px] sm:leading-[48px]">
                Eles precisam de você. Vamos fazer o bem juntos
              </h1>
              <p className="mt-4 text-base sm:text-2xl">
                Juntos, podemos dar a eles a chance de uma vida cheia de amor e
                cuidado
              </p>

              <div className="mt-5 flex flex-col gap-3 sm:mt-10 sm:flex-row">
                <Link href="/adopt">
                  <Button className="w-full bg-primary hover:bg-primary-hover sm:w-auto">
                    <PawPrintIcon />
                    Adotar Agora
                  </Button>
                </Link>

                <Link href="#">
                  <Button className="w-full bg-secondary hover:bg-secondary-hover sm:w-auto">
                    <SendIcon />
                    Colocar para Adoção
                  </Button>
                </Link>
              </div>
            </div>
            <div className="relative hidden h-[320px] w-[320px] lg:block">
              <Image
                className="pointer-events-none select-none object-cover"
                src="/logo-large.png"
                fill
                sizes="(min-width: 1024px) 320px, 100vw"
                alt="Ong Mãos e Patas"
                priority={false}
                placeholder="blur"
                blurDataURL="/logo-large.png"
              />
            </div>
          </div>
        </CardContent>
      </Card>
    </section>
  )
}
