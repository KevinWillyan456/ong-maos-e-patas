import Image from 'next/image'
import { Card, CardContent } from './ui/card'

interface AnimalItemProps {
  name: string
  description: string
  url: string
}

export function AnimalItem(animal: AnimalItemProps) {
  return (
    <Card className="group from-primary/10 to-secondary/10 relative flex flex-col overflow-hidden rounded-3xl border-0 bg-gradient-to-br via-white shadow-xl transition-all duration-300">
      <div className="relative h-full min-h-[220px] w-full md:min-h-[320px]">
        <Image
          src={animal.url}
          alt={animal.name}
          fill
          sizes="(max-width: 768px) 100vw, 420px"
          className="h-full w-full rounded-3xl object-cover shadow-lg transition-transform duration-300"
          priority={false}
          placeholder="blur"
          blurDataURL={animal.url}
        />
        <div className="pointer-events-none absolute inset-0 rounded-3xl bg-gradient-to-t from-black/40 via-black/10 to-transparent" />
      </div>
      <CardContent className="z-10 -mt-10 flex flex-col items-center space-y-4 rounded-b-3xl bg-white/95 px-6 py-8 shadow-xl backdrop-blur-md">
        <h2 className="from-primary to-primary/70 bg-gradient-to-r bg-clip-text text-center text-xl font-extrabold tracking-tight text-transparent drop-shadow-lg md:text-2xl">
          {animal.name || 'Animal sem nome'}
        </h2>
        <p className="text-muted-foreground line-clamp-6 text-center text-sm leading-relaxed font-medium md:text-base">
          {animal.description || 'Sem descrição'}
        </p>
      </CardContent>
    </Card>
  )
}
