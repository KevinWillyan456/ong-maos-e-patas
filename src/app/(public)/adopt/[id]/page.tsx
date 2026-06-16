'use client'

import { Footer } from '@/app/_components/footer'
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle
} from '@/app/_components/ui/alert-dialog'
import { Badge } from '@/app/_components/ui/badge'
import { Button } from '@/app/_components/ui/button'
import { Card, CardContent } from '@/app/_components/ui/card'
import { Input } from '@/app/_components/ui/input'
import { Label } from '@/app/_components/ui/label'
import { fetchHandler } from '@/app/_lib/api'
import Image from 'next/image'
import Link from 'next/link'
import { use, useEffect, useState } from 'react'
import { AnimalItem } from '../_components/animal-item'
import { AnimalAdopt } from '../page'

interface AdoptAnimalProps {
  id: string
}

const limitAnimals = 4
const PLACEHOLDER_IMAGE = 'https://i.ibb.co/N6H40DTf/dog-3.png'

// Mapeamento de espécies
function getSpeciesLabel(species: string): string {
  const speciesMap: Record<string, string> = {
    CACHORRO: 'Cachorro',
    GATO: 'Gato',
    PASSARO: 'Pássaro',
    ROEDOR: 'Roedor',
    REPTIL: 'Réptil',
    PEIXE: 'Peixe',
    AVE: 'Ave',
    OUTRO: 'Outro'
  }
  return speciesMap[species] || 'Outro'
}

// Mapeamento de porte
function getPorteLabel(porte: string | undefined): string {
  if (!porte) return 'Não informado'
  const porteMap: Record<string, string> = {
    PEQUENO: 'Pequeno',
    MEDIO: 'Médio',
    GRANDE: 'Grande'
  }
  return porteMap[porte] || 'Não informado'
}

export const dynamic = 'force-dynamic'

export default function AdoptAnimal({
  params
}: {
  params: Promise<AdoptAnimalProps>
}) {
  const { id } = use(params)
  const [animal, setAnimal] = useState<AnimalAdopt | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [animals, setAnimals] = useState<AnimalAdopt[]>([])
  const [adoptionForm, setAdoptionForm] = useState({
    nome: '',
    email: '',
    telefone: '',
    endereco: '',
    experienciaComAnimais: ''
  })
  const [adoptionSubmitted, setAdoptionSubmitted] = useState(false)
  const [showConfirmation, setShowConfirmation] = useState(false)
  const [isAdoptionModalOpen, setIsAdoptionModalOpen] = useState(false)

  useEffect(() => {
    const fetchAnimals = async () => {
      const response = await fetchHandler(`/adopt?limit=${limitAnimals}`)
      if (response.success && response.data) {
        setAnimals(response.data)
      }
    }

    fetchAnimals()
  }, [])

  useEffect(() => {
    async function fetchAnimal() {
      try {
        const response = await fetchHandler(`/adopt/${id}`)

        if (!response.success) {
          setError(response.error || 'Animal não encontrado')
          return
        }

        setAnimal(response.data)
      } catch (error) {
        console.error(error)
        setError('Erro ao carregar animal')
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
        <CardContent>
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

  const imageUrl = animal.imagens?.[0]?.url || PLACEHOLDER_IMAGE

  return (
    <>
      <div className="mx-auto w-full max-w-[1300px] p-5">
        <Card className="animate-enter-from-center mb-6 rounded-2xl">
          <CardContent>
            <h2 className="text-primary truncate text-center text-3xl font-bold lg:text-start">
              Conheça {animal.genero === 'MACHO' ? 'o' : 'a'}{' '}
              {animal.nome || 'Nosso amigo'}! 🐾
            </h2>
          </CardContent>
        </Card>

        <div className="animate-enter-from-center">
          <div className="flex w-full flex-col gap-4 lg:flex-row">
            <Card className="w-full rounded-2xl lg:max-w-[580px]">
              <CardContent className="flex w-full flex-col">
                <div className="relative aspect-4/3 w-full shrink-0 overflow-hidden rounded-xl sm:h-[364px]">
                  <Image
                    src={imageUrl}
                    fill
                    className="pointer-events-none rounded-xl object-cover select-none"
                    sizes="(max-width: 540px) 100vw, 540px"
                    priority={false}
                    placeholder="blur"
                    blurDataURL={imageUrl}
                    alt={animal.nome || 'Animal'}
                  />
                </div>

                {animal.imagens && animal.imagens.length > 1 && (
                  <div className="flex w-full gap-3 overflow-x-auto pb-2">
                    {animal.imagens.map((img, index) => (
                      <div
                        key={img.id || index}
                        className="relative h-16 w-16 shrink-0 cursor-pointer overflow-hidden rounded-lg lg:w-[98.40px]"
                      >
                        <Image
                          src={img.url}
                          fill
                          className="pointer-events-none h-20 rounded-lg object-cover select-none"
                          sizes="(max-width: 98.40px) 100vw, 98.40px"
                          priority={false}
                          placeholder="blur"
                          blurDataURL={img.url}
                          alt={animal.nome || 'Animal'}
                        />
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            <Card className="w-full rounded-2xl">
              <CardContent className="flex h-full w-full flex-col justify-between space-y-6">
                <div className="flex flex-col gap-8">
                  <div className="flex flex-col gap-5">
                    <div className="flex flex-col gap-2">
                      <h1 className="text-2xl font-bold md:text-3xl">
                        {animal.nome || 'Animal sem nome'}
                      </h1>
                      <div className="text-xs font-normal md:text-base">
                        Publicado em{' '}
                        {new Intl.DateTimeFormat('pt-BR', {
                          day: '2-digit',
                          month: 'long',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        }).format(new Date(animal.criado_em))}
                      </div>
                    </div>
                    <div className="flex flex-wrap items-start justify-start gap-3">
                      <Badge>{getSpeciesLabel(animal.especie)}</Badge>
                      <Badge>
                        {animal.genero === 'MACHO' ? 'Macho' : 'Fêmea'}
                      </Badge>
                      <Badge>{getPorteLabel(animal.porte)}</Badge>
                      {animal.idade && <Badge>{animal.idade} anos</Badge>}
                      {animal.raca && <Badge>{animal.raca}</Badge>}
                    </div>
                    {animal.descricao && (
                      <div className="text-base md:text-lg">
                        {animal.descricao}
                      </div>
                    )}
                    {animal.caracteristicas &&
                      animal.caracteristicas.length > 0 && (
                        <>
                          <div className="mt-2 text-xl font-bold">
                            Características
                          </div>
                          <div className="flex flex-wrap justify-start gap-2">
                            {animal.caracteristicas.map((feature) => (
                              <Badge variant="secondary" key={feature.id}>
                                {feature.nome}
                              </Badge>
                            ))}
                          </div>
                        </>
                      )}
                  </div>
                </div>

                <Button
                  className="w-full"
                  onClick={() => setIsAdoptionModalOpen(true)}
                >
                  Solicitar Adoção
                </Button>

                <AlertDialog
                  open={isAdoptionModalOpen}
                  onOpenChange={(open) => {
                    if (!open) {
                      if (!adoptionSubmitted && !showConfirmation) {
                        setAdoptionForm({
                          nome: '',
                          email: '',
                          telefone: '',
                          endereco: '',
                          experienciaComAnimais: ''
                        })
                      }
                      setTimeout(() => {
                        setAdoptionForm({
                          nome: '',
                          email: '',
                          telefone: '',
                          endereco: '',
                          experienciaComAnimais: ''
                        })
                        setAdoptionSubmitted(false)
                        setShowConfirmation(false)
                      }, 300)
                      setIsAdoptionModalOpen(false)
                    }
                  }}
                >
                  <AlertDialogContent
                    className="max-h-[90vh] overflow-y-auto rounded-xl"
                    style={{
                      width: 'calc(100% - 2rem)'
                    }}
                  >
                    {adoptionSubmitted ? (
                      <>
                        <AlertDialogHeader>
                          <AlertDialogTitle className="text-xl">
                            ✨ Solicitação Enviada com Sucesso!
                          </AlertDialogTitle>
                          <AlertDialogDescription className="text-base">
                            Agradecemos seu interesse em adotar{' '}
                            {animal.genero === 'MACHO' ? 'o' : 'a'}{' '}
                            <strong>{animal.nome}</strong>! 🎉
                          </AlertDialogDescription>
                        </AlertDialogHeader>{' '}
                        <div className="bg-muted my-4 rounded-lg border p-4">
                          <p className="text-muted-foreground text-sm">
                            Sua solicitação foi registrada com sucesso.
                            Entraremos em contato com você em breve!
                          </p>
                        </div>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Fechar</AlertDialogCancel>
                        </AlertDialogFooter>
                      </>
                    ) : showConfirmation ? (
                      <>
                        <AlertDialogHeader>
                          <AlertDialogTitle className="text-xl">
                            Confirmar Solicitação de Adoção
                          </AlertDialogTitle>
                          <AlertDialogDescription className="text-base">
                            Verifique os dados antes de confirmar.
                          </AlertDialogDescription>
                        </AlertDialogHeader>

                        <div className="bg-muted my-4 space-y-3 rounded-lg p-4">
                          <div className="border-primary border-l-4 pl-3">
                            <p className="text-muted-foreground text-xs font-semibold uppercase">
                              Animal
                            </p>
                            <p className="text-foreground text-base font-bold">
                              {animal.genero === 'MACHO' ? 'o' : 'a'}{' '}
                              {animal.nome}
                            </p>
                          </div>

                          <div className="border-border border-b pb-3" />

                          <div className="grid grid-cols-1 gap-2">
                            <div>
                              <p className="text-muted-foreground text-xs font-semibold uppercase">
                                Nome
                              </p>
                              <p className="text-foreground text-sm">
                                {adoptionForm.nome}
                              </p>
                            </div>
                            <div>
                              <p className="text-muted-foreground text-xs font-semibold uppercase">
                                Email
                              </p>
                              <p className="text-foreground text-sm">
                                {adoptionForm.email}
                              </p>
                            </div>
                            <div>
                              <p className="text-muted-foreground text-xs font-semibold uppercase">
                                Telefone
                              </p>
                              <p className="text-foreground text-sm">
                                {adoptionForm.telefone}
                              </p>
                            </div>
                            <div>
                              <p className="text-muted-foreground text-xs font-semibold uppercase">
                                Endereço
                              </p>
                              <p className="text-foreground text-sm">
                                {adoptionForm.endereco}
                              </p>
                            </div>
                          </div>
                        </div>

                        <AlertDialogFooter>
                          <Button
                            variant="outline"
                            type="button"
                            onClick={() => setShowConfirmation(false)}
                          >
                            Voltar e Editar
                          </Button>
                          <Button
                            variant="default"
                            onClick={() => setAdoptionSubmitted(true)}
                          >
                            Confirmar Solicitação
                          </Button>
                        </AlertDialogFooter>
                      </>
                    ) : (
                      <>
                        <AlertDialogHeader>
                          <AlertDialogTitle className="text-xl">
                            Solicitar Adoção de{' '}
                            {animal.genero === 'MACHO' ? 'o' : 'a'}{' '}
                            {animal.nome}
                          </AlertDialogTitle>
                          <AlertDialogDescription className="text-base">
                            Preencha o formulário para solicitar a adoção.
                          </AlertDialogDescription>
                        </AlertDialogHeader>

                        <div className="space-y-4">
                          <div className="space-y-2">
                            <Label htmlFor="nome">Nome completo *</Label>
                            <Input
                              id="nome"
                              placeholder="Seu nome"
                              value={adoptionForm.nome}
                              onChange={(e) =>
                                setAdoptionForm({
                                  ...adoptionForm,
                                  nome: e.target.value
                                })
                              }
                            />
                          </div>

                          <div className="space-y-2">
                            <Label htmlFor="email">Email *</Label>
                            <Input
                              id="email"
                              type="email"
                              placeholder="seu@email.com"
                              value={adoptionForm.email}
                              onChange={(e) =>
                                setAdoptionForm({
                                  ...adoptionForm,
                                  email: e.target.value
                                })
                              }
                            />
                          </div>

                          <div className="space-y-2">
                            <Label htmlFor="telefone">Telefone *</Label>
                            <Input
                              id="telefone"
                              placeholder="(11) 9 9999-9999"
                              value={adoptionForm.telefone}
                              onChange={(e) =>
                                setAdoptionForm({
                                  ...adoptionForm,
                                  telefone: e.target.value
                                })
                              }
                            />
                          </div>

                          <div className="space-y-2">
                            <Label htmlFor="endereco">Endereço *</Label>
                            <Input
                              id="endereco"
                              placeholder="Rua, número, cidade"
                              value={adoptionForm.endereco}
                              onChange={(e) =>
                                setAdoptionForm({
                                  ...adoptionForm,
                                  endereco: e.target.value
                                })
                              }
                            />
                          </div>

                          <div className="space-y-2">
                            <Label htmlFor="experiencia">
                              Experiência com animais
                            </Label>
                            <Input
                              id="experiencia"
                              placeholder="Conte sobre sua experiência..."
                              value={adoptionForm.experienciaComAnimais}
                              onChange={(e) =>
                                setAdoptionForm({
                                  ...adoptionForm,
                                  experienciaComAnimais: e.target.value
                                })
                              }
                            />
                          </div>
                        </div>

                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancelar</AlertDialogCancel>
                          <Button
                            variant="default"
                            onClick={() => {
                              setShowConfirmation(true)
                            }}
                          >
                            Enviar Solicitação
                          </Button>
                        </AlertDialogFooter>
                      </>
                    )}
                  </AlertDialogContent>
                </AlertDialog>
              </CardContent>
            </Card>
          </div>
        </div>

        <Card className="animate-enter-from-center my-8 rounded-2xl border shadow-lg">
          <CardContent>
            <h2 className="text-primary text-center text-2xl font-bold lg:text-start lg:text-3xl">
              Veja outros amigos para adoção!
            </h2>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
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
