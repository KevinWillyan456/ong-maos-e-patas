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
import { fetchHandler } from '@/app/_lib/api'
import Image from 'next/image'
import Link from 'next/link'
import { use, useEffect, useState } from 'react'
import { AnimalItem } from '../_components/animal-item'
import { AnimalAdoptCustom } from '../page'

interface AdoptAnimalProps {
  id: string
}

const limitAnimals = 4

function formatMessageToWhatsApp(name: string): string {
  return `Olá, gostaria de adotar o animal chamado ${name} que vi no site da ONG Mãos e Patas. Poderia me dar mais informações?`
}

export default function AdoptAnimal({
  params
}: {
  params: Promise<AdoptAnimalProps>
}) {
  const { id } = use(params)
  const [animal, setAnimal] = useState<AnimalAdoptCustom | null>(null)
  const [error, setError] = useState<string | null>(null)

  const [animals, setAnimals] = useState<AnimalAdoptCustom[]>([])

  useEffect(() => {
    const fetchAnimals = async () => {
      const data = await fetchHandler(`/adopt?limit=${limitAnimals}`)
      setAnimals(data)
    }

    fetchAnimals()
  }, [])

  useEffect(() => {
    async function fetchAnimal() {
      try {
        const data = await fetchHandler(`/animal?id=${id}`)

        if (data.error) {
          setError(data.error)
          return
        }

        setAnimal(data)
      } catch (error) {
        console.error(error)
      }
    }

    fetchAnimal()
  }, [id])

  if (!animal) {
    return (
      <Card
        className="animate-enter-from-center absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"
        style={{ maxWidth: '600px', width: 'calc(100% - 40px)' }}
      >
        <CardContent className="p-8">
          {error ? (
            <div className="flex flex-col items-center gap-4">
              <h2 className="text-center text-2xl font-bold lg:text-start lg:text-4xl">
                {error}
              </h2>
              <p className="text-center lg:text-lg">
                O animal que você está procurando não foi encontrado.
              </p>
              <Button asChild>
                <Link href="/adopt">Voltar</Link>
              </Button>
            </div>
          ) : (
            <p className="animate-pulse text-center text-2xl">
              Carregando... 🐾
            </p>
          )}
        </CardContent>
      </Card>
    )
  }

  return (
    <>
      <div className="mx-auto w-full max-w-[1300px] p-5">
        <Card className="animate-enter-from-center mb-6 rounded-2xl">
          <CardContent className="px-5 py-6">
            <h2 className="text-primary truncate text-center text-3xl font-bold lg:text-start">
              Conheça {animal.gender === 'MALE' ? 'o' : 'a'} {animal.name}! 🐾
            </h2>
          </CardContent>
        </Card>

        <div className="animate-enter-from-center">
          <div className="flex w-full flex-col gap-8 lg:flex-row">
            <Card className="w-full rounded-2xl lg:max-w-[580px]">
              <CardContent className="flex w-full flex-col gap-4 p-4">
                <div className="relative aspect-4/3 w-full shrink-0 overflow-hidden rounded-xl sm:h-[364px]">
                  <Image
                    src={animal.images[0].url}
                    fill
                    className="pointer-events-none rounded-xl object-cover select-none"
                    sizes="(max-width: 540px) 100vw, 540px"
                    priority={false}
                    placeholder="blur"
                    blurDataURL={animal.images[0].url}
                    alt={animal.name}
                  />
                </div>

                <div className="flex w-full gap-3 overflow-x-auto pb-2">
                  <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg lg:w-[98.40px]">
                    <div className="absolute z-10 flex h-full w-full cursor-pointer items-center justify-center rounded-lg bg-black/40">
                      <PlayIcon />
                    </div>
                    <Image
                      src={animal.images[0].url}
                      fill
                      className="pointer-events-none h-20 rounded-lg object-cover select-none"
                      sizes="(max-width: 98.40px) 100vw, 98.40px"
                      priority={false}
                      placeholder="blur"
                      blurDataURL={animal.images[0].url}
                      alt={animal.name}
                    />
                  </div>
                  {[...Array(5)].map((_, index) => (
                    <div
                      key={index}
                      className="relative h-16 w-16 shrink-0 cursor-pointer overflow-hidden rounded-lg lg:w-[98.40px]"
                    >
                      <Image
                        src={animal.images[0].url}
                        fill
                        className="pointer-events-none h-20 rounded-lg object-cover select-none"
                        sizes="(max-width: 98.40px) 100vw, 98.40px"
                        priority={false}
                        placeholder="blur"
                        blurDataURL={animal.images[0].url}
                        alt={animal.name}
                      />
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card className="w-full rounded-2xl">
              <CardContent className="flex h-full w-full flex-col justify-between space-y-6 p-6">
                <div className="flex flex-col gap-8">
                  <div className="flex flex-col gap-5">
                    <div className="flex flex-col gap-2">
                      <h1 className="text-2xl font-bold md:text-3xl">
                        {animal.name}
                      </h1>
                      <div className="text-xs font-normal text-black/70 md:text-base">
                        Publicado em{' '}
                        {new Intl.DateTimeFormat('pt-BR', {
                          day: '2-digit',
                          month: 'long',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        }).format(new Date(animal.createdAt))}
                      </div>
                    </div>
                    <div className="flex flex-wrap items-start justify-start gap-3">
                      <Badge>
                        {animal.species === 'DOG'
                          ? 'Cachorro'
                          : animal.species === 'CAT'
                            ? 'Gato'
                            : animal.species === 'BIRD'
                              ? 'Pássaro'
                              : animal.species === 'RODENT'
                                ? 'Roedor'
                                : animal.species === 'REPTILE'
                                  ? 'Réptil'
                                  : animal.species === 'AMPHIBIAN'
                                    ? 'Anfíbio'
                                    : animal.species === 'FISH'
                                      ? 'Peixe'
                                      : 'Outro'}
                      </Badge>
                      <Badge>
                        {animal.gender === 'MALE' ? 'Macho' : 'Fêmea'}
                      </Badge>
                      <Badge>
                        {animal.animalSize === 'SMALL'
                          ? 'Pequeno'
                          : animal.animalSize === 'MEDIUM'
                            ? 'Médio'
                            : animal.animalSize === 'LARGE'
                              ? 'Grande'
                              : 'Gigante'}
                      </Badge>
                      <Badge>{animal.age} anos</Badge>
                      <Badge>{animal.breed}</Badge>
                    </div>
                    <div className="text-base text-black/80 md:text-lg">
                      {animal.description}
                    </div>
                    <div className="mt-2 text-xl font-bold text-black">
                      Características
                    </div>
                    <div className="flex flex-wrap justify-start gap-2">
                      {animal.features.map((feature) => (
                        <Badge variant="secondary" key={feature.id}>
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
                    className="rounded-xl"
                    style={{
                      width: 'calc(100% - 2rem)'
                    }}
                  >
                    <AlertDialogHeader>
                      <AlertDialogTitle className="text-xl">
                        Que tal conversar com o dono do animal?
                      </AlertDialogTitle>
                      <AlertDialogDescription className="text-base">
                        Entre em contato com o dono.
                      </AlertDialogDescription>
                    </AlertDialogHeader>

                    <AlertDialogFooter>
                      <AlertDialogCancel>Fechar</AlertDialogCancel>
                      <AlertDialogAction
                        className="bg-green-800 hover:bg-green-800/90"
                        onClick={() =>
                          window.open(
                            `https://api.whatsapp.com/send?phone=5511999999999&text=${encodeURIComponent(
                              formatMessageToWhatsApp(animal.name)
                            )}`,
                            '_blank'
                          )
                        }
                      >
                        <span className="flex items-center gap-2">
                          <WhatsAppIcon />
                          WhatsApp
                        </span>
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </CardContent>
            </Card>
          </div>
        </div>

        <Card className="border-primary/20 animate-enter-from-center my-8 rounded-2xl border shadow-lg">
          <CardContent className="px-6 py-8">
            <h2 className="text-primary text-center text-2xl font-bold lg:text-start lg:text-3xl">
              Veja outros amigos para adoção!
            </h2>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {!animals.length ? (
            <Card className="animate-enter-from-center col-span-full p-4">
              <CardContent>
                <p className="col-span-full text-center text-lg">
                  Não foi possível carregar os animais. Tente novamente mais
                  tarde.
                </p>
              </CardContent>
            </Card>
          ) : (
            animals.map((animal) => (
              <AnimalItem key={animal.id} animal={animal} />
            ))
          )}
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
