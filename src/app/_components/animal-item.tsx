import Image from 'next/image'
import { Card, CardContent } from './ui/card'

interface AnimalItemProps {
  name: string
  description: string
  url: string
}

export function AnimalItem(animal: AnimalItemProps) {
  return (
    <Card>
      <CardContent className="space-y-3 p-3">
        <div className="relative h-[140px] w-full">
          <Image
            src={animal.url}
            alt={animal.name}
            fill
            sizes="(max-width: 768px) 100vw, 210px"
            className="pointer-events-none select-none rounded object-cover"
            priority={false}
            placeholder="blur"
            blurDataURL={animal.url}
          />
        </div>

        <h2 className="truncate text-sm font-bold md:text-xl">
          {animal.name || 'Animal sem nome'}
        </h2>

        <p className="line-clamp-6 text-xs md:text-base">
          {animal.description || 'Sem descrição'}
        </p>
      </CardContent>
    </Card>
  )
}
