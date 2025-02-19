'use client'

import { Button } from '@/app/_components/ui/button'
import { Card, CardContent } from '@/app/_components/ui/card'
import { Input } from '@/app/_components/ui/input'
import { Label } from '@/app/_components/ui/label'
import { fetchHandler } from '@/app/_lib/api'
import { zodResolver } from '@hookform/resolvers/zod'
import Image from 'next/image'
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
  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm<FormData>({ resolver: zodResolver(schema) })

  const [loading, setLoading] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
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
      <div className="mx-auto flex h-full w-full justify-center overflow-auto p-5 md:w-1/2 md:p-0 md:px-5 md:pb-5 md:pt-10">
        <Card className="h-fit w-full max-w-[560px] overflow-hidden">
          <CardContent className="w-full px-5 pb-5 pt-10">
            <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
              <h2 className="text-center text-xl font-bold md:text-2xl">
                Faça seu cadastro
              </h2>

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
                  <p className="text-red-500">{errors.name.message}</p>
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
                  <p className="text-red-500">{errors.email.message}</p>
                )}
              </div>

              <div className="grid w-full items-center gap-1.5">
                <Label htmlFor="password" className="text-sm font-medium">
                  Senha <span className="text-red-500">*</span>
                </Label>
                <Input
                  type="password"
                  id="password"
                  placeholder="Senha"
                  minLength={6}
                  {...register('password')}
                  required
                  autoComplete="new-password"
                />
                {errors.password && (
                  <p className="text-red-500">{errors.password.message}</p>
                )}
              </div>

              <div className="grid w-full items-center gap-1.5">
                <Label
                  htmlFor="confirm-password"
                  className="text-sm font-medium"
                >
                  Confirmar senha <span className="text-red-500">*</span>
                </Label>
                <Input
                  type="password"
                  id="confirm-password"
                  placeholder="Confirmar senha"
                  minLength={6}
                  {...register('confirmPassword')}
                  required
                  autoComplete="new-password"
                />
                {errors.confirmPassword && (
                  <p className="text-red-500">
                    {errors.confirmPassword.message}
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
                  <p className="text-red-500">{errors.phone.message}</p>
                )}
              </div>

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
                  <p className="text-red-500">{errors.address.message}</p>
                )}
              </div>

              <div className="flex flex-col">
                <div className="flex items-center space-x-2">
                  <div className="flex items-center justify-center">
                    <Input
                      type="checkbox"
                      id="terms"
                      required
                      {...register('terms')}
                    />
                  </div>

                  <Label htmlFor="terms" className="text-sm">
                    Eu li e aceito os{' '}
                    <Link href="/" className="font-bold text-primary">
                      termos e condições
                    </Link>
                  </Label>
                </div>

                <div>
                  {errors.terms && (
                    <p className="text-red-500">{errors.terms.message}</p>
                  )}
                </div>
              </div>

              <div className="text-center text-xs text-muted-foreground">
                Campos marcados com <span className="text-red-500">*</span> são
                obrigatórios
              </div>

              {errorMessage && <p className="text-red-500">{errorMessage}</p>}

              <Button
                type="submit"
                className="w-full hover:bg-primary-hover"
                disabled={loading}
              >
                {loading ? 'Cadastrando...' : 'Cadastrar'}
              </Button>

              <div className="text-center text-xs font-bold md:text-sm">
                <Link href="/login">Já tem uma conta?</Link>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
