import { Button } from '@/app/_components/ui/button'
import { Card, CardContent } from '@/app/_components/ui/card'
import { PawPrintIcon } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'

export function Banner() {
  return (
    <section className="from-primary to-secondary via-foreground rounded-3xl bg-gradient-to-br shadow-lg lg:px-8 lg:py-8">
      <Card className="animate-enter-from-center mx-auto max-w-5xl rounded-3xl border-0 bg-transparent shadow-xl lg:bg-white">
        <CardContent className="p-6 sm:p-12">
          <div className="flex w-full flex-col-reverse gap-8 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex-1">
              <h1 className="text-primary mb-4 text-3xl font-extrabold drop-shadow sm:text-5xl sm:leading-tight">
                Eles precisam de você. <br className="hidden sm:block" />
                <span className="text-secondary">Vamos fazer o bem juntos</span>
              </h1>

              <p className="lg:text-muted-foreground mt-2 text-lg text-white sm:text-2xl">
                Juntos, podemos dar a eles a chance de uma vida cheia de amor e
                cuidado.
              </p>
              <div className="mt-8 flex flex-col gap-4 sm:flex-row">
                <Button
                  asChild
                  className="w-full py-6 text-lg transition-all duration-200"
                >
                  <Link href="/adopt" passHref>
                    <PawPrintIcon className="mr-2" />
                    Adotar Agora
                  </Link>
                </Button>
              </div>
            </div>
            <div className="flex flex-1 items-center justify-center">
              <div className="border-primary/20 relative aspect-square w-5/6 overflow-hidden rounded-full border-4 bg-white shadow-2xl sm:h-[320px] sm:w-[320px]">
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
