import { Footer } from '@/app/_components/footer'
import { Card, CardContent } from '@/app/_components/ui/card'
import { Animal, AnimalFeature, AnimalImage } from '@prisma/client'
import { AnimalItem } from './_components/animal-item'

export interface AnimalAdoptCustom {
  animal: Animal & {
    images: AnimalImage[]
    features: AnimalFeature[]
  }
}

export default async function Adopt() {
  const animals: AnimalAdoptCustom[] = await fetch(
    'http://localhost:3000/api/adopt'
  ).then((response) => response.json())

  return (
    <>
      <div className="mx-auto w-full max-w-[1300px] p-5">
        <Card className="mb-2">
          <CardContent className="px-5 py-6">
            <h2 className="text-center text-xl font-bold text-black lg:text-start lg:text-2xl">
              Veja os Animais Disponíveis para Adoção
            </h2>
          </CardContent>
        </Card>

        <div className="flex flex-col gap-2 md:flex-row">
          <Card className="flex h-[535px] w-full shrink-0 items-center justify-center text-2xl italic text-gray-500 md:h-[547px] md:w-[308px]">
            Filtros
          </Card>

          <div className="flex w-full flex-col gap-2">
            <Card>
              <CardContent className="p-5 text-base md:text-xl">
                6 Animais Encontrados
              </CardContent>
            </Card>

            <div className="grid grid-cols-2 gap-2 md:grid-cols-3">
              {animals.map((animal) => (
                <AnimalItem key={animal.animal.id} animal={animal} />
              ))}
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </>
  )
}
