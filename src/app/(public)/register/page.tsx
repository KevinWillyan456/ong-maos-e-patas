'use client'

import { Button } from '@/app/_components/ui/button'
import { Card, CardContent } from '@/app/_components/ui/card'
import { Input } from '@/app/_components/ui/input'
import { Label } from '@/app/_components/ui/label'
import { useAuth } from '@/app/_contexts/AuthContext'
import { fetchHandler } from '@/app/_lib/api'
import { zodResolver } from '@hookform/resolvers/zod'
import { EyeIcon, EyeOffIcon } from 'lucide-react'
import Link from 'next/link'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'

const schema = z
  .object({
    nome: z
      .string()
      .min(1, 'Nome é obrigatório')
      .min(2, 'Nome deve ter no mínimo 2 caracteres')
      .max(50, 'Nome muito longo'),
    email: z.string().email('E-mail inválido'),
    senha: z.string().min(6, 'Senha deve conter no mínimo 6 caracteres'),
    confirmarSenha: z
      .string()
      .min(6, 'Confirmar senha deve conter no mínimo 6 caracteres'),
    telefone: z.string().min(10, 'Telefone inválido'),
    termos: z
      .boolean()
      .refine((val) => val === true, 'Você deve aceitar os termos e condições')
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
    trigger
  } = useForm<FormData>({ resolver: zodResolver(schema), mode: 'onTouched' })

  const [loading, setLoading] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const { login } = useAuth()

  const onSubmit = async (data: FormData) => {
    setLoading(true)
    setErrorMessage('')
    try {
      // Enviar dados para a API com os campos corretos
      const response = await fetchHandler('/auth/register', {
        method: 'POST',
        body: JSON.stringify({
          nome: data.nome,
          email: data.email,
          senha: data.senha,
          telefone: data.telefone
        })
      })
      if (response.success && response.data?.token) {
        // Login automático após cadastro
        login(response.data.token)
      } else {
        setErrorMessage(response.error || 'Erro no cadastro')
      }
    } catch {
      setErrorMessage('Erro inesperado. Tente novamente.')
    } finally {
      setLoading(false)
    }
  }

  const nextStep = async () => {
    let valid = false
    if (step === 1) {
      valid = await trigger(['nome', 'email', 'telefone'])
    } else if (step === 2) {
      valid = await trigger(['senha', 'confirmarSenha', 'termos'])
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
                    placeholder="Telefone"
                    {...register('telefone')}
                    required
                    autoComplete="tel"
                    minLength={10}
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
                      className="pr-10"
                      minLength={6}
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
                      className="pr-10"
                      minLength={6}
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

                <div className="flex flex-col">
                  <div className="flex items-center space-x-2">
                    <div className="flex items-center justify-center">
                      <Input
                        type="checkbox"
                        id="termos"
                        className="accent-primary h-4 w-4"
                        required
                        {...register('termos')}
                      />
                    </div>

                    <Label htmlFor="termos" className="gap-1 text-sm">
                      Eu li e aceito os{' '}
                      <Link href="/" className="text-primary font-bold">
                        termos e condições
                      </Link>
                    </Label>
                  </div>

                  <div>
                    {errors.termos && (
                      <p className="animate-fade-in text-red-500">
                        {errors.termos.message}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            )}

            <div className="text-muted-foreground text-center text-xs">
              Campos marcados com <span className="text-red-500">*</span> são
              obrigatórios
            </div>

            {errorMessage && (
              <p className="animate-fade-in text-red-500">{errorMessage}</p>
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
              <Link href="/login">Já tem uma conta?</Link>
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
