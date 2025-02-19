'use client'

import { Button } from '@/app/_components/ui/button'
import { Card, CardContent } from '@/app/_components/ui/card'
import { Input } from '@/app/_components/ui/input'
import { Label } from '@/app/_components/ui/label'
import { useAuth } from '@/app/_contexts/AuthContext'
import { fetchHandler } from '@/app/_lib/api'
import { zodResolver } from '@hookform/resolvers/zod'
import Image from 'next/image'
import Link from 'next/link'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'

export default function Login() {
  const [loading, setLoading] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')

  const { login } = useAuth()

  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm<{ email: string; password: string }>({
    resolver: zodResolver(
      z.object({
        email: z.string().email('E-mail inválido'),
        password: z.string().min(6, 'Senha deve ter pelo menos 6 caracteres')
      })
    )
  })

  const onSubmit = async (data: { email: string; password: string }) => {
    setLoading(true)
    setErrorMessage('')
    try {
      const response = await fetchHandler('/login', {
        method: 'POST',
        body: JSON.stringify(data)
      })
      if (!response.error) {
        login(response.token)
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
    <div className="h-[calc(100dvh-80px)] md:flex">
      <div className="relative hidden h-full w-1/2 md:block">
        <div className="absolute left-0 top-0 z-10 h-full w-full bg-black/20"></div>
        <Image
          src="https://i.ibb.co/pBL9ZNH8/background.png"
          alt="background"
          fill
          className="pointer-events-none select-none object-cover"
          sizes="(max-width: 640px) 100vw, 640px"
          priority={false}
          placeholder="blur"
          blurDataURL="https://i.ibb.co/pBL9ZNH8/background.png"
        />
      </div>
      <div className="mx-auto flex h-full w-full items-center justify-center p-5 md:w-1/2">
        <Card className="w-full max-w-[400px]">
          <CardContent className="w-full px-5 pb-5 pt-10">
            <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
              <h2 className="text-center text-xl font-bold md:text-2xl">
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
                  <p className="text-red-500">{errors.email.message}</p>
                )}
              </div>

              <div className="grid w-full items-center gap-1.5">
                <Label htmlFor="password" className="text-sm font-medium">
                  Senha
                </Label>
                <Input
                  type="password"
                  id="password"
                  placeholder="Senha"
                  minLength={6}
                  autoComplete="current-password"
                  {...register('password')}
                  required
                />
                {errors.password && (
                  <p className="text-red-500">{errors.password.message}</p>
                )}
              </div>

              {errorMessage && <p className="text-red-500">{errorMessage}</p>}

              <Button
                type="submit"
                className="w-full hover:bg-primary-hover"
                disabled={loading}
              >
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
