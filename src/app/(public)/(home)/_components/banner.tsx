import { Button } from '@/app/_components/ui/button'
import { Card, CardContent } from '@/app/_components/ui/card'
import { PawPrintIcon } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'

export function Banner() {
  return (
    <section className="from-primary to-secondary w-full rounded-3xl bg-linear-to-br via-[#0a0a0a] shadow-lg lg:px-8 lg:py-8">
      <Card className="animate-enter-from-center mx-auto max-w-5xl rounded-3xl border-0 bg-transparent shadow-xl lg:bg-white dark:lg:bg-[#0a0a0a]">
        <CardContent className="p-6 sm:p-12">
          <div className="flex w-full flex-col-reverse gap-8 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex-1">
              <h1 className="md:text-primary mb-2 text-center text-3xl text-[22px] font-extrabold text-white drop-shadow sm:text-5xl sm:leading-tight md:mb-4 md:text-start">
                Eles precisam de você.
              </h1>
              <h1 className="md:text-secondary mb-4 text-center text-3xl text-[22px] font-extrabold text-white drop-shadow sm:text-5xl sm:leading-tight md:text-start">
                Vamos fazer o bem juntos
              </h1>

              <p className="lg:text-muted-foreground mt-2 text-lg text-white sm:text-2xl">
                Juntos, podemos dar a eles a chance de uma vida cheia de amor e
                cuidado.
              </p>
              <div className="mt-8 flex flex-col gap-4 sm:flex-row">
                <Button
                  asChild
                  className="flex w-full items-center justify-center py-6 text-lg"
                >
                  <Link href="/adopt" passHref>
                    <PawPrintIcon className="mr-2" />
                    Adotar Agora
                  </Link>
                </Button>
              </div>
            </div>
            <div className="flex flex-1 items-center justify-center">
              <div className="border-primary/20 relative aspect-square w-5/6 overflow-hidden rounded-full border-4 bg-white shadow-2xl sm:h-80 sm:w-[320px]">
                <Image
                  className="pointer-events-none object-cover select-none"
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
          </div>
        </CardContent>
      </Card>
    </section>
  )
}
