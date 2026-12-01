'use client'

import { Button } from '@/app/_components/ui/button'
import { Card, CardContent } from '@/app/_components/ui/card'
import { Input } from '@/app/_components/ui/input'
import { Label } from '@/app/_components/ui/label'
import { useAuth } from '@/app/_contexts/AuthContext'
import { fetchHandler } from '@/app/_lib/api'
import { formatPhone, onlyDigits, validatePhone } from '@/app/_lib/phone'
import { zodResolver } from '@hookform/resolvers/zod'
import { EyeIcon, EyeOffIcon, TriangleAlert } from 'lucide-react'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'

const schema = z
  .object({
    nome: z
      .string()
      .min(1, 'Nome é obrigatório')
      .min(2, 'Nome deve ter no mínimo 2 caracteres')
      .max(50, 'Nome muito longo'),
    email: z.string().trim().email('E-mail inválido'),
    senha: z.string().min(6, 'Senha deve conter no mínimo 6 caracteres'),
    confirmarSenha: z
      .string()
      .min(6, 'Confirmar senha deve conter no mínimo 6 caracteres'),
    telefone: z.string().superRefine((value, ctx) => {
      const message = validatePhone(onlyDigits(value))

      if (message) {
        ctx.addIssue({ code: 'custom', message })
      }
    })
  })
  .superRefine(({ confirmarSenha, senha }, ctx) => {
    if (confirmarSenha !== senha) {
      ctx.addIssue({
        code: 'custom',
        message: 'As senhas não coincidem',
        path: ['confirmarSenha']
      })
    }
  })

type FormData = z.infer<typeof schema>

export default function Register() {
  const [step, setStep] = useState(1)
  const {
    register,
    handleSubmit,
    formState: { errors },
    trigger,
    setValue
  } = useForm<FormData>({ resolver: zodResolver(schema), mode: 'onTouched' })

  const [loading, setLoading] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [redirectTo, setRedirectTo] = useState<string | null>(null)
  const { login } = useAuth()

  useEffect(() => {
    const redirect = new URLSearchParams(window.location.search).get('redirect')

    if (redirect?.startsWith('/')) setRedirectTo(redirect)
  }, [])

  const onSubmit = async (data: FormData) => {
    setLoading(true)
    setErrorMessage('')
    try {
      // Enviar dados para a API com os campos corretos
      const response = await fetchHandler('/auth/register', {
        method: 'POST',
        body: JSON.stringify({
          nome: data.nome.trim(),
          email: data.email.trim().toLowerCase(),
          senha: data.senha,
          telefone: onlyDigits(data.telefone)
        })
      })
      if (response.success && response.data?.token) {
        // Login automático após cadastro
        const redirect = new URLSearchParams(window.location.search).get(
          'redirect'
        )

        login(response.data.token, redirect ?? undefined)
      } else {
        setErrorMessage(
          response.error || 'Não foi possível concluir o cadastro.'
        )
      }
    } catch {
      setErrorMessage(
        'Não conseguimos falar com o servidor. Verifique sua conexão e tente novamente.'
      )
    } finally {
      setLoading(false)
    }
  }

  const nextStep = async () => {
    let valid = false
    if (step === 1) {
      valid = await trigger(['nome', 'email', 'telefone'])
    } else if (step === 2) {
      valid = await trigger(['senha', 'confirmarSenha'])
    }
    if (valid) setStep(step + 1)
  }

  const prevStep = () => setStep(step - 1)

  return (
    <div className="mx-auto flex h-full w-full justify-center overflow-auto p-5 md:w-1/2 md:p-0 md:px-5 md:pt-10 md:pb-5">
      <Card className="animate-enter-from-center w-full max-w-[560px]">
        <CardContent className="w-full px-7 pt-12 pb-7">
          <form
            className="space-y-5"
            onSubmit={handleSubmit(onSubmit)}
            autoComplete="off"
            onChange={() => {
              if (errorMessage) setErrorMessage('')
            }}
          >
            <h2 className="text-primary mb-4 text-center text-2xl font-bold md:text-3xl">
              Faça seu cadastro
            </h2>

            {step === 1 && (
              <div className="animate-enter-from-center space-y-5">
                <div className="grid w-full items-center gap-1.5">
                  <Label htmlFor="nome" className="text-sm font-medium">
                    Nome <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    type="text"
                    id="nome"
                    placeholder="Nome completo"
                    autoFocus
                    disabled={loading}
                    aria-invalid={Boolean(errors.nome)}
                    className={errors.nome ? 'border-destructive' : ''}
                    {...register('nome')}
                    required
                    autoComplete="name"
                  />
                  {errors.nome && (
                    <p className="animate-fade-in text-red-500">
                      {errors.nome.message}
                    </p>
                  )}
                </div>

                <div className="grid w-full items-center gap-1.5">
                  <Label htmlFor="email" className="text-sm font-medium">
                    E-mail <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    type="email"
                    id="email"
                    placeholder="E-mail"
                    disabled={loading}
                    aria-invalid={Boolean(errors.email)}
                    className={errors.email ? 'border-destructive' : ''}
                    {...register('email')}
                    required
                    autoComplete="email"
                  />
                  {errors.email && (
                    <p className="animate-fade-in text-red-500">
                      {errors.email.message}
                    </p>
                  )}
                </div>

                <div className="grid w-full items-center gap-1.5">
                  <Label htmlFor="telefone" className="text-sm font-medium">
                    Telefone <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    type="tel"
                    id="telefone"
                    inputMode="tel"
                    maxLength={15}
                    placeholder="(67) 99999-9999"
                    disabled={loading}
                    aria-invalid={Boolean(errors.telefone)}
                    className={errors.telefone ? 'border-destructive' : ''}
                    {...register('telefone')}
                    onChange={(event) =>
                      setValue('telefone', formatPhone(event.target.value), {
                        shouldValidate: true
                      })
                    }
                    required
                    autoComplete="tel"
                  />
                  {errors.telefone && (
                    <p className="animate-fade-in text-red-500">
                      {errors.telefone.message}
                    </p>
                  )}
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="animate-enter-from-center space-y-5">
                <div className="grid w-full items-center gap-1.5">
                  <Label htmlFor="senha" className="text-sm font-medium">
                    Senha <span className="text-red-500">*</span>
                  </Label>
                  <div className="relative">
                    <Input
                      type={showPassword ? 'text' : 'password'}
                      id="senha"
                      placeholder="Senha"
                      className={`pr-10 ${
                        errors.senha ? 'border-destructive' : ''
                      }`}
                      minLength={6}
                      disabled={loading}
                      aria-invalid={Boolean(errors.senha)}
                      {...register('senha')}
                      required
                      autoComplete="new-password"
                    />
                    <button
                      type="button"
                      tabIndex={-1}
                      className="text-muted-foreground absolute top-1/2 right-3 -translate-y-1/2 cursor-pointer"
                      onClick={() => setShowPassword((v) => !v)}
                    >
                      {showPassword ? (
                        <EyeOffIcon size={20} />
                      ) : (
                        <EyeIcon size={20} />
                      )}
                    </button>
                  </div>
                  {errors.senha && (
                    <p className="animate-fade-in text-red-500">
                      {errors.senha.message}
                    </p>
                  )}
                </div>

                <div className="grid w-full items-center gap-1.5">
                  <Label
                    htmlFor="confirmarSenha"
                    className="text-sm font-medium"
                  >
                    Confirmar senha <span className="text-red-500">*</span>
                  </Label>
                  <div className="relative">
                    <Input
                      type={showConfirmPassword ? 'text' : 'password'}
                      id="confirmarSenha"
                      placeholder="Confirmar senha"
                      className={`pr-10 ${
                        errors.confirmarSenha ? 'border-destructive' : ''
                      }`}
                      minLength={6}
                      disabled={loading}
                      aria-invalid={Boolean(errors.confirmarSenha)}
                      {...register('confirmarSenha')}
                      required
                      autoComplete="new-password"
                    />
                    <button
                      type="button"
                      tabIndex={-1}
                      className="text-muted-foreground absolute top-1/2 right-3 -translate-y-1/2 cursor-pointer"
                      onClick={() => setShowConfirmPassword((v) => !v)}
                    >
                      {showConfirmPassword ? (
                        <EyeOffIcon size={20} />
                      ) : (
                        <EyeIcon size={20} />
                      )}
                    </button>
                  </div>
                  {errors.confirmarSenha && (
                    <p className="animate-fade-in text-red-500">
                      {errors.confirmarSenha.message}
                    </p>
                  )}
                </div>
              </div>
            )}

            <div className="text-muted-foreground text-center text-xs">
              Campos marcados com <span className="text-red-500">*</span> são
              obrigatórios
            </div>

            {errorMessage && (
              <div
                role="alert"
                className="border-destructive/40 bg-destructive/10 animate-fade-in flex items-start gap-3 rounded-lg border p-3"
              >
                <TriangleAlert className="text-destructive mt-0.5 h-5 w-5 shrink-0" />
                <p className="text-muted-foreground text-sm">{errorMessage}</p>
              </div>
            )}

            <div className="flex flex-col gap-4">
              {step < 2 && (
                <Button
                  type="button"
                  className="w-full"
                  onClick={nextStep}
                  disabled={loading}
                >
                  Próximo
                </Button>
              )}

              {step === 2 && (
                <Button type="submit" className="w-full" disabled={loading}>
                  {loading ? 'Cadastrando...' : 'Cadastrar'}
                </Button>
              )}

              {step > 1 && (
                <Button
                  type="button"
                  variant="outline"
                  className="w-full"
                  onClick={prevStep}
                  disabled={loading}
                >
                  Voltar
                </Button>
              )}
            </div>

            <div className="text-center text-xs font-bold md:text-sm">
              <Link
                href={
                  redirectTo
                    ? `/login?redirect=${encodeURIComponent(redirectTo)}`
                    : '/login'
                }
              >
                Já tem uma conta?
              </Link>
            </div>
          </form>

          <div className="mt-8">
            <div className="mb-2 flex items-center justify-between">
              <span
                className={`w-full text-center text-xs font-semibold ${
                  step >= 1 ? 'text-primary' : 'text-muted-foreground'
                }`}
              >
                Dados pessoais
              </span>
              <span
                className={`w-full text-center text-xs font-semibold ${
                  step >= 2 ? 'text-primary' : 'text-muted-foreground'
                }`}
              >
                Senha
              </span>
            </div>
            <div className="bg-muted-foreground/20 relative h-2 rounded">
              <div
                className="bg-primary absolute top-0 left-0 h-2 rounded transition-all"
                style={{
                  width: step === 1 ? '50%' : '100%'
                }}
              />
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
