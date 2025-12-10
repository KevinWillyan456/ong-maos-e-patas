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

const loginSchema = z.object({
  email: z.string().email('E-mail inválido'),
  senha: z.string().min(6, 'Senha deve ter pelo menos 6 caracteres')
})

type LoginFormData = z.infer<typeof loginSchema>

export default function Login() {
  const [loading, setLoading] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const [showPassword, setShowPassword] = useState(false)

  const { login } = useAuth()

  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema)
  })

  const onSubmit = async (data: LoginFormData) => {
    setLoading(true)
    setErrorMessage('')
    try {
      const response = await fetchHandler('/auth/login', {
        method: 'POST',
        body: JSON.stringify(data)
      })
      if (response.success && response.data?.token) {
        login(response.data.token)
      } else {
        setErrorMessage(response.error || 'Erro no login')
      }
    } catch {
      setErrorMessage('Erro inesperado. Tente novamente.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="h-[calc(100dvh-80px)]">
      <div className="mx-auto flex h-full w-full items-center justify-center p-5">
        <Card className="animate-enter-from-center w-full max-w-[400px]">
          <CardContent className="w-full px-7 pt-12 pb-7">
            <form className="space-y-5" onSubmit={handleSubmit(onSubmit)}>
              <h2 className="text-primary mb-4 text-center text-2xl font-bold md:text-3xl">
                Faça seu login
              </h2>

              <div className="grid w-full items-center gap-1.5">
                <Label htmlFor="email" className="text-sm font-medium">
                  E-mail
                </Label>
                <Input
                  type="email"
                  id="email"
                  placeholder="E-mail"
                  autoComplete="email"
                  {...register('email')}
                  required
                />
                {errors.email && (
                  <p className="animate-fade-in text-red-500">
                    {errors.email.message}
                  </p>
                )}
              </div>

              <div className="grid w-full items-center gap-1.5">
                <Label htmlFor="senha" className="text-sm font-medium">
                  Senha
                </Label>
                <div className="relative">
                  <Input
                    type={showPassword ? 'text' : 'password'}
                    id="senha"
                    placeholder="Senha"
                    minLength={6}
                    autoComplete="current-password"
                    className="pr-10"
                    {...register('senha')}
                    required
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

              {errorMessage && (
                <p className="animate-fade-in text-red-500">{errorMessage}</p>
              )}

              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? 'Entrando...' : 'Entrar'}
              </Button>

              <div className="space-y-3">
                <div className="text-center text-xs font-bold md:text-sm">
                  <Link href="/">Esqueceu sua senha?</Link>
                </div>

                <div className="text-center text-xs md:text-sm">
                  Não tem uma conta?{' '}
                  <Link className="font-bold" href="/register">
                    Cadastre-se
                  </Link>
                </div>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
