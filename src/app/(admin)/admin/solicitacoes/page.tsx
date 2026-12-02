'use client'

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
import { Label } from '@/app/_components/ui/label'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/app/_components/ui/select'
import { Textarea } from '@/app/_components/ui/textarea'
import { fetchHandler, getAuthToken } from '@/app/_lib/api'
import { formatPhone, onlyDigits } from '@/app/_lib/phone'
import {
  ClipboardCopyIcon,
  CopyIcon,
  MessageCircleIcon,
  PawPrintIcon
} from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { parseAsInteger, parseAsStringLiteral, useQueryStates } from 'nuqs'
import { Suspense, useEffect, useMemo, useState } from 'react'
import { toast } from 'sonner'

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
  /** Nulo quando a conta do adotante foi excluída (solicitação anonimizada) */
  usuario_id?: string | null
  animal: {
    id: string
    nome: string | null
    especie: string
    imagens?: { url: string }[]
  }
}

interface Pagination {
  page: number
  limit: number
  total: number
  totalPages: number
}

const STATUSES = ['PENDENTE', 'APROVADA', 'RECUSADA', 'CANCELADA'] as const

// Valor sentinela para a opção "Todos" (SelectItem não aceita valor vazio)
const TODOS = 'TODOS'

const PAGE_SIZE = 10

const STATUS_CONFIG = {
  PENDENTE: { label: 'Em análise', variant: 'secondary' as const },
  APROVADA: { label: 'Aprovada', variant: 'default' as const },
  RECUSADA: { label: 'Recusada', variant: 'destructive' as const },
  CANCELADA: { label: 'Cancelada', variant: 'outline' as const }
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

function formatDate(value: string) {
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric'
  }).format(new Date(value))
}

// Saudação de acordo com o horário local de quem está usando o painel
function saudacao(date = new Date()) {
  const hora = date.getHours()

  if (hora < 12) return 'Bom dia'
  if (hora < 18) return 'Boa tarde'

  return 'Boa noite'
}

// Continuação da mensagem conforme o status atual da solicitação
const WHATSAPP_STATUS: Record<Solicitacao['status'], string> = {
  PENDENTE:
    'Seu pedido está em análise pela nossa equipe. Podemos conversar para conhecer melhor você e combinar os próximos passos?',
  APROVADA:
    'Sua adoção foi aprovada! Vamos combinar a entrega do animal e acertar os últimos detalhes.',
  RECUSADA:
    'Analisamos seu pedido e, neste momento, não conseguiremos seguir com a adoção. Se quiser, podemos explicar o motivo por aqui.',
  CANCELADA:
    'Vimos que você desistiu da solicitação. Se ainda tiver interesse, é só avisar que retomamos a conversa.'
}

// Primeiro nome sem gritar (KEVIN -> Kevin)
function primeiroNome(nome: string) {
  const [primeiro = ''] = nome.trim().split(/\s+/)

  if (!primeiro) return ''

  return primeiro.charAt(0).toUpperCase() + primeiro.slice(1).toLowerCase()
}

// Mensagem montada na hora do clique: saudação pelo horário e situação atual.
// Texto sem emojis: eles chegam corrompidos ao WhatsApp em alguns aparelhos.
function montarMensagemWhatsapp(solicitacao: Solicitacao) {
  const nome = primeiroNome(solicitacao.nome)
  const animal = solicitacao.animal?.nome || 'nosso animal'
  const especie = ESPECIE_LABELS[solicitacao.animal?.especie] || 'Não informada'
  const status = STATUS_CONFIG[solicitacao.status].label

  const linhas = [
    `${saudacao()}${nome ? `, ${nome}` : ''}! Tudo bem?`,
    '',
    `Aqui é da ONG Mãos e Patas de Naviraí, falando sobre a sua solicitação de adoção de ${animal} (${especie}), registrada em ${formatDate(solicitacao.criado_em)}.`,
    '',
    `Situação do pedido: ${status}.`,
    WHATSAPP_STATUS[solicitacao.status]
  ]

  if (solicitacao.animal?.id && typeof window !== 'undefined') {
    linhas.push(
      '',
      `Perfil do animal: ${window.location.origin}/adopt/${solicitacao.animal.id}`
    )
  }

  linhas.push(
    '',
    'Qualquer dúvida é só responder por aqui. Obrigado pelo carinho com os animais!'
  )

  return linhas.join('\n')
}

// O wa.me exige o número com código do país e sem máscara
function abrirWhatsapp(solicitacao: Solicitacao) {
  const digitos = onlyDigits(solicitacao.telefone)

  if (!digitos) return

  const numero = digitos.startsWith('55') ? digitos : `55${digitos}`
  const url = `https://wa.me/${numero}?text=${encodeURIComponent(
    montarMensagemWhatsapp(solicitacao)
  )}`

  window.open(url, '_blank', 'noopener,noreferrer')
}

export const dynamic = 'force-dynamic'

export default function AdminSolicitacoes() {
  // useQueryStates (nuqs) usa useSearchParams por baixo: precisa de Suspense
  // para a página poder ser pré-renderizada
  return (
    <Suspense
      fallback={
        <Card className="rounded-2xl">
          <CardContent>
            <p className="animate-pulse text-center text-2xl">
              Carregando... 🐾
            </p>
          </CardContent>
        </Card>
      }
    >
      <AdminSolicitacoesContent />
    </Suspense>
  )
}

function AdminSolicitacoesContent() {
  // Filtro e página vivem na URL: o link fica compartilhável
  const [filters, setFilters] = useQueryStates(
    {
      status: parseAsStringLiteral(STATUSES),
      page: parseAsInteger.withDefault(1)
    },
    { history: 'replace', shallow: true }
  )

  const [solicitacoes, setSolicitacoes] = useState<Solicitacao[]>([])
  const [pagination, setPagination] = useState<Pagination | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [feedback, setFeedback] = useState<string | null>(null)
  const [reload, setReload] = useState(0)
  const [actionTarget, setActionTarget] = useState<{
    solicitacao: Solicitacao
    acao: 'aprovar' | 'recusar'
  } | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)
  const [actionLoading, setActionLoading] = useState(false)
  const [motivo, setMotivo] = useState('')

  const queryString = useMemo(() => {
    const params = new URLSearchParams()
    params.set('page', String(filters.page))
    params.set('limit', String(PAGE_SIZE))

    if (filters.status) params.set('status', filters.status)

    return params.toString()
  }, [filters.page, filters.status])

  useEffect(() => {
    const token = getAuthToken()

    if (!token) {
      setError('Sessão expirada. Entre novamente.')
      setLoading(false)
      return
    }

    let cancelled = false

    const fetchSolicitacoes = async () => {
      setLoading(true)
      setError(null)

      try {
        const response = await fetchHandler(
          `/adopt/solicitacoes?${queryString}`,
          { headers: { Authorization: `Bearer ${token}` } }
        )

        if (cancelled) return

        if (!response.success) {
          setError(
            response.error || 'Não foi possível carregar as solicitações.'
          )
          setSolicitacoes([])
          setPagination(null)
          return
        }

        setSolicitacoes(response.data ?? [])
        setPagination(response.pagination ?? null)
      } catch {
        if (cancelled) return

        setError('Erro ao carregar as solicitações.')
        setSolicitacoes([])
        setPagination(null)
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    fetchSolicitacoes()

    return () => {
      cancelled = true
    }
  }, [queryString, reload])

  async function copiarEmail(solicitacao: Solicitacao) {
    try {
      await navigator.clipboard.writeText(solicitacao.email)
      toast.success('E-mail copiado!', { description: solicitacao.email })
    } catch {
      toast.error('Não foi possível copiar o e-mail.', {
        description: 'Copie manualmente: ' + solicitacao.email
      })
    }
  }

  async function copiarMensagem(solicitacao: Solicitacao) {
    try {
      await navigator.clipboard.writeText(montarMensagemWhatsapp(solicitacao))
      toast.success('Mensagem copiada!', {
        description: 'Cole na conversa do WhatsApp com o adotante.'
      })
    } catch {
      toast.error('Não foi possível copiar a mensagem.')
    }
  }

  async function handleDecidir() {
    if (!actionTarget) return

    const token = getAuthToken()

    if (!token) {
      setActionError('Sessão expirada. Entre novamente.')
      return
    }

    setActionLoading(true)
    setActionError(null)

    try {
      const response = await fetchHandler(
        `/adopt/solicitacoes/${actionTarget.solicitacao.id}/${actionTarget.acao}`,
        {
          method: 'PATCH',
          headers: { Authorization: `Bearer ${token}` },
          body: JSON.stringify({ motivo: motivo.trim() || undefined })
        }
      )

      if (!response.success) {
        setActionError(response.error || 'Não foi possível concluir a ação.')
        return
      }

      setFeedback(
        actionTarget.acao === 'aprovar'
          ? 'Solicitação aprovada. O animal ficou indisponível e as demais pendentes foram canceladas.'
          : 'Solicitação recusada.'
      )
      setMotivo('')
      setActionTarget(null)
      // O aprovar altera outras solicitações: recarrega a lista do servidor
      setReload((previous) => previous + 1)
    } catch {
      setActionError('Erro ao concluir a ação. Tente novamente.')
    } finally {
      setActionLoading(false)
    }
  }

  // Qualquer mudança de status volta para a primeira página
  function updateStatus(value: string) {
    setFeedback(null)
    setFilters({
      status: value === TODOS ? null : (value as (typeof STATUSES)[number]),
      page: 1
    })
  }

  return (
    <div className="space-y-4">
      <Card className="animate-enter-from-center rounded-2xl">
        <CardContent className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-primary text-2xl font-bold md:text-3xl">
              Solicitações de adoção
            </h1>
            <p className="text-muted-foreground mt-1 text-sm">
              Acompanhe os pedidos enviados pelos adotantes e filtre por status.
            </p>
          </div>

          <div className="w-full space-y-2 sm:w-[220px]">
            <Label htmlFor="status">Status</Label>
            <Select
              onValueChange={updateStatus}
              value={filters.status ?? TODOS}
            >
              <SelectTrigger className="w-full" id="status">
                <SelectValue placeholder="Todos" />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectItem value={TODOS}>Todos</SelectItem>
                  <SelectItem value="PENDENTE">Em análise</SelectItem>
                  <SelectItem value="APROVADA">Aprovada</SelectItem>
                  <SelectItem value="RECUSADA">Recusada</SelectItem>
                  <SelectItem value="CANCELADA">Desistida</SelectItem>
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {feedback && (
        <p
          role="status"
          className="text-sm font-medium text-green-600 dark:text-green-400"
        >
          {feedback}
        </p>
      )}

      <Card className="rounded-2xl">
        <CardContent className="text-sm md:text-base">
          {loading ? (
            <p className="animate-pulse text-center text-xl">
              Carregando solicitações... 🐾
            </p>
          ) : error ? (
            <p className="text-destructive text-center">{error}</p>
          ) : !pagination || pagination.total === 0 ? (
            <p className="text-muted-foreground text-center">
              Nenhuma solicitação encontrada para este filtro.
            </p>
          ) : pagination.total === 1 ? (
            '1 solicitação encontrada'
          ) : (
            `${pagination.total} solicitações encontradas`
          )}
        </CardContent>
      </Card>

      {!loading && !error && solicitacoes.length > 0 && (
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
                          Solicitada em {formatDate(solicitacao.criado_em)}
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

                    <div className="flex flex-wrap items-center gap-2">
                      {!solicitacao.usuario_id && (
                        <Badge variant="outline">Conta excluída</Badge>
                      )}
                      <Badge variant={status.variant}>{status.label}</Badge>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
                    <div>
                      <p className="text-muted-foreground text-xs font-semibold uppercase">
                        Adotante
                      </p>
                      <p>{solicitacao.nome}</p>
                      {solicitacao.usuario_id ? (
                        <p className="text-muted-foreground">
                          {solicitacao.email}
                        </p>
                      ) : (
                        <p className="text-muted-foreground">
                          Dados de contato removidos
                        </p>
                      )}
                      <p>
                        {solicitacao.telefone
                          ? formatPhone(solicitacao.telefone)
                          : 'Telefone não informado'}
                      </p>
                    </div>

                    <div>
                      <p className="text-muted-foreground text-xs font-semibold uppercase">
                        Endereço
                      </p>
                      <p>{solicitacao.endereco}</p>
                    </div>
                  </div>

                  {(solicitacao.motivo || solicitacao.decidido_por) && (
                    <div className="bg-muted/50 rounded-lg border p-3 text-sm">
                      <p className="text-muted-foreground text-xs font-semibold uppercase">
                        {solicitacao.status === 'APROVADA'
                          ? 'Aprovação'
                          : solicitacao.status === 'RECUSADA'
                            ? 'Recusa'
                            : 'Encerrada automaticamente'}
                      </p>
                      {solicitacao.motivo && (
                        <p className="mt-1">{solicitacao.motivo}</p>
                      )}
                      {solicitacao.decidido_por && (
                        <p className="text-muted-foreground mt-1 text-xs">
                          por {solicitacao.decidido_por.nome}
                          {solicitacao.decidido_em
                            ? ` · ${formatDate(solicitacao.decidido_em)}`
                            : ''}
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

                    <Button
                      variant="outline"
                      disabled={!solicitacao.telefone}
                      onClick={() => abrirWhatsapp(solicitacao)}
                    >
                      <MessageCircleIcon /> WhatsApp
                    </Button>

                    <Button
                      variant="outline"
                      disabled={!solicitacao.usuario_id}
                      onClick={() => copiarMensagem(solicitacao)}
                    >
                      <ClipboardCopyIcon /> Copiar mensagem
                    </Button>

                    <Button
                      variant="outline"
                      disabled={!solicitacao.usuario_id}
                      onClick={() => copiarEmail(solicitacao)}
                    >
                      <CopyIcon /> Copiar e-mail
                    </Button>

                    {solicitacao.status === 'PENDENTE' && (
                      <>
                        <Button
                          onClick={() => {
                            setFeedback(null)
                            setActionError(null)
                            setMotivo('')
                            setActionTarget({ solicitacao, acao: 'aprovar' })
                          }}
                        >
                          Aprovar
                        </Button>
                        <Button
                          variant="outline"
                          className="text-destructive hover:text-destructive"
                          onClick={() => {
                            setFeedback(null)
                            setActionError(null)
                            setMotivo('')
                            setActionTarget({ solicitacao, acao: 'recusar' })
                          }}
                        >
                          Recusar
                        </Button>
                      </>
                    )}
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}

      {!loading && !error && pagination && pagination.totalPages > 1 && (
        <div className="flex flex-col items-center justify-between gap-3 sm:flex-row">
          <p className="text-muted-foreground text-sm">
            Página {pagination.page} de {pagination.totalPages}
          </p>
          <div className="flex gap-2">
            <Button
              variant="outline"
              disabled={pagination.page <= 1}
              onClick={() => setFilters({ page: pagination.page - 1 })}
            >
              Anterior
            </Button>
            <Button
              variant="outline"
              disabled={pagination.page >= pagination.totalPages}
              onClick={() => setFilters({ page: pagination.page + 1 })}
            >
              Próxima
            </Button>
          </div>
        </div>
      )}

      <AlertDialog
        open={actionTarget !== null}
        onOpenChange={(open) => {
          if (!open) {
            setActionTarget(null)
            setActionError(null)
          }
        }}
      >
        <AlertDialogContent className="rounded-xl">
          <AlertDialogHeader>
            <AlertDialogTitle>
              {actionTarget?.acao === 'aprovar'
                ? 'Aprovar adoção?'
                : 'Recusar solicitação?'}
            </AlertDialogTitle>
            <AlertDialogDescription className="text-base">
              {actionTarget?.acao === 'aprovar' ? (
                <>
                  A adoção de{' '}
                  <strong>
                    {actionTarget.solicitacao.animal?.nome || 'nosso amigo'}
                  </strong>{' '}
                  por <strong>{actionTarget.solicitacao.nome}</strong> será
                  aprovada. O animal ficará indisponível e as demais
                  solicitações pendentes para ele serão canceladas.
                </>
              ) : (
                <>
                  A solicitação de{' '}
                  <strong>{actionTarget?.solicitacao.nome}</strong> para{' '}
                  <strong>
                    {actionTarget?.solicitacao.animal?.nome || 'nosso amigo'}
                  </strong>{' '}
                  será registrada como recusada.
                </>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>

          <div className="space-y-2">
            <Label htmlFor="motivo">Motivo (opcional)</Label>
            <Textarea
              id="motivo"
              value={motivo}
              onChange={(event) => setMotivo(event.target.value)}
              maxLength={500}
              rows={3}
              disabled={actionLoading}
              placeholder={
                actionTarget?.acao === 'aprovar'
                  ? 'Ex.: animal entregue ao adotante em 20/12'
                  : 'Ex.: endereço fora da área de adoção da ONG'
              }
            />
            <p className="text-muted-foreground text-xs">
              O motivo e seu nome ficam registrados na solicitação.
            </p>
          </div>

          {actionError && (
            <p className="text-destructive text-sm">{actionError}</p>
          )}

          <AlertDialogFooter>
            <AlertDialogCancel disabled={actionLoading}>
              Voltar
            </AlertDialogCancel>
            <Button
              type="button"
              variant={
                actionTarget?.acao === 'aprovar' ? 'default' : 'destructive'
              }
              disabled={actionLoading}
              onClick={handleDecidir}
            >
              {actionLoading
                ? 'Registrando...'
                : actionTarget?.acao === 'aprovar'
                  ? 'Aprovar adoção'
                  : 'Recusar solicitação'}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
