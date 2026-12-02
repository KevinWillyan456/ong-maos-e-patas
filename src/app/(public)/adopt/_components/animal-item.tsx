'use client'

import { Button } from '@/app/_components/ui/button'
import { Card, CardContent } from '@/app/_components/ui/card'
import { formatAge } from '@/app/_lib/age'
import { PawPrintIcon } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { AnimalAdopt } from '../page'

export function AnimalItem({ animal }: { animal: AnimalAdopt }) {
  const imageUrl = animal.imagens?.[0]?.url

  return (
    <div className="animate-enter-from-center flex flex-col gap-2">
      <Card className="transition-all duration-200 hover:scale-105 hover:shadow-xl">
        <CardContent className="space-y-3 p-3">
          <Link href={`/adopt/${animal.id}`} passHref className="block">
            <div className="relative aspect-4/3 w-full overflow-hidden rounded-xl shadow-sm">
              {imageUrl ? (
                <Image
                  src={imageUrl}
                  alt={animal.nome || 'Animal sem nome'}
                  fill
                  sizes="(max-width: 768px) 100vw, 220px"
                  className="pointer-events-none object-cover select-none"
                  priority={false}
                />
              ) : (
                <div className="text-muted-foreground flex h-full w-full flex-col items-center justify-center gap-1">
                  <PawPrintIcon className="size-8" aria-hidden="true" />
                  <span className="text-xs font-medium">Sem foto</span>
                </div>
              )}
            </div>
          </Link>

          <h2 className="text-primary truncate text-base font-bold md:text-xl">
            {animal.nome || 'Animal sem nome'}
          </h2>

          <div className="flex items-center justify-between">
            <p className="text-muted-foreground text-xs md:text-base">
              {animal.idade ? formatAge(animal.idade) : 'Idade desconhecida'}
            </p>

            <div>
              {animal.genero === 'MACHO' ? <MaleIcon /> : <FemaleIcon />}
            </div>
          </div>

          <Button
            asChild
            className="bg-primary hover:bg-primary/80 w-full rounded-md text-xs md:text-sm"
          >
            <Link
              href={`/adopt/${animal.id}`}
              passHref
              className="flex items-center justify-center gap-2"
            >
              Ver detalhes
            </Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}

function MaleIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 14 14"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M9.33333 0.666667C9.33333 0.29848 9.6318 0 10 0H12.6667C13.4031 0 14 0.596953 14 1.33333V4C14 4.36819 13.7015 4.66667 13.3333 4.66667C12.9651 4.66667 12.6667 4.36819 12.6667 4V2.27525L9.64473 5.29719C9.6114 5.33055 9.57533 5.3596 9.5374 5.38447C10.2449 6.28947 10.6667 7.4288 10.6667 8.66667C10.6667 11.6122 8.27887 14 5.33333 14C2.38781 14 0 11.6122 0 8.66667C0 5.72113 2.38781 3.33333 5.33333 3.33333C6.5706 3.33333 7.70947 3.75465 8.61427 4.46164C8.63913 4.42359 8.66827 4.38752 8.70167 4.35412L11.7224 1.33333H10C9.6318 1.33333 9.33333 1.03485 9.33333 0.666667ZM5.33333 12.6642C3.12554 12.6642 1.33577 10.8745 1.33577 8.66667C1.33577 6.45887 3.12554 4.6691 5.33333 4.6691C7.54113 4.6691 9.33087 6.45887 9.33087 8.66667C9.33087 10.8745 7.54113 12.6642 5.33333 12.6642Z"
        fill="#007AED"
      />
    </svg>
  )
}

function FemaleIcon() {
  return (
    <svg
      width="11"
      height="16"
      viewBox="0 0 11 16"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M11 5.5C11 8.30521 8.89989 10.6199 6.18619 10.9576C6.18709 10.9716 6.1875 10.9858 6.1875 11V12.375H6.875C7.25471 12.375 7.5625 12.6828 7.5625 13.0625C7.5625 13.4422 7.25471 13.75 6.875 13.75H6.1875V14.4375C6.1875 14.8172 5.87971 15.125 5.5 15.125C5.12029 15.125 4.8125 14.8172 4.8125 14.4375V13.75H4.125C3.74531 13.75 3.4375 13.4422 3.4375 13.0625C3.4375 12.6828 3.74531 12.375 4.125 12.375H4.8125V11C4.8125 10.9858 4.81291 10.9716 4.81381 10.9576C2.10008 10.6199 0 8.30521 0 5.5C0 2.46243 2.46243 0 5.5 0C8.53758 0 11 2.46243 11 5.5ZM1.37751 5.5C1.37751 7.77679 3.22321 9.62246 5.5 9.62246C7.77679 9.62246 9.62246 7.77679 9.62246 5.5C9.62246 3.22321 7.77679 1.37751 5.5 1.37751C3.22321 1.37751 1.37751 3.22321 1.37751 5.5Z"
        fill="#FE73EB"
      />
    </svg>
  )
}
