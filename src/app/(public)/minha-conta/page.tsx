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
import { Button } from '@/app/_components/ui/button'
import { Card, CardContent } from '@/app/_components/ui/card'
import { Input } from '@/app/_components/ui/input'
import { Label } from '@/app/_components/ui/label'
import { useAuth } from '@/app/_contexts/AuthContext'
import { fetchHandler, getAuthToken } from '@/app/_lib/api'
import { formatCep, lookupCep } from '@/app/_lib/cep'
import { formatPhone, onlyDigits, validatePhone } from '@/app/_lib/phone'
import { MapPinIcon, Trash2Icon } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'

interface EnderecoResponse {
  id: string
  logradouro: string
  numero: string
  complemento: string | null
  bairro: string
  cidade: string
  estado: string
  cep: string
}

const emptyEndereco = {
  logradouro: '',
  numero: '',
  complemento: '',
  bairro: '',
  cidade: '',
  estado: '',
  cep: ''
}

type FieldErrors = Record<string, string>

export default function MinhaConta() {
  const { user, isLoading, refreshUser, logout } = useAuth()
  const router = useRouter()

  const [form, setForm] = useState({ nome: '', telefone: '' })
  const [endereco, setEndereco] = useState(emptyEndereco)
  const [enderecoId, setEnderecoId] = useState<string | null>(null)
  const [loadingAddress, setLoadingAddress] = useState(true)
  const [removeDialogOpen, setRemoveDialogOpen] = useState(false)
  const [removing, setRemoving] = useState(false)
  const [removeError, setRemoveError] = useState<string | null>(null)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({})
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error'
    message: string
  } | null>(null)
  const [cepFeedback, setCepFeedback] = useState<{
    type: 'loading' | 'not-found' | 'error'
    message?: string
  } | null>(null)
  const lastCepRef = useRef('')
  const [redirectTo, setRedirectTo] = useState<string | null>(null)

  useEffect(() => {
    const redirect = new URLSearchParams(window.location.search).get('redirect')

    if (redirect?.startsWith('/')) setRedirectTo(redirect)
  }, [])

  useEffect(() => {
    if (!isLoading && !user) {
      const voltarPara = redirectTo
        ? `/minha-conta?redirect=${encodeURIComponent(redirectTo)}`
        : '/minha-conta'

      router.replace(`/login?redirect=${encodeURIComponent(voltarPara)}`)
    }
  }, [isLoading, user, router, redirectTo])

  useEffect(() => {
    if (!user) return

    setForm({
      nome: user.nome,
      telefone: user.telefone ? formatPhone(user.telefone) : ''
    })

    const token = getAuthToken()

    if (!token) {
      setLoadingAddress(false)
      return
    }

    const fetchEndereco = async () => {
      const response = await fetchHandler(`/enderecos/usuario/${user.id}`, {
        headers: { Authorization: `Bearer ${token}` }
      })

      if (response.success && response.data) {
        const data = response.data as EnderecoResponse

        setEnderecoId(data.id)
        setEndereco({
          logradouro: data.logradouro,
          numero: data.numero,
          complemento: data.complemento ?? '',
          bairro: data.bairro,
          cidade: data.cidade,
          estado: data.estado,
          cep: formatCep(data.cep)
        })
        // Evita consultar de novo o CEP que já veio do banco
        lastCepRef.current = onlyDigits(data.cep)
      }

      setLoadingAddress(false)
    }

    fetchEndereco()
  }, [user])

  // Consulta o CEP assim que ele fica completo (8 dígitos)
  useEffect(() => {
    const cep = onlyDigits(endereco.cep)

    if (cep.length !== 8 || cep === lastCepRef.current) return

    lastCepRef.current = cep
    setCepFeedback({ type: 'loading' })

    let cancelled = false

    const lookup = async () => {
      const result = await lookupCep(cep)

      if (cancelled) return

      if (result.status === 'found') {
        setCepFeedback(null)
        setEndereco((previous) => ({
          ...previous,
          logradouro: result.address.logradouro || previous.logradouro,
          bairro: result.address.bairro || previous.bairro,
          cidade: result.address.cidade || previous.cidade,
          estado: result.address.estado || previous.estado
        }))

        setFieldErrors((previous) => {
          const next = { ...previous }
          delete next.logradouro
          delete next.bairro
          delete next.cidade
          delete next.estado
          return next
        })

        return
      }

      setCepFeedback(
        result.status === 'not-found'
          ? {
              type: 'not-found',
              message:
                'CEP não encontrado. Confira o número ou preencha o endereço manualmente.'
            }
          : {
              type: 'error',
              message:
                'Não foi possível consultar o CEP agora. Preencha o endereço manualmente.'
            }
      )
    }

    lookup()

    return () => {
      cancelled = true
    }
  }, [endereco.cep])

  function clearFieldError(field: string) {
    setFieldErrors((previous) => {
      if (!previous[field]) return previous

      const next = { ...previous }
      delete next[field]
      return next
    })
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (!user) return

    const token = getAuthToken()
    if (!token) {
      router.replace('/login?redirect=/minha-conta')
      return
    }

    setFeedback(null)

    const errors: FieldErrors = {}

    if (form.nome.trim().length < 2) {
      errors.nome = 'Informe seu nome completo.'
    }

    const telefoneError = validatePhone(onlyDigits(form.telefone))
    if (telefoneError) {
      errors.telefone = telefoneError
    }

    const enderecoPreenchido = Object.entries(endereco).some(
      ([campo, valor]) => campo !== 'complemento' && valor.trim().length > 0
    )

    if (enderecoPreenchido) {
      if (endereco.logradouro.trim().length < 3) {
        errors.logradouro = 'Informe o logradouro.'
      }
      if (!endereco.numero.trim()) {
        errors.numero = 'Informe o número.'
      }
      if (endereco.bairro.trim().length < 2) {
        errors.bairro = 'Informe o bairro.'
      }
      if (endereco.cidade.trim().length < 2) {
        errors.cidade = 'Informe a cidade.'
      }
      if (!/^[A-Za-z]{2}$/.test(endereco.estado.trim())) {
        errors.estado = 'Informe a UF (ex.: MS).'
      }
      if (!/^\d{5}-?\d{3}$/.test(endereco.cep.trim())) {
        errors.cep = 'CEP inválido.'
      }
    }

    setFieldErrors(errors)

    if (Object.keys(errors).length > 0) return

    setSaving(true)

    try {
      const usuarioResponse = await fetchHandler(`/usuarios/${user.id}`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          nome: form.nome.trim(),
          telefone: onlyDigits(form.telefone)
        })
      })

      if (!usuarioResponse.success) {
        setFeedback({
          type: 'error',
          message:
            usuarioResponse.error || 'Não foi possível salvar seus dados.'
        })
        return
      }

      if (enderecoPreenchido) {
        const enderecoBody = {
          logradouro: endereco.logradouro.trim(),
          numero: endereco.numero.trim(),
          complemento: endereco.complemento.trim() || undefined,
          bairro: endereco.bairro.trim(),
          cidade: endereco.cidade.trim(),
          estado: endereco.estado.trim().toUpperCase(),
          cep: endereco.cep.trim(),
          pais: 'Brasil'
        }

        const enderecoResponse = enderecoId
          ? await fetchHandler(`/enderecos/${enderecoId}`, {
              method: 'PATCH',
              headers: { Authorization: `Bearer ${token}` },
              body: JSON.stringify(enderecoBody)
            })
          : await fetchHandler('/enderecos', {
              method: 'POST',
              headers: { Authorization: `Bearer ${token}` },
              body: JSON.stringify({ ...enderecoBody, usuario_id: user.id })
            })

        if (!enderecoResponse.success) {
          setFeedback({
            type: 'error',
            message:
              enderecoResponse.error || 'Não foi possível salvar o endereço.'
          })
          return
        }

        if (!enderecoId && enderecoResponse.data?.id) {
          setEnderecoId(enderecoResponse.data.id)
        }
      }

      await refreshUser()

      // Veio do fluxo de adoção: volta para o animal já com o cadastro completo
      if (redirectTo && (enderecoId || enderecoPreenchido)) {
        router.push(redirectTo)
        return
      }

      setFeedback({
        type: 'success',
        message: 'Dados atualizados com sucesso.'
      })
    } catch {
      setFeedback({
        type: 'error',
        message: 'Erro ao salvar. Tente novamente.'
      })
    } finally {
      setSaving(false)
    }
  }

  async function handleRemoveEndereco() {
    if (!user || !enderecoId) return

    const token = getAuthToken()
    if (!token) {
      router.replace('/login?redirect=/minha-conta')
      return
    }

    setRemoving(true)
    setRemoveError(null)

    try {
      const response = await fetchHandler(`/enderecos/${enderecoId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      })

      // 404 significa que o endereço já não existe: basta limpar a tela
      if (!response.success && response.status !== 404) {
        setRemoveError(response.error || 'Não foi possível remover o endereço.')
        return
      }

      setEnderecoId(null)
      setEndereco({ ...emptyEndereco })
      lastCepRef.current = ''
      setCepFeedback(null)
      setFieldErrors({})
      setRemoveDialogOpen(false)
      setFeedback({
        type: 'success',
        message: 'Endereço removido com sucesso.'
      })
    } catch {
      setRemoveError('Erro ao remover o endereço. Tente novamente.')
    } finally {
      setRemoving(false)
    }
  }

  async function handleDeleteAccount() {
    if (!user) return

    const token = getAuthToken()

    if (!token) {
      router.replace('/login?redirect=/minha-conta')
      return
    }

    setDeleting(true)
    setDeleteError(null)

    try {
      const response = await fetchHandler(`/usuarios/${user.id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      })

      if (!response.success) {
        setDeleteError(response.error || 'Não foi possível excluir sua conta.')
        return
      }

      // O token deixa de valer: limpa a sessão local e volta para a home
      logout()
      router.replace('/')
    } catch {
      setDeleteError('Erro ao excluir sua conta. Tente novamente.')
    } finally {
      setDeleting(false)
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
              Minha conta
            </h1>
            <p className="text-muted-foreground mt-1 text-sm">
              Mantenha seus dados de contato atualizados para a ONG falar com
              você.
            </p>
          </CardContent>
        </Card>

        <Card className="animate-enter-from-center rounded-2xl">
          <CardContent>
            <form className="space-y-8" onSubmit={handleSubmit} noValidate>
              <section className="space-y-4">
                <h2 className="text-lg font-bold">Dados pessoais</h2>

                <div className="space-y-2">
                  <Label htmlFor="nome">Nome completo *</Label>
                  <Input
                    id="nome"
                    value={form.nome}
                    aria-invalid={Boolean(fieldErrors.nome)}
                    className={fieldErrors.nome ? 'border-destructive' : ''}
                    onChange={(event) => {
                      clearFieldError('nome')
                      setForm({ ...form, nome: event.target.value })
                    }}
                  />
                  {fieldErrors.nome && (
                    <p className="text-destructive text-xs">
                      {fieldErrors.nome}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="email">E-mail</Label>
                  <Input id="email" value={user.email} disabled />
                  <p className="text-muted-foreground text-xs">
                    O e-mail não pode ser alterado.
                  </p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="telefone">Telefone *</Label>
                  <Input
                    id="telefone"
                    type="tel"
                    inputMode="tel"
                    maxLength={15}
                    placeholder="(67) 99999-9999"
                    value={form.telefone}
                    aria-invalid={Boolean(fieldErrors.telefone)}
                    className={fieldErrors.telefone ? 'border-destructive' : ''}
                    onChange={(event) => {
                      clearFieldError('telefone')
                      setForm({
                        ...form,
                        telefone: formatPhone(event.target.value)
                      })
                    }}
                  />
                  {fieldErrors.telefone && (
                    <p className="text-destructive text-xs">
                      {fieldErrors.telefone}
                    </p>
                  )}
                </div>
              </section>

              <section className="space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-bold">Endereço</h2>
                    <p className="text-muted-foreground text-xs">
                      Opcional. Comece pelo CEP: logradouro, bairro, cidade e UF
                      são preenchidos automaticamente.
                    </p>
                  </div>

                  {!loadingAddress && enderecoId && (
                    <Button
                      type="button"
                      variant="outline"
                      className="text-destructive hover:text-destructive"
                      onClick={() => {
                        setRemoveError(null)
                        setRemoveDialogOpen(true)
                      }}
                    >
                      <Trash2Icon /> Remover endereço
                    </Button>
                  )}
                </div>

                {loadingAddress ? (
                  <p className="text-muted-foreground animate-pulse text-sm">
                    Carregando endereço...
                  </p>
                ) : (
                  <>
                    <div className="bg-primary/5 border-primary/20 space-y-3 rounded-lg border p-4">
                      <div className="space-y-2">
                        <Label htmlFor="cep">CEP</Label>
                        <Input
                          id="cep"
                          inputMode="numeric"
                          maxLength={9}
                          placeholder="00000-000"
                          aria-describedby="cep-hint"
                          value={endereco.cep}
                          aria-invalid={Boolean(fieldErrors.cep)}
                          className={`sm:max-w-[220px] ${
                            fieldErrors.cep ? 'border-destructive' : ''
                          }`}
                          onChange={(event) => {
                            clearFieldError('cep')
                            setEndereco({
                              ...endereco,
                              cep: formatCep(event.target.value)
                            })
                          }}
                        />
                        {fieldErrors.cep && (
                          <p className="text-destructive text-xs">
                            {fieldErrors.cep}
                          </p>
                        )}
                        {cepFeedback?.type === 'loading' && (
                          <p className="text-muted-foreground animate-pulse text-xs">
                            Buscando endereço pelo CEP...
                          </p>
                        )}
                        {(cepFeedback?.type === 'not-found' ||
                          cepFeedback?.type === 'error') && (
                          <p className="text-destructive text-xs">
                            {cepFeedback.message}
                          </p>
                        )}
                      </div>
                      <p
                        id="cep-hint"
                        className="text-muted-foreground flex items-start gap-2 text-xs"
                      >
                        <MapPinIcon className="mt-0.5 size-3.5 shrink-0" />
                        Preencha o CEP primeiro e o restante do endereço será
                        preenchido automaticamente.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                      <div className="space-y-2 sm:col-span-2">
                        <Label htmlFor="logradouro">Logradouro</Label>
                        <Input
                          id="logradouro"
                          placeholder="Rua das Flores"
                          value={endereco.logradouro}
                          aria-invalid={Boolean(fieldErrors.logradouro)}
                          className={
                            fieldErrors.logradouro ? 'border-destructive' : ''
                          }
                          onChange={(event) => {
                            clearFieldError('logradouro')
                            setEndereco({
                              ...endereco,
                              logradouro: event.target.value
                            })
                          }}
                        />
                        {fieldErrors.logradouro && (
                          <p className="text-destructive text-xs">
                            {fieldErrors.logradouro}
                          </p>
                        )}
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="numero">Número</Label>
                        <Input
                          id="numero"
                          placeholder="123"
                          value={endereco.numero}
                          aria-invalid={Boolean(fieldErrors.numero)}
                          className={
                            fieldErrors.numero ? 'border-destructive' : ''
                          }
                          onChange={(event) => {
                            clearFieldError('numero')
                            setEndereco({
                              ...endereco,
                              numero: event.target.value
                            })
                          }}
                        />
                        {fieldErrors.numero && (
                          <p className="text-destructive text-xs">
                            {fieldErrors.numero}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div className="space-y-2">
                        <Label htmlFor="complemento">Complemento</Label>
                        <Input
                          id="complemento"
                          placeholder="Apto, bloco (opcional)"
                          value={endereco.complemento}
                          onChange={(event) =>
                            setEndereco({
                              ...endereco,
                              complemento: event.target.value
                            })
                          }
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="bairro">Bairro</Label>
                        <Input
                          id="bairro"
                          value={endereco.bairro}
                          aria-invalid={Boolean(fieldErrors.bairro)}
                          className={
                            fieldErrors.bairro ? 'border-destructive' : ''
                          }
                          onChange={(event) => {
                            clearFieldError('bairro')
                            setEndereco({
                              ...endereco,
                              bairro: event.target.value
                            })
                          }}
                        />
                        {fieldErrors.bairro && (
                          <p className="text-destructive text-xs">
                            {fieldErrors.bairro}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                      <div className="space-y-2 sm:col-span-2">
                        <Label htmlFor="cidade">Cidade</Label>
                        <Input
                          id="cidade"
                          value={endereco.cidade}
                          aria-invalid={Boolean(fieldErrors.cidade)}
                          className={
                            fieldErrors.cidade ? 'border-destructive' : ''
                          }
                          onChange={(event) => {
                            clearFieldError('cidade')
                            setEndereco({
                              ...endereco,
                              cidade: event.target.value
                            })
                          }}
                        />
                        {fieldErrors.cidade && (
                          <p className="text-destructive text-xs">
                            {fieldErrors.cidade}
                          </p>
                        )}
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="estado">UF</Label>
                        <Input
                          id="estado"
                          maxLength={2}
                          placeholder="MS"
                          value={endereco.estado}
                          aria-invalid={Boolean(fieldErrors.estado)}
                          className={
                            fieldErrors.estado ? 'border-destructive' : ''
                          }
                          onChange={(event) => {
                            clearFieldError('estado')
                            setEndereco({
                              ...endereco,
                              estado: event.target.value.toUpperCase()
                            })
                          }}
                        />
                        {fieldErrors.estado && (
                          <p className="text-destructive text-xs">
                            {fieldErrors.estado}
                          </p>
                        )}
                      </div>
                    </div>
                  </>
                )}

                {enderecoId && (
                  <AlertDialog
                    open={removeDialogOpen}
                    onOpenChange={(open) => {
                      setRemoveDialogOpen(open)
                      if (!open) setRemoveError(null)
                    }}
                  >
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Remover endereço?</AlertDialogTitle>
                        <AlertDialogDescription>
                          O endereço salvo será removido da sua conta. Você
                          poderá cadastrar um novo endereço depois.
                        </AlertDialogDescription>
                      </AlertDialogHeader>

                      {removeError && (
                        <p className="text-destructive text-sm">
                          {removeError}
                        </p>
                      )}

                      <AlertDialogFooter>
                        <AlertDialogCancel disabled={removing}>
                          Cancelar
                        </AlertDialogCancel>
                        <Button
                          type="button"
                          variant="destructive"
                          disabled={removing}
                          onClick={handleRemoveEndereco}
                        >
                          {removing ? 'Removendo...' : 'Remover endereço'}
                        </Button>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                )}
              </section>

              {feedback && (
                <p
                  role="status"
                  className={
                    feedback.type === 'success'
                      ? 'text-sm font-medium text-green-600 dark:text-green-400'
                      : 'text-destructive text-sm font-medium'
                  }
                >
                  {feedback.message}
                </p>
              )}

              <Button type="submit" className="w-full" disabled={saving}>
                {saving ? 'Salvando...' : 'Salvar alterações'}
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card className="animate-enter-from-center border-destructive/40 mt-6 rounded-2xl">
          <CardContent className="space-y-3">
            <h2 className="text-destructive text-lg font-bold">
              Excluir conta
            </h2>
            <p className="text-muted-foreground text-sm">
              A exclusão é permanente. Sua conta, seu endereço e suas
              solicitações de adoção serão apagados. Animais que você cadastrou
              continuam no site, sem vínculo com a sua conta.
            </p>
            <Button
              type="button"
              variant="destructive"
              onClick={() => {
                setDeleteError(null)
                setDeleteDialogOpen(true)
              }}
            >
              <Trash2Icon /> Excluir minha conta
            </Button>
          </CardContent>
        </Card>
      </div>

      <AlertDialog
        open={deleteDialogOpen}
        onOpenChange={(open) => {
          setDeleteDialogOpen(open)
          if (!open) setDeleteError(null)
        }}
      >
        <AlertDialogContent className="rounded-xl">
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir sua conta?</AlertDialogTitle>
            <AlertDialogDescription className="text-base">
              Esta ação não pode ser desfeita. Seus dados de cadastro, seu
              endereço e as suas solicitações de adoção serão removidos.
              {user.tipo === 'ADMIN' && (
                <>
                  {' '}
                  Contas de administrador não podem ser excluídas por aqui.
                </>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>

          {deleteError && (
            <p className="text-destructive text-sm">{deleteError}</p>
          )}

          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleting}>
              Manter conta
            </AlertDialogCancel>
            <Button
              type="button"
              variant="destructive"
              disabled={deleting}
              onClick={handleDeleteAccount}
            >
              {deleting ? 'Excluindo...' : 'Excluir definitivamente'}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <Footer />
    </>
  )
}
