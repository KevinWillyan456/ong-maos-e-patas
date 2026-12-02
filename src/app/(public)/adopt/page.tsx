'use client'

import { Footer } from '@/app/_components/footer'
import { Button } from '@/app/_components/ui/button'
import { Card, CardContent } from '@/app/_components/ui/card'
import { Input } from '@/app/_components/ui/input'
import { Label } from '@/app/_components/ui/label'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/app/_components/ui/select'
import { fetchHandler } from '@/app/_lib/api'
import {
  debounce,
  parseAsInteger,
  parseAsString,
  parseAsStringLiteral,
  useQueryStates
} from 'nuqs'
import { Suspense, useEffect, useMemo, useState } from 'react'
import { AnimalItem } from './_components/animal-item'

// Tipos para animais vindos da API
export interface AnimalImage {
  id: string
  url: string
  animal_id?: string
}

export interface AnimalFeature {
  id: string
  nome: string
  animal_id: string
}

export interface AnimalAdopt {
  id: string
  nome?: string
  idade?: number
  genero: 'MACHO' | 'FEMEA'
  descricao?: string
  especie:
    | 'CACHORRO'
    | 'GATO'
    | 'PASSARO'
    | 'ROEDOR'
    | 'REPTIL'
    | 'PEIXE'
    | 'AVE'
    | 'OUTRO'
  raca?: string
  porte?: 'PEQUENO' | 'MEDIO' | 'GRANDE'
  criado_em: string
  /** Preenchido quando o animal já foi adotado (indisponível) */
  adotado_em?: string | null
  imagens?: AnimalImage[]
  caracteristicas?: AnimalFeature[]
}

export const dynamic = 'force-dynamic'

const PAGE_SIZE = 12

const ESPECIES = [
  'CACHORRO',
  'GATO',
  'PASSARO',
  'AVE',
  'ROEDOR',
  'REPTIL',
  'PEIXE',
  'OUTRO'
] as const
const GENEROS = ['MACHO', 'FEMEA'] as const
const PORTES = ['PEQUENO', 'MEDIO', 'GRANDE'] as const
const FAIXAS_ETARIAS = ['CUB', 'ADULT', 'ELDERLY'] as const

type EspecieFiltro = (typeof ESPECIES)[number]
type GeneroFiltro = (typeof GENEROS)[number]
type PorteFiltro = (typeof PORTES)[number]
type FaixaEtariaFiltro = (typeof FAIXAS_ETARIAS)[number]

// Valor sentinela para a opção "Todos" (SelectItem não aceita valor vazio)
const TODOS = 'TODOS'

interface Pagination {
  page: number
  limit: number
  total: number
  totalPages: number
}

export default function Adopt() {
  // useQueryStates (nuqs) usa useSearchParams por baixo: precisa de Suspense
  // para a página poder ser pré-renderizada
  return (
    <Suspense
      fallback={
        <div className="mx-auto w-full max-w-[1300px] p-5">
          <Card>
            <CardContent>
              <p className="animate-pulse text-center text-2xl">
                Carregando... 🐾
              </p>
            </CardContent>
          </Card>
        </div>
      }
    >
      <AdoptContent />
    </Suspense>
  )
}

function AdoptContent() {
  // Filtros vivem na URL via nuqs: o link fica compartilhável e recarregar a
  // página mantém a busca
  const [filters, setFilters] = useQueryStates(
    {
      nome: parseAsString.withDefault(''),
      especie: parseAsStringLiteral(ESPECIES),
      genero: parseAsStringLiteral(GENEROS),
      porte: parseAsStringLiteral(PORTES),
      faixa_etaria: parseAsStringLiteral(FAIXAS_ETARIAS),
      page: parseAsInteger.withDefault(1)
    },
    {
      history: 'replace',
      shallow: true,
      limitUrlUpdates: debounce(400)
    }
  )

  const [animals, setAnimals] = useState<AnimalAdopt[]>([])
  const [pagination, setPagination] = useState<Pagination | null>(null)
  const [debouncedNome, setDebouncedNome] = useState(filters.nome)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Evita uma requisição por tecla digitada na busca por nome
  useEffect(() => {
    const timeout = setTimeout(() => setDebouncedNome(filters.nome), 350)
    return () => clearTimeout(timeout)
  }, [filters.nome])

  // Filtros e paginação são resolvidos no backend
  const queryString = useMemo(() => {
    const params = new URLSearchParams()
    params.set('page', String(filters.page))
    params.set('limit', String(PAGE_SIZE))

    if (debouncedNome.trim()) params.set('nome', debouncedNome.trim())
    if (filters.especie) params.set('especie', filters.especie)
    if (filters.genero) params.set('genero', filters.genero)
    if (filters.porte) params.set('porte', filters.porte)
    if (filters.faixa_etaria) params.set('faixa_etaria', filters.faixa_etaria)

    return params.toString()
  }, [
    debouncedNome,
    filters.especie,
    filters.genero,
    filters.porte,
    filters.faixa_etaria,
    filters.page
  ])

  useEffect(() => {
    let cancelled = false

    const fetchAnimals = async () => {
      setLoading(true)
      setError(null)

      try {
        const response = await fetchHandler(`/adopt?${queryString}`)

        if (cancelled) return

        if (response.success && Array.isArray(response.data)) {
          setAnimals(response.data)
          setPagination(response.pagination ?? null)
        } else {
          throw new Error('Erro ao buscar animais')
        }
      } catch {
        if (cancelled) return

        setError(
          'Não foi possível carregar os animais. Tente novamente mais tarde.'
        )
        setAnimals([])
        setPagination(null)
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    fetchAnimals()

    return () => {
      cancelled = true
    }
  }, [queryString])

  // Qualquer mudança de filtro volta para a primeira página
  function updateFilter(patch: Partial<typeof filters>) {
    setFilters({ ...patch, page: 1 })
  }

  function clearFilters() {
    setDebouncedNome('')
    setFilters({
      nome: '',
      especie: null,
      genero: null,
      porte: null,
      faixa_etaria: null,
      page: 1
    })
  }

  const hasActiveFilters = Boolean(
    filters.nome ||
      filters.especie ||
      filters.genero ||
      filters.porte ||
      filters.faixa_etaria
  )

  return (
    <>
      <div className="mx-auto w-full max-w-[1300px] p-5">
        <Card className="mb-4">
          <CardContent>
            <h2 className="text-primary truncate text-center text-2xl font-bold lg:text-start lg:text-3xl">
              Animais para Adoção
            </h2>
          </CardContent>
        </Card>

        <div className="flex flex-col gap-4 md:flex-row">
          <Card className="h-fit w-full shrink-0 py-0 md:w-[308px]">
            <section className="flex w-full flex-col gap-4 p-4">
              <h2 className="text-lg font-semibold">Filtros</h2>

              <div className="flex flex-col gap-2">
                <Label htmlFor="name">Nome</Label>
                <Input
                  id="name"
                  type="text"
                  placeholder="Digite o nome do animal"
                  value={filters.nome}
                  onChange={(e) => updateFilter({ nome: e.target.value })}
                />
              </div>

              <div className="flex flex-col gap-2">
                <Label htmlFor="ageRange">Faixa etária</Label>
                <Select
                  onValueChange={(value) =>
                    updateFilter({
                      faixa_etaria:
                        value === TODOS ? null : (value as FaixaEtariaFiltro)
                    })
                  }
                  value={filters.faixa_etaria ?? ''}
                >
                  <SelectTrigger className="w-full" id="ageRange">
                    <SelectValue placeholder="Todos" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      <SelectItem value={TODOS}>Todos</SelectItem>
                      <SelectItem value="CUB">Filhote</SelectItem>
                      <SelectItem value="ADULT">Adulto</SelectItem>
                      <SelectItem value="ELDERLY">Idoso</SelectItem>
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex flex-col gap-2">
                <Label htmlFor="species">Espécie</Label>
                <Select
                  onValueChange={(value) =>
                    updateFilter({
                      especie: value === TODOS ? null : (value as EspecieFiltro)
                    })
                  }
                  value={filters.especie ?? ''}
                >
                  <SelectTrigger className="w-full" id="species">
                    <SelectValue placeholder="Todas" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      <SelectItem value={TODOS}>Todas</SelectItem>
                      <SelectItem value="CACHORRO">Cachorro</SelectItem>
                      <SelectItem value="GATO">Gato</SelectItem>
                      <SelectItem value="PASSARO">Pássaro</SelectItem>
                      <SelectItem value="AVE">Ave</SelectItem>
                      <SelectItem value="ROEDOR">Roedor</SelectItem>
                      <SelectItem value="REPTIL">Réptil</SelectItem>
                      <SelectItem value="PEIXE">Peixe</SelectItem>
                      <SelectItem value="OUTRO">Outro</SelectItem>
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex flex-col gap-2">
                <Label htmlFor="gender">Gênero</Label>
                <Select
                  onValueChange={(value) =>
                    updateFilter({
                      genero: value === TODOS ? null : (value as GeneroFiltro)
                    })
                  }
                  value={filters.genero ?? ''}
                >
                  <SelectTrigger className="w-full" id="gender">
                    <SelectValue placeholder="Todos" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      <SelectItem value={TODOS}>Todos</SelectItem>
                      <SelectItem value="MACHO">Macho</SelectItem>
                      <SelectItem value="FEMEA">Fêmea</SelectItem>
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex flex-col gap-2">
                <Label htmlFor="size">Porte</Label>
                <Select
                  onValueChange={(value) =>
                    updateFilter({
                      porte: value === TODOS ? null : (value as PorteFiltro)
                    })
                  }
                  value={filters.porte ?? ''}
                >
                  <SelectTrigger className="w-full" id="size">
                    <SelectValue placeholder="Todos" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      <SelectItem value={TODOS}>Todos</SelectItem>
                      <SelectItem value="PEQUENO">Pequeno</SelectItem>
                      <SelectItem value="MEDIO">Médio</SelectItem>
                      <SelectItem value="GRANDE">Grande</SelectItem>
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </div>

              <Button
                variant="outline"
                onClick={clearFilters}
                disabled={!hasActiveFilters}
              >
                Limpar filtros
              </Button>
            </section>
          </Card>

          <div className="flex w-full flex-col gap-4">
            <Card>
              <CardContent className="text-base md:text-xl">
                {loading ? (
                  <p className="animate-pulse text-center text-2xl">
                    Carregando... 🐾
                  </p>
                ) : error ? (
                  <p className="text-center text-lg">{error}</p>
                ) : !pagination || pagination.total === 0 ? (
                  'Nenhum Animal Encontrado'
                ) : pagination.total === 1 ? (
                  '1 Animal Encontrado'
                ) : (
                  `${pagination.total} Animais Encontrados`
                )}
              </CardContent>
            </Card>

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 xl:grid-cols-3">
              {!loading &&
                !error &&
                animals.map((animal) => (
                  <AnimalItem key={animal.id} animal={animal} />
                ))}
            </div>

            {!loading && !error && animals.length === 0 && (
              <Card>
                <CardContent className="text-muted-foreground text-center">
                  Nenhum animal corresponde aos filtros selecionados.
                </CardContent>
              </Card>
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
          </div>
        </div>
      </div>

      <Footer />
    </>
  )
}
