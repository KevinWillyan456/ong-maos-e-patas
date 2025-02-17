'use client'

import { Footer } from '@/app/_components/footer'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger
} from '@/app/_components/ui/alert-dialog'
import { Badge } from '@/app/_components/ui/badge'
import { Button } from '@/app/_components/ui/button'
import { Card, CardContent } from '@/app/_components/ui/card'
import Image from 'next/image'
import { useEffect, useState } from 'react'
import { AnimalItem } from '../_components/animal-item'
import { AnimalAdoptCustom } from '../page'

interface AdoptAnimalProps {
  params: {
    id?: string
  }
}

console.error = () => {} // REMOVE THIS LINE AFTER IMPLEMENTING THE FUNCTIONALITY

const animals: AnimalAdoptCustom[] = [
  {
    animal: {
      id: 'c648eb87-4b95-4786-a5bd-37bc39f47c0f',
      name: 'Max',
      species: 'Cachorro',
      breed: 'Golden Retriever',
      age: 4,
      gender: 'Macho',
      description: 'Adora brincar e correr no parque.',
      animalSize: 'Grande',
      createdAt: new Date(),
      updatedAt: new Date(),
      images: [
        {
          id: '5cff4d7b-c529-479e-a056-0f9f73181053',
          url: 'https://i.ibb.co/N6H40DTf/dog-3.png',
          createdAt: new Date(),
          updatedAt: new Date(),
          animalId: 'c648eb87-4b95-4786-a5bd-37bc39f47c0f'
        }
      ],
      features: [
        {
          id: '550300a5-c483-45c0-a43d-f63270188f18',
          name: 'Vacinado',
          createdAt: new Date(),
          updatedAt: new Date(),
          animalId: 'c648eb87-4b95-4786-a5bd-37bc39f47c0f'
        },
        {
          id: '5366d357-02d1-45eb-9f67-e8c9dce913a0',
          name: 'Vermifugado',
          createdAt: new Date(),
          updatedAt: new Date(),
          animalId: 'c648eb87-4b95-4786-a5bd-37bc39f47c0f'
        },
        {
          id: '22bddec6-ede4-4179-a825-6d57b5106b3b',
          name: 'Castrado',
          createdAt: new Date(),
          updatedAt: new Date(),
          animalId: 'c648eb87-4b95-4786-a5bd-37bc39f47c0f'
        }
      ]
    }
  },
  {
    animal: {
      id: '554d8a48-4ec0-415a-98b7-5de3494489cc',
      name: 'Luna',
      species: 'Cachorro',
      breed: 'Poodle',
      age: 3,
      gender: 'Fêmea',
      description: 'Ama receber carinho e atenção.',
      animalSize: 'Pequeno',
      createdAt: new Date(),
      updatedAt: new Date(),
      images: [
        {
          id: 'fb1f9d85-d3c4-45b8-b918-c423c5517b6a',
          url: 'https://i.ibb.co/mrMj3zCr/dog-9.png',
          createdAt: new Date(),
          updatedAt: new Date(),
          animalId: '554d8a48-4ec0-415a-98b7-5de3494489cc'
        }
      ],
      features: [
        {
          id: '4ec044b2-7453-46d3-92e9-bbc322ffc55f',
          name: 'Vacinado',
          createdAt: new Date(),
          updatedAt: new Date(),
          animalId: '554d8a48-4ec0-415a-98b7-5de3494489cc'
        },
        {
          id: 'fd8e776d-04cf-45dd-82ac-e5c6d47d5414',
          name: 'Vermifugado',
          createdAt: new Date(),
          updatedAt: new Date(),
          animalId: '554d8a48-4ec0-415a-98b7-5de3494489cc'
        },
        {
          id: '4e9a7c16-03e5-4ab3-97e1-23697d5ff96b',
          name: 'Castrado',
          createdAt: new Date(),
          updatedAt: new Date(),
          animalId: '554d8a48-4ec0-415a-98b7-5de3494489cc'
        }
      ]
    }
  },
  {
    animal: {
      id: '2d3e8410-8c72-468c-acfd-78e47e3b557a',
      name: 'Spike',
      species: 'Cachorro',
      breed: 'Bulldog',
      age: 4,
      gender: 'Macho',
      description: 'Gosta de passear e conhecer novos lugares.',
      animalSize: 'Médio',
      createdAt: new Date(),
      updatedAt: new Date(),
      images: [
        {
          id: 'cb115dd2-212d-442d-b815-2d1fa4664ec5',
          url: 'https://i.ibb.co/b5sw0jpH/dog-4.png',
          createdAt: new Date(),
          updatedAt: new Date(),
          animalId: '2d3e8410-8c72-468c-acfd-78e47e3b557a'
        }
      ],
      features: [
        {
          id: '8448d4de-de9b-420b-adad-c2a9b60161ae',
          name: 'Vacinado',
          createdAt: new Date(),
          updatedAt: new Date(),
          animalId: '2d3e8410-8c72-468c-acfd-78e47e3b557a'
        },
        {
          id: '8d9fc59c-8f20-458b-a8de-8251eda228a0',
          name: 'Vermifugado',
          createdAt: new Date(),
          updatedAt: new Date(),
          animalId: '2d3e8410-8c72-468c-acfd-78e47e3b557a'
        },
        {
          id: '7d6d199f-7ee4-4a62-beca-c2d1f381aec9',
          name: 'Castrado',
          createdAt: new Date(),
          updatedAt: new Date(),
          animalId: '2d3e8410-8c72-468c-acfd-78e47e3b557a'
        }
      ]
    }
  },
  {
    animal: {
      id: '2dd76c42-00ed-44d0-b229-7df88e64927b',
      name: 'Bella',
      species: 'Cachorro',
      breed: 'Beagle',
      age: 5,
      gender: 'Fêmea',
      description: 'Adora brincar com outros animais.',
      animalSize: 'Grande',
      createdAt: new Date(),
      updatedAt: new Date(),
      images: [
        {
          id: '269a9b25-428f-4018-8474-fd872b7eddeb',
          url: 'https://i.ibb.co/ZRdCTVbY/dog-7.png',
          createdAt: new Date(),
          updatedAt: new Date(),
          animalId: '2dd76c42-00ed-44d0-b229-7df88e64927b'
        }
      ],
      features: [
        {
          id: '10543c9e-03e7-451d-b4c2-b6123e2ce21e',
          name: 'Vacinado',
          createdAt: new Date(),
          updatedAt: new Date(),
          animalId: '2dd76c42-00ed-44d0-b229-7df88e64927b'
        },
        {
          id: '481600c7-7d14-4b6d-ac2c-4102c559b928',
          name: 'Vermifugado',
          createdAt: new Date(),
          updatedAt: new Date(),
          animalId: '2dd76c42-00ed-44d0-b229-7df88e64927b'
        },
        {
          id: '964636d6-02cd-41b8-9e9d-587aa32e066d',
          name: 'Castrado',
          createdAt: new Date(),
          updatedAt: new Date(),
          animalId: '2dd76c42-00ed-44d0-b229-7df88e64927b'
        }
      ]
    }
  },
  {
    animal: {
      id: 'a7ba1aba-3430-40a0-ba48-ca075f04439c',
      name: 'Brutus',
      species: 'Cachorro',
      breed: 'Dalmatian',
      age: 6,
      gender: 'Macho',
      description: 'Gosta de dormir e descansar.',
      animalSize: 'Médio',
      createdAt: new Date(),
      updatedAt: new Date(),
      images: [
        {
          id: '1f8812af-f927-4a58-97a7-9e41d2f9c537',
          url: 'https://i.ibb.co/3YmfBDhr/dog-5.png',
          createdAt: new Date(),
          updatedAt: new Date(),
          animalId: 'a7ba1aba-3430-40a0-ba48-ca075f04439c'
        }
      ],
      features: [
        {
          id: '62ace4f5-ccd6-481f-afb7-d3fc26a88870',
          name: 'Vacinado',
          createdAt: new Date(),
          updatedAt: new Date(),
          animalId: 'a7ba1aba-3430-40a0-ba48-ca075f04439c'
        },
        {
          id: '9e2c57a0-8bf8-4861-a1ff-4181f4d5a8e2',
          name: 'Vermifugado',
          createdAt: new Date(),
          updatedAt: new Date(),
          animalId: 'a7ba1aba-3430-40a0-ba48-ca075f04439c'
        },
        {
          id: '1a89c1ad-3b35-41dc-9776-010922117ad3',
          name: 'Castrado',
          createdAt: new Date(),
          updatedAt: new Date(),
          animalId: 'a7ba1aba-3430-40a0-ba48-ca075f04439c'
        }
      ]
    }
  },
  {
    animal: {
      id: '675d1aff-e117-45d2-b310-8776764e393e',
      name: 'Pingo',
      species: 'Cachorro',
      breed: 'Pug',
      age: 7,
      gender: 'Macho',
      description: 'Ama comer e experimentar novos petiscos.',
      animalSize: 'Grande',
      createdAt: new Date(),
      updatedAt: new Date(),
      images: [
        {
          id: '2232cba4-a9eb-4beb-bd0b-3441e00e1c54',
          url: 'https://i.ibb.co/0RCXcDtC/dog-6.png',
          createdAt: new Date(),
          updatedAt: new Date(),
          animalId: '675d1aff-e117-45d2-b310-8776764e393e'
        }
      ],
      features: [
        {
          id: '78f4c983-db24-438e-8f94-177fa00c3547',
          name: 'Vacinado',
          createdAt: new Date(),
          updatedAt: new Date(),
          animalId: '675d1aff-e117-45d2-b310-8776764e393e'
        },
        {
          id: '8f1f6a97-4166-48ec-b293-4c91f5ddc25b',
          name: 'Vermifugado',
          createdAt: new Date(),
          updatedAt: new Date(),
          animalId: '675d1aff-e117-45d2-b310-8776764e393e'
        },
        {
          id: '02341fdd-aa53-4498-9124-b739ec23dbe5',
          name: 'Castrado',
          createdAt: new Date(),
          updatedAt: new Date(),
          animalId: '675d1aff-e117-45d2-b310-8776764e393e'
        }
      ]
    }
  }
]

export default function AdoptAnimal({ params }: AdoptAnimalProps) {
  const [animal, setAnimal] = useState<AnimalAdoptCustom | null>(null)

  useEffect(() => {
    async function fetchAnimal() {
      try {
        const response = await fetch(`/api/animal?id=${params.id}`)

        if (!response.ok) {
          throw new Error('Erro ao buscar o animal')
        }

        const data: AnimalAdoptCustom = await response.json()

        setAnimal(data)
      } catch (error) {
        console.error(error)
      }
    }

    fetchAnimal()
  }, [params.id])

  if (!animal) {
    return null
  }

  return (
    <>
      <div className="mx-auto w-full max-w-[1300px] p-5">
        <Card className="mb-2">
          <CardContent className="px-5 py-6">
            <h2 className="truncate text-center text-xl font-bold text-black lg:text-start lg:text-2xl">
              Conheça {animal.animal.gender === 'Macho' ? 'o' : 'a'}{' '}
              {animal.animal.name}! 🐾
            </h2>
          </CardContent>
        </Card>

        <div>
          <div className="flex w-full flex-col gap-2 lg:flex-row">
            <Card className="w-full lg:max-w-[580px]">
              <CardContent className="flex w-full flex-col gap-4 p-5">
                <div className="relative h-[200px] w-full shrink-0 rounded-lg sm:h-[364px]">
                  <Image
                    src={animal.animal.images[0].url}
                    fill
                    className="pointer-events-none select-none rounded-lg object-cover"
                    sizes="(max-width: 540px) 100vw, 540px"
                    priority
                    alt={animal.animal.name}
                  />
                </div>

                <div className="flex w-full gap-3 overflow-x-auto [&::-webkit-scrollbar]:hidden">
                  <div className="relative h-16 w-16 shrink-0 rounded-lg lg:w-[98.40px]">
                    <div className="absolute z-10 flex h-full w-full cursor-pointer items-center justify-center rounded-lg bg-black/50">
                      <PlayIcon />
                    </div>
                    <Image
                      src={animal.animal.images[0].url}
                      fill
                      className="pointer-events-none h-20 select-none rounded-lg object-cover"
                      sizes="(max-width: 98.40px) 100vw, 98.40px"
                      priority
                      alt={animal.animal.name}
                    />
                  </div>
                  {[...Array(5)].map((_, index) => (
                    <div
                      key={index}
                      className="relative h-16 w-16 shrink-0 cursor-pointer rounded-lg lg:w-[98.40px]"
                    >
                      <Image
                        src={animal.animal.images[0].url}
                        fill
                        className="pointer-events-none h-20 select-none rounded-lg object-cover"
                        sizes="(max-width: 98.40px) 100vw, 98.40px"
                        priority
                        alt={animal.animal.name}
                      />
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card className="w-full">
              <CardContent className="flex w-full flex-col items-start justify-between p-5 lg:h-[500px]">
                <div className="flex flex-col items-start justify-start gap-8 self-stretch md:h-[310px]">
                  <div className="flex h-[310px] flex-col items-start justify-start gap-4 self-stretch">
                    <div className="flex flex-col justify-start gap-1.5">
                      <h1 className="self-stretch text-xl font-bold text-black md:text-[32px]">
                        {animal.animal.name}
                      </h1>
                      <div className="self-stretch text-xs font-normal text-black md:text-base">
                        Publicado por Matheus em 25 de janeiro de 2025
                      </div>
                    </div>
                    <div className="flex flex-wrap items-start justify-start gap-3">
                      <Badge> {animal.animal.species}</Badge>
                      <Badge> {animal.animal.gender}</Badge>
                      <Badge> {animal.animal.animalSize}</Badge>
                      <Badge> {animal.animal.age} anos</Badge>
                      <Badge> {animal.animal.breed}</Badge>
                    </div>
                    <div className="self-stretch text-sm font-normal leading-normal text-black md:text-base">
                      {animal.animal.description}
                    </div>
                    <div className="self-stretch text-xl font-bold text-black">
                      Características
                    </div>
                    <div className="flex flex-wrap items-start justify-start gap-3">
                      {animal.animal.features.map((feature) => (
                        <Badge
                          className="text-white"
                          variant="secondary"
                          key={feature.id}
                        >
                          {feature.name}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </div>

                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button className="w-full">Entrar em contato</Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent
                    className="rounded-lg"
                    style={{
                      width: 'calc(100% - 2rem)'
                    }}
                  >
                    <AlertDialogHeader>
                      <AlertDialogTitle>
                        Que tal conversar com o dono do animal?
                      </AlertDialogTitle>
                      <AlertDialogDescription>
                        Entre em contato com o dono.
                      </AlertDialogDescription>
                    </AlertDialogHeader>

                    <div className="flex items-center justify-center gap-2 lg:justify-start">
                      <WhatsAppIcon />
                      <p>(79) 93067-3122</p>
                    </div>

                    <AlertDialogFooter>
                      <AlertDialogCancel className="hover:bg-background">
                        Fechar
                      </AlertDialogCancel>
                      <AlertDialogAction className="md:w-[80px]">
                        OK
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </CardContent>
            </Card>
          </div>
        </div>

        <Card className="my-2">
          <CardContent className="px-5 py-6">
            <h2 className="text-center text-xl font-bold text-black lg:text-start lg:text-2xl">
              Veja outros amigos para adoção!
            </h2>
          </CardContent>
        </Card>

        <div className="grid grid-cols-2 gap-2 md:grid-cols-3">
          {animals.map((animal) => (
            <AnimalItem key={animal.animal.id} animal={animal} />
          ))}
        </div>
      </div>

      <Footer />
    </>
  )
}

function PlayIcon() {
  return (
    <svg
      width="42"
      height="42"
      viewBox="0 0 42 42"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M21 41C32.0457 41 41 32.0457 41 21C41 9.9543 32.0457 1 21 1C9.9543 1 1 9.9543 1 21C1 32.0457 9.9543 41 21 41Z"
        stroke="white"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M17 13L29 21L17 29V13Z"
        stroke="white"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function WhatsAppIcon() {
  return (
    <svg
      width="33"
      height="33"
      viewBox="0 0 33 33"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M24.048 18.9251C23.9847 18.8947 21.6154 17.728 21.1943 17.5764C21.0224 17.5147 20.8383 17.4545 20.6425 17.4545C20.3225 17.4545 20.0538 17.6139 19.8444 17.9271C19.6077 18.2789 18.8913 19.1164 18.6699 19.3666C18.641 19.3996 18.6015 19.4391 18.5779 19.4391C18.5567 19.4391 18.19 19.2881 18.079 19.2398C15.5373 18.1358 13.6081 15.4808 13.3436 15.0331C13.3058 14.9687 13.3042 14.9395 13.3039 14.9395C13.3132 14.9054 13.3987 14.8197 13.4428 14.7755C13.5718 14.6478 13.7116 14.4795 13.8469 14.3167C13.911 14.2396 13.9751 14.1623 14.0381 14.0895C14.2344 13.8612 14.3217 13.6839 14.423 13.4786L14.4761 13.3719C14.7235 12.8805 14.5122 12.4658 14.4439 12.3319C14.3879 12.2198 13.3875 9.80534 13.2811 9.55167C13.0253 8.93955 12.6874 8.65454 12.2177 8.65454C12.1741 8.65454 12.2177 8.65454 12.0349 8.66224C11.8124 8.67163 10.6005 8.83118 10.0647 9.16895C9.49644 9.52719 8.53516 10.6691 8.53516 12.6774C8.53516 14.4848 9.68215 16.1914 10.1746 16.8404C10.1869 16.8568 10.2093 16.89 10.2419 16.9377C12.1279 19.692 14.479 21.7332 16.8623 22.6853C19.1569 23.6018 20.2434 23.7078 20.8611 23.7078H20.8612C21.1208 23.7078 21.3286 23.6874 21.5118 23.6693L21.6281 23.6583C22.4208 23.588 24.1627 22.6854 24.5589 21.5843C24.8711 20.717 24.9534 19.7694 24.7457 19.4256C24.6035 19.1917 24.3583 19.0741 24.048 18.9251Z"
        fill="#1BD741"
      />
      <path
        d="M16.5385 0.25C7.73646 0.25 0.575479 7.35717 0.575479 16.093C0.575479 18.9185 1.33163 21.6843 2.76406 24.1049L0.0223456 32.1925C-0.0287258 32.3433 0.00926121 32.51 0.120795 32.6235C0.201307 32.7057 0.31052 32.75 0.422054 32.75C0.464789 32.75 0.507841 32.7436 0.549838 32.7302L8.98296 30.0504C11.2907 31.2834 13.8989 31.9343 16.5386 31.9343C25.3398 31.9344 32.5 24.8279 32.5 16.093C32.5 7.35717 25.3398 0.25 16.5385 0.25ZM16.5385 28.6341C14.0547 28.6341 11.6489 27.9169 9.58094 26.5599C9.5114 26.5142 9.43068 26.4908 9.34943 26.4908C9.30648 26.4908 9.26343 26.4974 9.22154 26.5107L4.99707 27.8535L6.3608 23.8301C6.40491 23.6999 6.38285 23.5563 6.3016 23.4453C4.72683 21.2936 3.89439 18.7513 3.89439 16.093C3.89439 9.17696 9.56649 3.55023 16.5384 3.55023C23.5094 3.55023 29.1809 9.17696 29.1809 16.093C29.181 23.0083 23.5096 28.6341 16.5385 28.6341Z"
        fill="#1BD741"
      />
    </svg>
  )
}
