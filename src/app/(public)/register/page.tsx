'use client'

import { Button } from '@/app/_components/ui/button'
import { Card, CardContent } from '@/app/_components/ui/card'
import { Input } from '@/app/_components/ui/input'
import { Label } from '@/app/_components/ui/label'
import { fetchHandler } from '@/app/_lib/api'
import { zodResolver } from '@hookform/resolvers/zod'
import { EyeIcon, EyeOffIcon } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'

const schema = z
  .object({
    name: z
      .string()
      .min(1, 'Nome é obrigatório')
      .min(3, 'Nome inválido')
      .max(50, 'Nome inválido'),
    email: z.string().email('E-mail inválido'),
    password: z.string().min(6, 'Senha deve conter no mínimo 6 caracteres'),
    confirmPassword: z
      .string()
      .min(6, 'Confirmar senha deve conter no mínimo 6 caracteres'),
    address: z.string().min(1, 'Endereço é obrigatório'),
    phone: z.string().min(10, 'Telefone inválido'),
    terms: z
      .boolean()
      .refine((val) => val === true, 'Você deve aceitar os termos e condições')
  })
  .superRefine(({ confirmPassword, password }, ctx) => {
    if (confirmPassword !== password) {
      ctx.addIssue({
        code: 'custom',
        message: 'As senhas não coincidem',
        path: ['confirmPassword']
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
  const router = useRouter()

  const onSubmit = async (data: FormData) => {
    setLoading(true)
    setErrorMessage('')
    try {
      const response = await fetchHandler('/register', {
        method: 'POST',
        body: JSON.stringify(data)
      })
      if (!response.error) {
        router.push('/login')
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
      valid = await trigger(['name', 'email', 'phone'])
    } else if (step === 2) {
      valid = await trigger(['password', 'confirmPassword'])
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
                  <Label htmlFor="name" className="text-sm font-medium">
                    Nome <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    type="text"
                    id="name"
                    placeholder="Nome"
                    {...register('name')}
                    required
                    autoComplete="name"
                  />
                  {errors.name && (
                    <p className="animate-fade-in text-red-500">
                      {errors.name.message}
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
                  <Label htmlFor="phone" className="text-sm font-medium">
                    Telefone <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    type="tel"
                    id="phone"
                    placeholder="Telefone"
                    {...register('phone')}
                    required
                    autoComplete="tel"
                    minLength={10}
                  />
                  {errors.phone && (
                    <p className="animate-fade-in text-red-500">
                      {errors.phone.message}
                    </p>
                  )}
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="animate-enter-from-center space-y-5">
                <div className="grid w-full items-center gap-1.5">
                  <Label htmlFor="password" className="text-sm font-medium">
                    Senha <span className="text-red-500">*</span>
                  </Label>
                  <div className="relative">
                    <Input
                      type={showPassword ? 'text' : 'password'}
                      id="password"
                      placeholder="Senha"
                      className="pr-10"
                      minLength={6}
                      {...register('password')}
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
                  {errors.password && (
                    <p className="animate-fade-in text-red-500">
                      {errors.password.message}
                    </p>
                  )}
                </div>

                <div className="grid w-full items-center gap-1.5">
                  <Label
                    htmlFor="confirm-password"
                    className="text-sm font-medium"
                  >
                    Confirmar senha <span className="text-red-500">*</span>
                  </Label>
                  <div className="relative">
                    <Input
                      type={showConfirmPassword ? 'text' : 'password'}
                      id="confirm-password"
                      placeholder="Confirmar senha"
                      className="pr-10"
                      minLength={6}
                      {...register('confirmPassword')}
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
                  {errors.confirmPassword && (
                    <p className="animate-fade-in text-red-500">
                      {errors.confirmPassword.message}
                    </p>
                  )}
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="animate-enter-from-center space-y-5">
                <div className="grid w-full items-center gap-1.5">
                  <Label htmlFor="address" className="text-sm font-medium">
                    Endereço <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    type="text"
                    id="address"
                    placeholder="Endereço"
                    {...register('address')}
                    required
                    autoComplete="street-address"
                  />
                  {errors.address && (
                    <p className="animate-fade-in text-red-500">
                      {errors.address.message}
                    </p>
                  )}
                </div>

                <div className="flex flex-col">
                  <div className="flex items-center space-x-2">
                    <div className="flex items-center justify-center">
                      <Input
                        type="checkbox"
                        id="terms"
                        className="accent-primary h-4 w-4"
                        required
                        {...register('terms')}
                      />
                    </div>

                    <Label htmlFor="terms" className="gap-1 text-sm">
                      Eu li e aceito os{' '}
                      <Link href="/" className="text-primary font-bold">
                        termos e condições
                      </Link>
                    </Label>
                  </div>

                  <div>
                    {errors.terms && (
                      <p className="animate-fade-in text-red-500">
                        {errors.terms.message}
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
              {step < 3 && (
                <Button
                  type="button"
                  className="w-full"
                  onClick={nextStep}
                  disabled={loading}
                >
                  Próximo
                </Button>
              )}

              {step === 3 && (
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
              <span
                className={`w-full text-center text-xs font-semibold ${
                  step === 3 ? 'text-primary' : 'text-muted-foreground'
                }`}
              >
                Endereço
              </span>
            </div>
            <div className="bg-muted-foreground/20 relative h-2 rounded">
              <div
                className="bg-primary absolute top-0 left-0 h-2 rounded transition-all"
                style={{
                  width: step === 1 ? '33%' : step === 2 ? '66%' : '100%'
                }}
              />
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
