'use client'

import { Button } from '@/app/_components/ui/button'
import { Card, CardContent } from '@/app/_components/ui/card'
import { fetchHandler, getAuthToken } from '@/app/_lib/api'
import Link from 'next/link'
import { use, useEffect, useState } from 'react'
import {
  AnimalForm,
  type AnimalFormValues
} from '../../_components/animal-form'
import type { AdminAnimal } from '../../page'

export default function EditarAnimal({
  params
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = use(params)

  const [values, setValues] = useState<AnimalFormValues | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false

    const fetchAnimal = async () => {
      const token = getAuthToken()

      if (!token) {
        setError('Sessão expirada. Entre novamente.')
        return
      }

      try {
        const response = await fetchHandler(`/animais/${id}`, {
          headers: { Authorization: `Bearer ${token}` }
        })

        if (cancelled) return

        if (!response.success || !response.data) {
          setError(response.error || 'Animal não encontrado.')
          return
        }

        const animal = response.data as AdminAnimal

        setValues({
          nome: animal.nome ?? '',
          especie: animal.especie,
          genero: animal.genero,
          porte: animal.porte ?? '',
          idade: animal.idade === null ? '' : String(animal.idade),
          raca: animal.raca ?? '',
          descricao: animal.descricao ?? '',
          imagens: (animal.imagens ?? []).map((imagem) => ({
            id: imagem.id,
            url: imagem.url
          })),
          caracteristicas: (animal.caracteristicas ?? []).map(
            (caracteristica) => ({
              id: caracteristica.id,
              nome: caracteristica.nome
            })
          )
        })
      } catch {
        if (!cancelled) setError('Erro ao carregar o animal.')
      }
    }

    fetchAnimal()

    return () => {
      cancelled = true
    }
  }, [id])

  return (
    <div className="space-y-4">
      <Card className="animate-enter-from-center rounded-2xl">
        <CardContent>
          <h1 className="text-primary text-2xl font-bold md:text-3xl">
            Editar animal
          </h1>
          <p className="text-muted-foreground mt-1 text-sm">
            Atualize os dados, as fotos e as características do animal.
          </p>
        </CardContent>
      </Card>

      {error ? (
        <Card className="animate-enter-from-center rounded-2xl">
          <CardContent className="flex flex-col items-center gap-4 text-center">
            <p className="text-destructive">{error}</p>
            <Button variant="outline" asChild>
              <Link href="/admin/animais">Voltar para a lista</Link>
            </Button>
          </CardContent>
        </Card>
      ) : !values ? (
        <Card className="rounded-2xl">
          <CardContent>
            <p className="animate-pulse text-center text-2xl">
              Carregando... 🐾
            </p>
          </CardContent>
        </Card>
      ) : (
        <AnimalForm mode="edit" animalId={id} initialValues={values} />
      )}
    </div>
  )
}
