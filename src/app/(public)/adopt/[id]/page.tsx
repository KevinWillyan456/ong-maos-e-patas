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
import { useAuth } from '@/app/_contexts/AuthContext'
import { formatAge } from '@/app/_lib/age'
import { fetchHandler, getAuthToken } from '@/app/_lib/api'
import { PawPrintIcon, TriangleAlert } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { use, useEffect, useState } from 'react'
import { AnimalItem } from '../_components/animal-item'
import { AnimalAdopt } from '../page'

interface AdoptAnimalProps {
  id: string
}

interface EnderecoUsuario {
  id: string
  logradouro: string
  numero: string
  complemento: string | null
  bairro: string
  cidade: string
  estado: string
  cep: string
}

const limitAnimals = 4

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

function formatEndereco(endereco: EnderecoUsuario): string {
  return [
    `${endereco.logradouro}, ${endereco.numero}`,
    endereco.complemento,
    `${endereco.bairro}, ${endereco.cidade} - ${endereco.estado}`,
    `CEP ${endereco.cep}`
  ]
    .filter(Boolean)
    .join(' - ')
}

export const dynamic = 'force-dynamic'

export default function AdoptAnimal({
  params
}: {
  params: Promise<AdoptAnimalProps>
}) {
  const { id } = use(params)
  const { user } = useAuth()
  const router = useRouter()

  const [animal, setAnimal] = useState<AnimalAdopt | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [animals, setAnimals] = useState<AnimalAdopt[]>([])
  const [endereco, setEndereco] = useState<EnderecoUsuario | null>(null)
  const [isAdoptionModalOpen, setIsAdoptionModalOpen] = useState(false)
  const [adoptionSubmitted, setAdoptionSubmitted] = useState(false)
  const [missingAddressDialogOpen, setMissingAddressDialogOpen] =
    useState(false)
  const [isCheckingProfile, setIsCheckingProfile] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [profileError, setProfileError] = useState<string | null>(null)
  const [submitError, setSubmitError] = useState<{
    message: string
    isConflict: boolean
  } | null>(null)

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

  async function handleRequestAdoption() {
    if (!user) return

    const token = getAuthToken()

    if (!token) {
      router.push(`/login?redirect=${encodeURIComponent(`/adopt/${id}`)}`)
      return
    }

    setProfileError(null)
    setIsCheckingProfile(true)

    try {
      const response = await fetchHandler(`/enderecos/usuario/${user.id}`, {
        headers: { Authorization: `Bearer ${token}` }
      })

      if (response.status === 401) {
        router.push(`/login?redirect=${encodeURIComponent(`/adopt/${id}`)}`)
        return
      }

      // Sem endereço cadastrado: confirma com o usuário antes de mandá-lo
      // para a página de dados, em vez de navegar direto
      if (!response.success || !response.data) {
        setMissingAddressDialogOpen(true)
        return
      }

      setEndereco(response.data)
      setSubmitError(null)
      setAdoptionSubmitted(false)
      setIsAdoptionModalOpen(true)
    } catch {
      setProfileError(
        'Não foi possível verificar seu cadastro. Tente novamente.'
      )
    } finally {
      setIsCheckingProfile(false)
    }
  }

  async function handleAdoptionSubmit() {
    const token = getAuthToken()

    if (!token) {
      router.push(`/login?redirect=${encodeURIComponent(`/adopt/${id}`)}`)
      return
    }

    setSubmitError(null)
    setIsSubmitting(true)

    try {
      const response = await fetchHandler(`/adopt/${id}/solicitacao`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` }
      })

      if (!response.success) {
        setSubmitError({
          message: response.error || 'Não foi possível enviar sua solicitação.',
          isConflict: response.status === 409
        })

        if (response.status === 422) {
          setIsAdoptionModalOpen(false)
          setMissingAddressDialogOpen(true)
        }

        return
      }

      setAdoptionSubmitted(true)
    } catch {
      setSubmitError({
        message: 'Erro ao enviar sua solicitação. Tente novamente.',
        isConflict: false
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  function handleModalOpenChange(open: boolean) {
    setIsAdoptionModalOpen(open)

    if (!open) {
      setTimeout(() => {
        setAdoptionSubmitted(false)
        setSubmitError(null)
        setIsSubmitting(false)
      }, 300)
    }
  }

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

  const imageUrl = animal.imagens?.[0]?.url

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
                  {imageUrl ? (
                    <Image
                      src={imageUrl}
                      fill
                      className="pointer-events-none rounded-xl object-cover select-none"
                      sizes="(max-width: 540px) 100vw, 540px"
                      priority={false}
                      alt={animal.nome || 'Animal'}
                    />
                  ) : (
                    <div className="text-muted-foreground flex h-full w-full flex-col items-center justify-center gap-2">
                      <PawPrintIcon className="size-10" aria-hidden="true" />
                      <span className="text-sm font-medium">Sem foto</span>
                    </div>
                  )}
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
                      {animal.idade && <Badge>{formatAge(animal.idade)}</Badge>}
                      {animal.raca && <Badge>{animal.raca}</Badge>}
                      {animal.adotado_em && (
                        <Badge variant="secondary">Adotado</Badge>
                      )}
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

                <div className="space-y-2">
                  {animal.adotado_em ? (
                    <div className="bg-muted/50 rounded-lg border p-4 text-center text-sm">
                      <p className="font-semibold">
                        Este animal já foi adotado 💚
                      </p>
                      <p className="text-muted-foreground mt-1">
                        Ele não está mais disponível para adoção.
                      </p>
                      <Button variant="outline" className="mt-3 w-full" asChild>
                        <Link href="/adopt">Ver outros animais</Link>
                      </Button>
                    </div>
                  ) : user ? (
                    <Button
                      className="w-full"
                      disabled={isCheckingProfile}
                      onClick={handleRequestAdoption}
                    >
                      {isCheckingProfile
                        ? 'Verificando seus dados...'
                        : 'Solicitar Adoção'}
                    </Button>
                  ) : (
                    <>
                      <Button className="w-full" asChild>
                        <Link
                          href={`/login?redirect=${encodeURIComponent(
                            `/adopt/${id}`
                          )}`}
                        >
                          Entrar para solicitar adoção
                        </Link>
                      </Button>
                      <p className="text-muted-foreground text-center text-xs">
                        É preciso ter uma conta para enviar o pedido.{' '}
                        <Link
                          href={`/register?redirect=${encodeURIComponent(
                            `/adopt/${id}`
                          )}`}
                          className="font-bold"
                        >
                          Criar conta
                        </Link>
                      </p>
                    </>
                  )}

                  {profileError && (
                    <p className="text-destructive text-center text-xs">
                      {profileError}
                    </p>
                  )}
                </div>

                <AlertDialog
                  open={isAdoptionModalOpen}
                  onOpenChange={handleModalOpenChange}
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
                            Entraremos em contato com você em breve! Acompanhe
                            em{' '}
                            <Link
                              href="/minhas-solicitacoes"
                              className="text-foreground font-semibold underline"
                            >
                              Minhas solicitações
                            </Link>
                            .
                          </p>
                        </div>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Fechar</AlertDialogCancel>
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
                            Vamos usar os dados da sua conta. Confira antes de
                            enviar.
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
                                {user?.nome}
                              </p>
                            </div>
                            <div>
                              <p className="text-muted-foreground text-xs font-semibold uppercase">
                                Email
                              </p>
                              <p className="text-foreground text-sm">
                                {user?.email}
                              </p>
                            </div>
                            <div>
                              <p className="text-muted-foreground text-xs font-semibold uppercase">
                                Telefone
                              </p>
                              <p className="text-foreground text-sm">
                                {user?.telefone || 'Não informado'}
                              </p>
                            </div>
                            <div>
                              <p className="text-muted-foreground text-xs font-semibold uppercase">
                                Endereço
                              </p>
                              <p className="text-foreground text-sm">
                                {endereco ? formatEndereco(endereco) : '-'}
                              </p>
                            </div>
                          </div>
                        </div>

                        <p className="text-muted-foreground text-xs">
                          Precisa corrigir algo?{' '}
                          <Link
                            href={`/minha-conta?redirect=${encodeURIComponent(
                              `/adopt/${id}`
                            )}`}
                            className="text-foreground font-semibold underline"
                          >
                            Atualizar meus dados
                          </Link>
                        </p>

                        {submitError && (
                          <div
                            role="alert"
                            className="border-destructive/40 bg-destructive/10 flex items-start gap-3 rounded-lg border p-3"
                          >
                            <TriangleAlert className="text-destructive mt-0.5 h-5 w-5 shrink-0" />
                            <div className="space-y-1">
                              <p className="text-foreground text-sm font-semibold">
                                {submitError.isConflict
                                  ? 'Você já tem uma solicitação pendente'
                                  : 'Não foi possível enviar'}
                              </p>
                              <p className="text-muted-foreground text-sm">
                                {submitError.isConflict
                                  ? `Já registramos um pedido de adoção de ${animal.nome || 'nosso amigo'} na sua conta. Nossa equipe vai entrar em contato com você.`
                                  : submitError.message}
                              </p>
                            </div>
                          </div>
                        )}

                        {submitError?.isConflict ? (
                          <AlertDialogFooter>
                            <AlertDialogCancel>Fechar</AlertDialogCancel>
                            <Button variant="default" asChild>
                              <Link href="/minhas-solicitacoes">
                                Ver minhas solicitações
                              </Link>
                            </Button>
                          </AlertDialogFooter>
                        ) : (
                          <AlertDialogFooter>
                            <AlertDialogCancel disabled={isSubmitting}>
                              Cancelar
                            </AlertDialogCancel>
                            <Button
                              variant="default"
                              disabled={isSubmitting}
                              onClick={handleAdoptionSubmit}
                            >
                              {isSubmitting
                                ? 'Enviando...'
                                : 'Confirmar Solicitação'}
                            </Button>
                          </AlertDialogFooter>
                        )}
                      </>
                    )}
                  </AlertDialogContent>
                </AlertDialog>

                <AlertDialog
                  open={missingAddressDialogOpen}
                  onOpenChange={setMissingAddressDialogOpen}
                >
                  <AlertDialogContent className="rounded-xl">
                    <AlertDialogHeader>
                      <AlertDialogTitle className="text-xl">
                        Complete seus dados para adotar
                      </AlertDialogTitle>
                      <AlertDialogDescription className="text-base">
                        Para solicitar a adoção de{' '}
                        {animal.genero === 'MACHO' ? 'o' : 'a'}{' '}
                        <strong>{animal.nome || 'nosso amigo'}</strong>,
                        precisamos do seu endereço completo. Você será levado à
                        página <strong>Minha conta</strong> e voltará para cá
                        depois de salvar.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancelar</AlertDialogCancel>
                      <Button
                        variant="default"
                        onClick={() =>
                          router.push(
                            `/minha-conta?redirect=${encodeURIComponent(
                              `/adopt/${id}`
                            )}`
                          )
                        }
                      >
                        Completar meus dados
                      </Button>
                    </AlertDialogFooter>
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
