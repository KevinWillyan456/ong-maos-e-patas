'use client'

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
import { Textarea } from '@/app/_components/ui/textarea'
import {
  ESPECIES,
  ESPECIE_LABELS,
  GENEROS,
  GENERO_LABELS,
  PORTES,
  PORTE_LABELS,
  type Especie,
  type Genero,
  type Porte
} from '@/app/_lib/animal'
import { fetchHandler, getAuthToken } from '@/app/_lib/api'
import { ImageIcon, PlusIcon, Trash2Icon, TriangleAlert } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'

const MAX_IMAGENS = 6
const MAX_CARACTERISTICAS = 12

// Valor sentinela para a opção "não informado" do porte: o SelectItem não
// aceita valor vazio, e uma string vazia no formulário significa "sem porte".
const SEM_PORTE = 'SEM_PORTE'

export interface AnimalFormImage {
  /** Preenchido quando a imagem já existe no banco (modo edição) */
  id?: string
  url: string
}

export interface AnimalFormCaracteristica {
  /** Preenchido quando a característica já existe no banco (modo edição) */
  id?: string
  nome: string
}

export interface AnimalFormValues {
  nome: string
  especie: Especie | ''
  genero: Genero | ''
  porte: Porte | ''
  idade: string
  raca: string
  descricao: string
  imagens: AnimalFormImage[]
  caracteristicas: AnimalFormCaracteristica[]
}

export function emptyAnimalForm(): AnimalFormValues {
  return {
    nome: '',
    especie: '',
    genero: '',
    porte: '',
    idade: '',
    raca: '',
    descricao: '',
    imagens: [{ url: '' }],
    caracteristicas: []
  }
}

interface AnimalFormProps {
  mode: 'create' | 'edit'
  animalId?: string
  initialValues: AnimalFormValues
}

function isValidUrl(value: string) {
  try {
    const url = new URL(value)

    return url.protocol === 'http:' || url.protocol === 'https:'
  } catch {
    return false
  }
}

export function AnimalForm({ mode, animalId, initialValues }: AnimalFormProps) {
  const router = useRouter()

  const [values, setValues] = useState<AnimalFormValues>(initialValues)
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error'
    message: string
  } | null>(null)
  const [saving, setSaving] = useState(false)

  function clearFieldError(field: string) {
    setFieldErrors((previous) => {
      if (!previous[field]) return previous

      const next = { ...previous }
      delete next[field]
      return next
    })
  }

  function updateField<K extends keyof AnimalFormValues>(
    field: K,
    value: AnimalFormValues[K]
  ) {
    clearFieldError(field)
    setValues((previous) => ({ ...previous, [field]: value }))
  }

  function updateImagem(index: number, url: string) {
    clearFieldError('imagens')
    setValues((previous) => ({
      ...previous,
      imagens: previous.imagens.map((imagem, position) =>
        position === index ? { ...imagem, url } : imagem
      )
    }))
  }

  function addImagem() {
    clearFieldError('imagens')
    setValues((previous) =>
      previous.imagens.length >= MAX_IMAGENS
        ? previous
        : { ...previous, imagens: [...previous.imagens, { url: '' }] }
    )
  }

  function removeImagem(index: number) {
    setValues((previous) => ({
      ...previous,
      imagens: previous.imagens.filter((_, position) => position !== index)
    }))
  }

  function updateCaracteristica(index: number, nome: string) {
    clearFieldError('caracteristicas')
    setValues((previous) => ({
      ...previous,
      caracteristicas: previous.caracteristicas.map(
        (caracteristica, position) =>
          position === index ? { ...caracteristica, nome } : caracteristica
      )
    }))
  }

  function addCaracteristica() {
    clearFieldError('caracteristicas')
    setValues((previous) =>
      previous.caracteristicas.length >= MAX_CARACTERISTICAS
        ? previous
        : {
            ...previous,
            caracteristicas: [...previous.caracteristicas, { nome: '' }]
          }
    )
  }

  function removeCaracteristica(index: number) {
    setValues((previous) => ({
      ...previous,
      caracteristicas: previous.caracteristicas.filter(
        (_, position) => position !== index
      )
    }))
  }

  /**
   * Sincroniza fotos e características depois que o animal já tem ID:
   * exclui o que saiu da tela, atualiza o que mudou e cria o que é novo.
   * Retorna quantas operações falharam, para avisar o administrador.
   */
  async function saveRelatedRecords(
    savedId: string,
    token: string,
    images: AnimalFormImage[],
    caracteristicas: AnimalFormCaracteristica[]
  ) {
    const headers = { Authorization: `Bearer ${token}` }
    let failures = 0

    const previousImages = mode === 'edit' ? initialValues.imagens : []
    const currentImageIds = new Set(
      images.map((imagem) => imagem.id).filter(Boolean)
    )

    for (const imagem of previousImages) {
      if (!imagem.id || currentImageIds.has(imagem.id)) continue

      const response = await fetchHandler(`/imagens/${imagem.id}`, {
        method: 'DELETE',
        headers
      })

      if (!response.success) failures++
    }

    for (const imagem of images) {
      if (!imagem.id) {
        const response = await fetchHandler('/imagens', {
          method: 'POST',
          headers,
          body: JSON.stringify({ url: imagem.url, animal_id: savedId })
        })

        if (!response.success) failures++
        continue
      }

      const original = previousImages.find((item) => item.id === imagem.id)

      if (original && original.url.trim() !== imagem.url) {
        const response = await fetchHandler(`/imagens/${imagem.id}`, {
          method: 'PATCH',
          headers,
          body: JSON.stringify({ url: imagem.url })
        })

        if (!response.success) failures++
      }
    }

    const previousCaracteristicas =
      mode === 'edit' ? initialValues.caracteristicas : []
    const currentCaracteristicaIds = new Set(
      caracteristicas.map((caracteristica) => caracteristica.id).filter(Boolean)
    )

    for (const caracteristica of previousCaracteristicas) {
      if (!caracteristica.id || currentCaracteristicaIds.has(caracteristica.id))
        continue

      const response = await fetchHandler(
        `/caracteristicas/${caracteristica.id}`,
        {
          method: 'DELETE',
          headers
        }
      )

      if (!response.success) failures++
    }

    for (const caracteristica of caracteristicas) {
      if (!caracteristica.id) {
        const response = await fetchHandler('/caracteristicas', {
          method: 'POST',
          headers,
          body: JSON.stringify({
            nome: caracteristica.nome,
            animal_id: savedId
          })
        })

        if (!response.success) failures++
        continue
      }

      const original = previousCaracteristicas.find(
        (item) => item.id === caracteristica.id
      )

      if (original && original.nome !== caracteristica.nome) {
        const response = await fetchHandler(
          `/caracteristicas/${caracteristica.id}`,
          {
            method: 'PATCH',
            headers,
            body: JSON.stringify({ nome: caracteristica.nome })
          }
        )

        if (!response.success) failures++
      }
    }

    return failures
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const token = getAuthToken()

    if (!token) {
      setFeedback({
        type: 'error',
        message: 'Sessão expirada. Entre novamente.'
      })
      return
    }

    setFeedback(null)

    const nome = values.nome.trim()
    const idade = values.idade.trim()
    const images = values.imagens
      .map((imagem) => ({ id: imagem.id, url: imagem.url.trim() }))
      .filter((imagem) => imagem.url.length > 0)
    const caracteristicas = values.caracteristicas
      .map((caracteristica) => ({
        id: caracteristica.id,
        nome: caracteristica.nome.trim()
      }))
      .filter((caracteristica) => caracteristica.nome.length > 0)

    const errors: Record<string, string> = {}

    if (nome.length < 2) {
      errors.nome = 'Informe o nome do animal (mínimo 2 caracteres).'
    }
    if (!values.especie) {
      errors.especie = 'Selecione a espécie.'
    }
    if (!values.genero) {
      errors.genero = 'Selecione o gênero.'
    }
    if (idade && (!/^\d+$/.test(idade) || Number(idade) > 60)) {
      errors.idade = 'Informe a idade em anos (número inteiro entre 0 e 60).'
    }
    if (images.some((imagem) => !isValidUrl(imagem.url))) {
      errors.imagens = 'Use URLs completas, começando com http:// ou https://.'
    }
    if (
      caracteristicas.some((caracteristica) => caracteristica.nome.length < 2)
    ) {
      errors.caracteristicas =
        'Cada característica precisa de pelo menos 2 caracteres.'
    }

    setFieldErrors(errors)

    if (Object.keys(errors).length > 0) return

    const animalBody =
      mode === 'create'
        ? {
            nome,
            especie: values.especie,
            genero: values.genero,
            ...(values.porte ? { porte: values.porte } : {}),
            ...(idade ? { idade: Number(idade) } : {}),
            ...(values.raca.trim() ? { raca: values.raca.trim() } : {}),
            ...(values.descricao.trim()
              ? { descricao: values.descricao.trim() }
              : {})
          }
        : {
            nome,
            especie: values.especie,
            genero: values.genero,
            // Na edição, campos vazios são enviados como null para que o
            // administrador consiga apagar uma informação já salva.
            porte: values.porte || null,
            idade: idade ? Number(idade) : null,
            raca: values.raca.trim() || null,
            descricao: values.descricao.trim() || null
          }

    setSaving(true)

    try {
      const response = await fetchHandler(
        mode === 'create' ? '/animais' : `/animais/${animalId}`,
        {
          method: mode === 'create' ? 'POST' : 'PATCH',
          headers: { Authorization: `Bearer ${token}` },
          body: JSON.stringify(animalBody)
        }
      )

      if (!response.success) {
        setFeedback({
          type: 'error',
          message: response.error || 'Não foi possível salvar o animal.'
        })
        return
      }

      const savedId: string | undefined = response.data?.id ?? animalId

      if (!savedId) {
        setFeedback({
          type: 'error',
          message:
            'O animal foi salvo, mas a API não retornou o identificador para salvar fotos e características.'
        })
        return
      }

      const failures = await saveRelatedRecords(
        savedId,
        token,
        images,
        caracteristicas
      )

      if (failures > 0) {
        if (mode === 'create') {
          // O animal já existe: abre a edição dele para o reenvio não criar
          // um cadastro duplicado
          router.push(`/admin/animais/${savedId}/editar`)
          return
        }

        setFeedback({
          type: 'error',
          message: `Animal salvo, mas ${failures} ${
            failures === 1 ? 'informação' : 'informações'
          } de fotos/características não ${
            failures === 1 ? 'foi gravada' : 'foram gravadas'
          }. Edite o animal para completar.`
        })
        return
      }

      // Volta para a listagem, que já mostra o animal no topo
      router.push(
        mode === 'create' ? '/admin/animais?novo=1' : '/admin/animais?salvo=1'
      )
    } catch {
      setFeedback({
        type: 'error',
        message: 'Erro ao salvar o animal. Tente novamente.'
      })
    } finally {
      setSaving(false)
    }
  }

  return (
    <Card className="animate-enter-from-center rounded-2xl">
      <CardContent>
        <form className="space-y-8" onSubmit={handleSubmit} noValidate>
          <section className="space-y-4">
            <h2 className="text-lg font-bold">Dados do animal</h2>

            <div className="space-y-2">
              <Label htmlFor="nome">Nome *</Label>
              <Input
                id="nome"
                value={values.nome}
                placeholder="Ex.: Bolinha"
                maxLength={60}
                disabled={saving}
                aria-invalid={Boolean(fieldErrors.nome)}
                className={fieldErrors.nome ? 'border-destructive' : ''}
                onChange={(event) => updateField('nome', event.target.value)}
              />
              {fieldErrors.nome && (
                <p className="text-destructive text-xs">{fieldErrors.nome}</p>
              )}
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="especie">Espécie *</Label>
                <Select
                  value={values.especie}
                  disabled={saving}
                  onValueChange={(value) =>
                    updateField('especie', value as Especie)
                  }
                >
                  <SelectTrigger className="w-full" id="especie">
                    <SelectValue placeholder="Selecione" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      {ESPECIES.map((especie) => (
                        <SelectItem key={especie} value={especie}>
                          {ESPECIE_LABELS[especie]}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
                {fieldErrors.especie && (
                  <p className="text-destructive text-xs">
                    {fieldErrors.especie}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="genero">Gênero *</Label>
                <Select
                  value={values.genero}
                  disabled={saving}
                  onValueChange={(value) =>
                    updateField('genero', value as Genero)
                  }
                >
                  <SelectTrigger className="w-full" id="genero">
                    <SelectValue placeholder="Selecione" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      {GENEROS.map((genero) => (
                        <SelectItem key={genero} value={genero}>
                          {GENERO_LABELS[genero]}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
                {fieldErrors.genero && (
                  <p className="text-destructive text-xs">
                    {fieldErrors.genero}
                  </p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="space-y-2">
                <Label htmlFor="porte">Porte</Label>
                <Select
                  value={values.porte || SEM_PORTE}
                  disabled={saving}
                  onValueChange={(value) =>
                    updateField(
                      'porte',
                      value === SEM_PORTE ? '' : (value as Porte)
                    )
                  }
                >
                  <SelectTrigger className="w-full" id="porte">
                    <SelectValue placeholder="Não informado" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      <SelectItem value={SEM_PORTE}>Não informado</SelectItem>
                      {PORTES.map((porte) => (
                        <SelectItem key={porte} value={porte}>
                          {PORTE_LABELS[porte]}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="idade">Idade (anos)</Label>
                <Input
                  id="idade"
                  inputMode="numeric"
                  placeholder="Ex.: 2"
                  maxLength={2}
                  value={values.idade}
                  disabled={saving}
                  aria-invalid={Boolean(fieldErrors.idade)}
                  className={fieldErrors.idade ? 'border-destructive' : ''}
                  onChange={(event) =>
                    updateField('idade', event.target.value.replace(/\D/g, ''))
                  }
                />
                {fieldErrors.idade && (
                  <p className="text-destructive text-xs">
                    {fieldErrors.idade}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="raca">Raça</Label>
                <Input
                  id="raca"
                  placeholder="Ex.: SRD"
                  maxLength={60}
                  value={values.raca}
                  disabled={saving}
                  onChange={(event) => updateField('raca', event.target.value)}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="descricao">Descrição</Label>
              <Textarea
                id="descricao"
                rows={4}
                maxLength={1000}
                placeholder="Conte um pouco sobre o animal, o temperamento e os cuidados que ele precisa."
                value={values.descricao}
                disabled={saving}
                onChange={(event) =>
                  updateField('descricao', event.target.value)
                }
              />
            </div>
          </section>

          <section className="space-y-3">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold">Fotos</h2>
                <p className="text-muted-foreground text-xs">
                  Cole o link público de cada foto. A primeira aparece como
                  capa.
                </p>
              </div>

              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={saving || values.imagens.length >= MAX_IMAGENS}
                onClick={addImagem}
              >
                <PlusIcon /> Adicionar foto
              </Button>
            </div>

            <div className="space-y-3">
              {values.imagens.map((imagem, index) => (
                <div key={index} className="flex items-start gap-3">
                  <div className="bg-muted relative size-16 shrink-0 overflow-hidden rounded-lg">
                    {isValidUrl(imagem.url) ? (
                      <Image
                        src={imagem.url}
                        alt={`Foto ${index + 1}`}
                        fill
                        sizes="64px"
                        className="object-cover"
                      />
                    ) : (
                      <div className="text-muted-foreground flex h-full w-full items-center justify-center">
                        <ImageIcon className="size-5" />
                      </div>
                    )}
                  </div>

                  <div className="flex-1 space-y-1">
                    <Input
                      aria-label={`URL da foto ${index + 1}`}
                      placeholder="https://exemplo.com/foto.jpg"
                      value={imagem.url}
                      disabled={saving}
                      aria-invalid={Boolean(fieldErrors.imagens)}
                      className={
                        fieldErrors.imagens ? 'border-destructive' : ''
                      }
                      onChange={(event) =>
                        updateImagem(index, event.target.value)
                      }
                    />
                    {index === 0 && (
                      <p className="text-muted-foreground text-xs">
                        Foto de capa.
                      </p>
                    )}
                  </div>

                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label={`Remover foto ${index + 1}`}
                    disabled={saving}
                    onClick={() => removeImagem(index)}
                  >
                    <Trash2Icon className="text-destructive" />
                  </Button>
                </div>
              ))}

              {values.imagens.length === 0 && (
                <p className="text-muted-foreground text-sm">
                  Nenhuma foto informada. O animal aparecerá com a imagem
                  padrão.
                </p>
              )}
            </div>

            {fieldErrors.imagens && (
              <p className="text-destructive text-xs">{fieldErrors.imagens}</p>
            )}
          </section>

          <section className="space-y-3">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold">Características</h2>
                <p className="text-muted-foreground text-xs">
                  Ex.: Vacinado, Castrado, Vermifugado, Sociável.
                </p>
              </div>

              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={
                  saving || values.caracteristicas.length >= MAX_CARACTERISTICAS
                }
                onClick={addCaracteristica}
              >
                <PlusIcon /> Adicionar
              </Button>
            </div>

            <div className="space-y-3">
              {values.caracteristicas.map((caracteristica, index) => (
                <div key={index} className="flex items-center gap-3">
                  <Input
                    aria-label={`Característica ${index + 1}`}
                    placeholder="Ex.: Vacinado"
                    maxLength={60}
                    value={caracteristica.nome}
                    disabled={saving}
                    aria-invalid={Boolean(fieldErrors.caracteristicas)}
                    className={
                      fieldErrors.caracteristicas ? 'border-destructive' : ''
                    }
                    onChange={(event) =>
                      updateCaracteristica(index, event.target.value)
                    }
                  />

                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label={`Remover característica ${index + 1}`}
                    disabled={saving}
                    onClick={() => removeCaracteristica(index)}
                  >
                    <Trash2Icon className="text-destructive" />
                  </Button>
                </div>
              ))}

              {values.caracteristicas.length === 0 && (
                <p className="text-muted-foreground text-sm">
                  Nenhuma característica informada.
                </p>
              )}
            </div>

            {fieldErrors.caracteristicas && (
              <p className="text-destructive text-xs">
                {fieldErrors.caracteristicas}
              </p>
            )}
          </section>

          {feedback && (
            <div
              role="alert"
              className={
                feedback.type === 'success'
                  ? 'flex items-start gap-3 rounded-lg border border-green-600/40 bg-green-600/10 p-3'
                  : 'border-destructive/40 bg-destructive/10 flex items-start gap-3 rounded-lg border p-3'
              }
            >
              {feedback.type === 'error' && (
                <TriangleAlert className="text-destructive mt-0.5 h-5 w-5 shrink-0" />
              )}
              <p
                className={
                  feedback.type === 'success'
                    ? 'text-sm font-medium text-green-700 dark:text-green-400'
                    : 'text-muted-foreground text-sm'
                }
              >
                {feedback.message}
              </p>
            </div>
          )}

          <div className="flex flex-col gap-3 sm:flex-row">
            <Button
              type="submit"
              className="w-full sm:w-auto"
              disabled={saving}
            >
              {saving
                ? 'Salvando...'
                : mode === 'create'
                  ? 'Cadastrar animal'
                  : 'Salvar alterações'}
            </Button>

            <Button
              type="button"
              variant="outline"
              className="w-full sm:w-auto"
              disabled={saving}
              asChild
            >
              <Link href="/admin/animais">Cancelar</Link>
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
