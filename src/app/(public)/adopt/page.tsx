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
        <Card className="border-primary/20 mb-4 rounded-2xl border shadow-lg">
          <CardContent className="px-5 py-6">
            <h2 className="text-primary text-center text-2xl font-bold lg:text-start lg:text-3xl">
              Veja os Animais Disponíveis para Adoção
            </h2>
          </CardContent>
        </Card>

        <div className="flex flex-col gap-4 md:flex-row">
          <Card className="border-primary/20 flex h-[535px] w-full shrink-0 items-center justify-center rounded-2xl border text-2xl text-gray-500 italic shadow-md md:h-[547px] md:w-[308px]">
            Filtros
          </Card>

          <div className="flex w-full flex-col gap-4">
            <Card className="border-primary/20 rounded-xl border shadow-md">
              <CardContent className="p-5 text-base md:text-xl">
                {animals.length > 0 && animals.length === 1
                  ? '1 Animal Encontrado'
                  : animals.length === 0
                    ? 'Nenhum Animal Encontrado'
                    : `${animals.length} Animais Encontrados`}
              </CardContent>
            </Card>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3">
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
