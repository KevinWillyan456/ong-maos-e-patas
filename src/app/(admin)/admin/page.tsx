'use client'

import { Badge } from '@/app/_components/ui/badge'
import { Button } from '@/app/_components/ui/button'
import { Card, CardContent } from '@/app/_components/ui/card'
import { useAuth } from '@/app/_contexts/AuthContext'
import { fetchHandler, getAuthToken } from '@/app/_lib/api'
import {
  ClipboardListIcon,
  HeartHandshakeIcon,
  HeartIcon,
  PawPrintIcon,
  PlusIcon,
  ShieldCheckIcon,
  UsersIcon
} from 'lucide-react'
import Link from 'next/link'
import { useEffect, useState } from 'react'

interface Totais {
  animais: number | null
  usuarios: number | null
  disponiveis: number | null
  pendentes: number | null
  aprovadas: number | null
}

export default function AdminDashboard() {
  const { user } = useAuth()

  const [totais, setTotais] = useState<Totais>({
    animais: null,
    usuarios: null,
    disponiveis: null,
    pendentes: null,
    aprovadas: null
  })
  const [loading, setLoading] = useState(true)

  // Os totais vêm do `pagination.total` das listagens existentes:
  // limit=1 evita baixar registros que o painel não usa
  useEffect(() => {
    const token = getAuthToken()
    const headers = token ? { Authorization: `Bearer ${token}` } : undefined

    let cancelled = false

    const fetchTotais = async () => {
      try {
        const [
          animaisResponse,
          usuariosResponse,
          disponiveisResponse,
          pendentesResponse,
          aprovadasResponse
        ] = await Promise.all([
          fetchHandler('/animais?page=1&limit=1', { headers }),
          fetchHandler('/usuarios?page=1&limit=1', { headers }),
          fetchHandler('/adopt?page=1&limit=1'),
          fetchHandler('/adopt/solicitacoes?page=1&limit=1&status=PENDENTE', {
            headers
          }),
          fetchHandler('/adopt/solicitacoes?page=1&limit=1&status=APROVADA', {
            headers
          })
        ])

        if (cancelled) return

        setTotais({
          animais: animaisResponse.success
            ? (animaisResponse.pagination?.total ?? null)
            : null,
          usuarios: usuariosResponse.success
            ? (usuariosResponse.pagination?.total ?? null)
            : null,
          disponiveis: disponiveisResponse.success
            ? (disponiveisResponse.pagination?.total ?? null)
            : null,
          pendentes: pendentesResponse.success
            ? (pendentesResponse.pagination?.total ?? null)
            : null,
          aprovadas: aprovadasResponse.success
            ? (aprovadasResponse.pagination?.total ?? null)
            : null
        })
      } catch {
        // Falha ao contar não impede usar o painel: mostra "—" nos cards
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    fetchTotais()

    return () => {
      cancelled = true
    }
  }, [])

  const cards = [
    {
      id: 'animais',
      title: 'Animais cadastrados',
      hint: 'Total registrado pela ONG',
      value: totais.animais,
      icon: PawPrintIcon
    },
    {
      id: 'disponiveis',
      title: 'Disponíveis para adoção',
      hint: 'Aguardando um novo lar',
      value: totais.disponiveis,
      icon: HeartHandshakeIcon
    },
    {
      id: 'pendentes',
      title: 'Solicitações pendentes',
      hint: 'Aguardando análise da ONG',
      value: totais.pendentes,
      icon: ClipboardListIcon
    },
    {
      id: 'aprovadas',
      title: 'Adoções aprovadas',
      hint: 'Pedidos que viraram adoção',
      value: totais.aprovadas,
      icon: HeartIcon
    },
    {
      id: 'usuarios',
      title: 'Usuários',
      hint: 'Adotantes e administradores',
      value: totais.usuarios,
      icon: UsersIcon
    }
  ]

  return (
    <div className="space-y-4">
      <Card className="animate-enter-from-center rounded-2xl">
        <CardContent className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="text-primary text-2xl font-bold md:text-3xl">
              Painel administrativo
            </h1>
            <p className="text-muted-foreground mt-1 text-sm">
              Olá, {user?.nome || 'administrador'}. Acompanhe os números da ONG
              e cuide dos animais e das adoções.
            </p>
          </div>

          <Badge variant="secondary">
            <ShieldCheckIcon /> Administrador
          </Badge>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map(({ id, title, hint, value, icon: Icon }) => (
          <Card key={id} className="animate-enter-from-center rounded-2xl">
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <p className="text-muted-foreground text-xs font-semibold uppercase">
                  {title}
                </p>
                <Icon className="text-primary size-5 shrink-0" />
              </div>

              <p
                className={`text-3xl font-bold ${
                  loading ? 'animate-pulse' : ''
                }`}
              >
                {loading
                  ? '...'
                  : value === null
                    ? '—'
                    : value.toLocaleString('pt-BR')}
              </p>

              <p className="text-muted-foreground text-xs">{hint}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="animate-enter-from-center rounded-2xl">
        <CardContent className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold">Ações rápidas</h2>
            <p className="text-muted-foreground text-sm">
              Cadastre novos animais, atualize os já publicados, cuide das
              solicitações e confira como eles aparecem no site.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button asChild>
              <Link href="/admin/animais/novo">
                <PlusIcon /> Cadastrar animal
              </Link>
            </Button>
            <Button variant="outline" asChild>
              <Link href="/admin/animais">
                <PawPrintIcon /> Gerenciar animais
              </Link>
            </Button>
            <Button variant="outline" asChild>
              <Link href="/admin/solicitacoes">
                <ClipboardListIcon /> Ver solicitações
              </Link>
            </Button>
            <Button variant="outline" asChild>
              <Link href="/adopt">Ver animais para adoção</Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
