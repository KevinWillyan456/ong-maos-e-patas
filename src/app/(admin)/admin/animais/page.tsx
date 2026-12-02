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
import { formatAge } from '@/app/_lib/age'
import {
  ESPECIE_LABELS,
  GENERO_LABELS,
  PORTE_LABELS,
  type Especie,
  type Genero,
  type Porte
} from '@/app/_lib/animal'
import { fetchHandler, getAuthToken } from '@/app/_lib/api'
import { PawPrintIcon, PlusIcon } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { parseAsInteger, useQueryStates } from 'nuqs'
import { Suspense, useEffect, useMemo, useState } from 'react'

interface AnimalImagem {
  id: string
  url: string
}

interface AnimalCaracteristica {
  id: string
  nome: string
}

export interface AdminAnimal {
  id: string
  nome: string | null
  idade: number | null
  genero: Genero
  descricao: string | null
  especie: Especie
  raca: string | null
  porte: Porte | null
  criado_em: string
  adotado_em: string | null
  imagens?: AnimalImagem[]
  caracteristicas?: AnimalCaracteristica[]
}

interface Pagination {
  page: number
  limit: number
  total: number
  totalPages: number
}

const PAGE_SIZE = 10

export const dynamic = 'force-dynamic'

function formatDate(value: string) {
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric'
  }).format(new Date(value))
}

export default function AdminAnimais() {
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
      <AdminAnimaisContent />
    </Suspense>
  )
}

function AdminAnimaisContent() {
  // A página vive na URL: o link fica compartilhável
  const [filters, setFilters] = useQueryStates(
    { page: parseAsInteger.withDefault(1) },
    { history: 'replace', shallow: true }
  )

  const [animais, setAnimais] = useState<AdminAnimal[]>([])
  const [pagination, setPagination] = useState<Pagination | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [feedback, setFeedback] = useState<string | null>(null)
  const [reload, setReload] = useState(0)
  const [deleteTarget, setDeleteTarget] = useState<AdminAnimal | null>(null)
  const [deleteError, setDeleteError] = useState<string | null>(null)
  const [deleting, setDeleting] = useState(false)

  // Mensagem de retorno das telas de cadastro/edição
  useEffect(() => {
    const params = new URLSearchParams(window.location.search)

    if (params.get('novo')) {
      setFeedback('Animal cadastrado com sucesso.')
    } else if (params.get('salvo')) {
      setFeedback('Alterações salvas com sucesso.')
    }
  }, [])

  const queryString = useMemo(() => {
    const params = new URLSearchParams()
    params.set('page', String(filters.page))
    params.set('limit', String(PAGE_SIZE))

    return params.toString()
  }, [filters.page])

  useEffect(() => {
    const token = getAuthToken()

    if (!token) {
      setError('Sessão expirada. Entre novamente.')
      setLoading(false)
      return
    }

    let cancelled = false

    const fetchAnimais = async () => {
      setLoading(true)
      setError(null)

      try {
        const response = await fetchHandler(`/animais?${queryString}`, {
          headers: { Authorization: `Bearer ${token}` }
        })

        if (cancelled) return

        if (!response.success) {
          setError(response.error || 'Não foi possível carregar os animais.')
          setAnimais([])
          setPagination(null)
          return
        }

        setAnimais(response.data ?? [])
        setPagination(response.pagination ?? null)
      } catch {
        if (cancelled) return

        setError('Erro ao carregar os animais.')
        setAnimais([])
        setPagination(null)
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    fetchAnimais()

    return () => {
      cancelled = true
    }
  }, [queryString, reload])

  async function handleDelete() {
    if (!deleteTarget) return

    const token = getAuthToken()

    if (!token) {
      setDeleteError('Sessão expirada. Entre novamente.')
      return
    }

    setDeleting(true)
    setDeleteError(null)

    try {
      const headers = { Authorization: `Bearer ${token}` }

      // As fotos são desvinculadas quando o animal é excluído, então elas
      // são removidas antes para não deixar registro órfão no banco
      for (const imagem of deleteTarget.imagens ?? []) {
        await fetchHandler(`/imagens/${imagem.id}`, {
          method: 'DELETE',
          headers
        })
      }

      const response = await fetchHandler(`/animais/${deleteTarget.id}`, {
        method: 'DELETE',
        headers
      })

      if (!response.success) {
        setDeleteError(response.error || 'Não foi possível excluir o animal.')
        return
      }

      setDeleteTarget(null)
      setFeedback('Animal excluído com sucesso.')
      setReload((previous) => previous + 1)
    } catch {
      setDeleteError('Erro ao excluir o animal. Tente novamente.')
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className="space-y-4">
      <Card className="animate-enter-from-center rounded-2xl">
        <CardContent className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-primary text-2xl font-bold md:text-3xl">
              Animais
            </h1>
            <p className="text-muted-foreground mt-1 text-sm">
              Cadastre, atualize e remova os animais que a ONG divulga.
            </p>
          </div>

          <Button asChild>
            <Link href="/admin/animais/novo">
              <PlusIcon /> Cadastrar animal
            </Link>
          </Button>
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
              Carregando animais... 🐾
            </p>
          ) : error ? (
            <p className="text-destructive text-center">{error}</p>
          ) : !pagination || pagination.total === 0 ? (
            <p className="text-muted-foreground text-center">
              Nenhum animal cadastrado ainda.
            </p>
          ) : pagination.total === 1 ? (
            '1 animal cadastrado'
          ) : (
            `${pagination.total} animais cadastrados`
          )}
        </CardContent>
      </Card>

      {!loading && !error && animais.length > 0 && (
        <div className="space-y-4">
          {animais.map((animal) => {
            const animalImage = animal.imagens?.[0]?.url

            return (
              <Card
                key={animal.id}
                className="animate-enter-from-center rounded-2xl"
              >
                <CardContent className="space-y-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <div className="bg-muted relative h-16 w-16 shrink-0 overflow-hidden rounded-lg">
                        {animalImage ? (
                          <Image
                            src={animalImage}
                            alt={animal.nome || 'Animal'}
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
                          {animal.nome || 'Animal sem nome'}
                        </h2>
                        <p className="text-muted-foreground text-sm">
                          {ESPECIE_LABELS[animal.especie]}
                          {' · '}
                          {GENERO_LABELS[animal.genero]}
                          {animal.porte
                            ? ` · ${PORTE_LABELS[animal.porte]}`
                            : ''}
                          {animal.idade !== null
                            ? ` · ${formatAge(animal.idade)}`
                            : ''}
                        </p>
                        <p className="text-muted-foreground text-xs">
                          Cadastrado em {formatDate(animal.criado_em)}
                          {animal.raca ? ` · ${animal.raca}` : ''}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {animal.adotado_em ? (
                        <Badge variant="secondary">Adotado</Badge>
                      ) : (
                        <Badge variant="outline">Disponível</Badge>
                      )}
                      {animal.caracteristicas &&
                        animal.caracteristicas.length > 0 && (
                          <Badge variant="outline">
                            {animal.caracteristicas.length}{' '}
                            {animal.caracteristicas.length === 1
                              ? 'característica'
                              : 'características'}
                          </Badge>
                        )}
                    </div>
                  </div>

                  {animal.descricao && (
                    <p className="text-muted-foreground line-clamp-2 text-sm">
                      {animal.descricao}
                    </p>
                  )}

                  <div className="flex flex-wrap gap-2">
                    <Button variant="outline" asChild>
                      <Link href={`/adopt/${animal.id}`}>Ver no site</Link>
                    </Button>
                    <Button variant="outline" asChild>
                      <Link href={`/admin/animais/${animal.id}/editar`}>
                        Editar
                      </Link>
                    </Button>
                    <Button
                      variant="outline"
                      className="text-destructive hover:text-destructive"
                      onClick={() => {
                        setDeleteError(null)
                        setDeleteTarget(animal)
                      }}
                    >
                      Excluir
                    </Button>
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
        open={deleteTarget !== null}
        onOpenChange={(open) => {
          if (!open) {
            setDeleteTarget(null)
            setDeleteError(null)
          }
        }}
      >
        <AlertDialogContent className="rounded-xl">
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir animal?</AlertDialogTitle>
            <AlertDialogDescription className="text-base">
              <strong>{deleteTarget?.nome || 'Este animal'}</strong> será
              removido do site junto com suas fotos e características. As
              solicitações de adoção feitas para ele também serão apagadas. Esta
              ação não pode ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>

          {deleteError && (
            <p className="text-destructive text-sm">{deleteError}</p>
          )}

          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleting}>Voltar</AlertDialogCancel>
            <Button
              type="button"
              variant="destructive"
              disabled={deleting}
              onClick={handleDelete}
            >
              {deleting ? 'Excluindo...' : 'Excluir animal'}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
