'use client'

import { Footer } from '@/app/_components/footer'
import { Card, CardContent } from '@/app/_components/ui/card'
import { fetchHandler } from '@/app/_lib/api'
import { Animal, AnimalFeature, AnimalImage } from '@prisma/client'
import { useEffect, useState } from 'react'
import { AnimalItem } from './_components/animal-item'

export interface AnimalAdoptCustom extends Animal {
  images: AnimalImage[]
  features: AnimalFeature[]
}

export default function Adopt() {
  const [animals, setAnimals] = useState<AnimalAdoptCustom[]>([])

  useEffect(() => {
    const fetchAnimals = async () => {
      const data = await fetchHandler('/adopt')
      setAnimals(data)
    }

    fetchAnimals()
  }, [])

  return (
    <>
      <div className="mx-auto w-full max-w-[1300px] p-5">
        <Card className="mb-4">
          <CardContent className="px-5 py-6">
            <h2 className="text-primary truncate text-center text-2xl font-bold lg:text-start lg:text-3xl">
              Animais para Adoção
            </h2>
          </CardContent>
        </Card>

        <div className="flex flex-col gap-4 md:flex-row">
          <Card className="flex h-[535px] w-full shrink-0 items-center justify-center text-2xl text-gray-500 italic shadow-md md:h-[547px] md:w-[308px]">
            Filtros
          </Card>

          <div className="flex w-full flex-col gap-4">
            <Card>
              <CardContent className="p-5 text-base md:text-xl">
                {animals.length > 0 && animals.length === 1
                  ? '1 Animal Encontrado'
                  : animals.length === 0
                    ? 'Nenhum Animal Encontrado'
                    : `${animals.length} Animais Encontrados`}
              </CardContent>
            </Card>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 xl:grid-cols-3">
              {animals.map((animal) => (
                <AnimalItem key={animal.id} animal={animal} />
              ))}
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </>
  )
}
