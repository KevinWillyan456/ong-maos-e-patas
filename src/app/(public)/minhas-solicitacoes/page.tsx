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
import { fetchHandler, getAuthToken } from '@/app/_lib/api'
import { formatPhone } from '@/app/_lib/phone'
import { PawPrintIcon, XCircleIcon } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'

interface Solicitacao {
  id: string
  nome: string
  email: string
  telefone: string
  endereco: string
  status: 'PENDENTE' | 'APROVADA' | 'RECUSADA' | 'CANCELADA'
  criado_em: string
  cancelado_em?: string | null
  motivo?: string | null
  decidido_em?: string | null
  decidido_por?: { id: string; nome: string } | null
  animal: {
    id: string
    nome: string | null
    especie: string
    imagens?: { url: string }[]
  }
}

const STATUS_CONFIG = {
  PENDENTE: { label: 'Em análise', variant: 'secondary' as const },
  APROVADA: { label: 'Aprovada', variant: 'default' as const },
  RECUSADA: { label: 'Recusada', variant: 'destructive' as const },
  CANCELADA: { label: 'Cancelada', variant: 'outline' as const }
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric'
  }).format(new Date(value))
}

const ESPECIE_LABELS: Record<string, string> = {
  CACHORRO: 'Cachorro',
  GATO: 'Gato',
  PASSARO: 'Pássaro',
  ROEDOR: 'Roedor',
  REPTIL: 'Réptil',
  PEIXE: 'Peixe',
  AVE: 'Ave',
  OUTRO: 'Outro'
}

export default function MinhasSolicitacoes() {
  const { user, isLoading } = useAuth()
  const router = useRouter()

  const [solicitacoes, setSolicitacoes] = useState<Solicitacao[]>([])
  const [loadingData, setLoadingData] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [cancelTarget, setCancelTarget] = useState<Solicitacao | null>(null)
  const [canceling, setCanceling] = useState(false)
  const [cancelError, setCancelError] = useState<string | null>(null)

  useEffect(() => {
    if (!isLoading && !user) {
      router.replace('/login?redirect=/minhas-solicitacoes')
    }
  }, [isLoading, user, router])

  useEffect(() => {
    if (!user) return

    const token = getAuthToken()

    if (!token) {
      setError('Sessão expirada. Entre novamente.')
      setLoadingData(false)
      return
    }

    const fetchSolicitacoes = async () => {
      try {
        const response = await fetchHandler('/adopt/solicitacoes/minhas', {
          headers: { Authorization: `Bearer ${token}` }
        })

        if (!response.success) {
          setError(
            response.error || 'Não foi possível carregar suas solicitações.'
          )
          return
        }

        setSolicitacoes(response.data ?? [])
      } catch {
        setError('Erro ao carregar suas solicitações.')
      } finally {
        setLoadingData(false)
      }
    }

    fetchSolicitacoes()
  }, [user])

  async function handleDesistir() {
    if (!cancelTarget) return

    const token = getAuthToken()

    if (!token) {
      setError('Sessão expirada. Entre novamente.')
      setCancelTarget(null)
      return
    }

    setCanceling(true)
    setCancelError(null)

    try {
      const response = await fetchHandler(
        `/adopt/solicitacoes/${cancelTarget.id}/cancelar`,
        {
          method: 'PATCH',
          headers: { Authorization: `Bearer ${token}` }
        }
      )

      if (!response.success) {
        setCancelError(response.error || 'Não foi possível desistir da adoção.')
        return
      }

      // Mantém a solicitação na lista, apenas com o novo status
      setSolicitacoes((previous) =>
        previous.map((solicitacao) =>
          solicitacao.id === cancelTarget.id
            ? { ...solicitacao, ...(response.data ?? {}), status: 'CANCELADA' }
            : solicitacao
        )
      )
      setCancelTarget(null)
    } catch {
      setCancelError('Erro ao desistir da adoção. Tente novamente.')
    } finally {
      setCanceling(false)
    }
  }

  if (isLoading || !user) {
    return (
      <div className="mx-auto w-full max-w-[900px] p-5">
        <p className="animate-pulse text-center text-2xl">Carregando... 🐾</p>
      </div>
    )
  }

  return (
    <>
      <div className="mx-auto w-full max-w-[900px] p-5">
        <Card className="animate-enter-from-center mb-6 rounded-2xl">
          <CardContent>
            <h1 className="text-primary text-2xl font-bold md:text-3xl">
              Minhas solicitações
            </h1>
            <p className="text-muted-foreground mt-1 text-sm">
              Acompanhe os pedidos de adoção que você enviou.
            </p>
          </CardContent>
        </Card>

        {loadingData ? (
          <p className="animate-pulse text-center text-xl">
            Carregando solicitações... 🐾
          </p>
        ) : error ? (
          <Card className="animate-enter-from-center rounded-2xl">
            <CardContent>
              <p className="text-destructive text-center">{error}</p>
            </CardContent>
          </Card>
        ) : solicitacoes.length === 0 ? (
          <Card className="animate-enter-from-center rounded-2xl">
            <CardContent className="flex flex-col items-center gap-4">
              <p className="text-center text-lg">
                Você ainda não enviou nenhuma solicitação de adoção.
              </p>
              <Button asChild>
                <Link href="/adopt">Ver animais para adoção</Link>
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {solicitacoes.map((solicitacao) => {
              const status = STATUS_CONFIG[solicitacao.status]
              const animalImage = solicitacao.animal?.imagens?.[0]?.url

              return (
                <Card
                  key={solicitacao.id}
                  className="animate-enter-from-center rounded-2xl"
                >
                  <CardContent className="space-y-4">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="flex items-start gap-3">
                        <div className="bg-muted relative h-16 w-16 shrink-0 overflow-hidden rounded-lg">
                          {animalImage ? (
                            <Image
                              src={animalImage}
                              alt={solicitacao.animal?.nome || 'Animal'}
                              fill
                              sizes="64px"
                              className="pointer-events-none object-cover select-none"
                            />
                          ) : (
                            <div className="text-muted-foreground flex h-full w-full items-center justify-center">
                              <PawPrintIcon className="size-7" />
                            </div>
                          )}
                        </div>
                        <div>
                          <h2 className="text-xl font-bold">
                            {solicitacao.animal?.nome || 'Animal sem nome'}
                          </h2>
                          <p className="text-muted-foreground text-sm">
                            {ESPECIE_LABELS[solicitacao.animal?.especie] ||
                              'Espécie não informada'}
                            {' · '}
                            Enviada em {formatDate(solicitacao.criado_em)}
                            {solicitacao.status === 'CANCELADA' &&
                              solicitacao.cancelado_em && (
                                <>
                                  {' · '}Desistiu em{' '}
                                  {formatDate(solicitacao.cancelado_em)}
                                </>
                              )}
                          </p>
                        </div>
                      </div>
                      <Badge variant={status.variant}>{status.label}</Badge>
                    </div>

                    <div className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
                      <div>
                        <p className="text-muted-foreground text-xs font-semibold uppercase">
                          Contato
                        </p>
                        <p>
                          {solicitacao.telefone
                            ? formatPhone(solicitacao.telefone)
                            : 'Não informado'}
                        </p>
                        <p className="text-muted-foreground">
                          {solicitacao.email}
                        </p>
                      </div>
                      <div>
                        <p className="text-muted-foreground text-xs font-semibold uppercase">
                          Endereço
                        </p>
                        <p>{solicitacao.endereco}</p>
                      </div>
                    </div>

                    {solicitacao.motivo && (
                      <div className="bg-muted/50 rounded-lg border p-3 text-sm">
                        <p className="text-muted-foreground text-xs font-semibold uppercase">
                          Motivo
                        </p>
                        <p className="mt-1">{solicitacao.motivo}</p>
                        {solicitacao.decidido_por && (
                          <p className="text-muted-foreground mt-1 text-xs">
                            por {solicitacao.decidido_por.nome}
                          </p>
                        )}
                      </div>
                    )}

                    <div className="flex flex-wrap gap-2">
                      {solicitacao.animal?.id && (
                        <Button variant="outline" asChild>
                          <Link href={`/adopt/${solicitacao.animal.id}`}>
                            Ver animal
                          </Link>
                        </Button>
                      )}

                      {solicitacao.status === 'PENDENTE' && (
                        <Button
                          type="button"
                          variant="ghost"
                          className="text-destructive hover:text-destructive"
                          onClick={() => {
                            setCancelError(null)
                            setCancelTarget(solicitacao)
                          }}
                        >
                          <XCircleIcon /> Desistir da adoção
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        )}
      </div>

      <AlertDialog
        open={cancelTarget !== null}
        onOpenChange={(open) => {
          if (!open) {
            setCancelTarget(null)
            setCancelError(null)
          }
        }}
      >
        <AlertDialogContent className="rounded-xl">
          <AlertDialogHeader>
            <AlertDialogTitle>Desistir da adoção?</AlertDialogTitle>
            <AlertDialogDescription className="text-base">
              Você está desistindo da adoção de{' '}
              <strong>{cancelTarget?.animal?.nome || 'nosso amigo'}</strong>. O
              pedido não será apagado: ele fica registrado como desistido, com
              seus dados e a data em que foi enviado.
            </AlertDialogDescription>
          </AlertDialogHeader>

          {cancelError && (
            <p className="text-destructive text-sm">{cancelError}</p>
          )}

          <AlertDialogFooter>
            <AlertDialogCancel disabled={canceling}>
              Manter solicitação
            </AlertDialogCancel>
            <Button
              type="button"
              variant="destructive"
              disabled={canceling}
              onClick={handleDesistir}
            >
              {canceling ? 'Registrando...' : 'Desistir da adoção'}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <Footer />
    </>
  )
}
