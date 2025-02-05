import { Button } from '@/app/_components/ui/button'
import { Card, CardContent } from '@/app/_components/ui/card'
import { Input } from '@/app/_components/ui/input'
import { Label } from '@/app/_components/ui/label'
import Image from 'next/image'
import Link from 'next/link'

export default function Register() {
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
        />
      </div>
      <div className="mx-auto flex h-full w-full justify-center overflow-auto p-5 md:w-1/2 md:p-0 md:px-5 md:pb-5 md:pt-10">
        <Card className="h-fit w-full max-w-[560px] overflow-hidden">
          <CardContent className="w-full px-5 pb-5 pt-10">
            <form className="space-y-4">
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
                  required
                  autoComplete="name"
                />
              </div>

              <div className="grid w-full items-center gap-1.5">
                <Label htmlFor="email" className="text-sm font-medium">
                  E-mail <span className="text-red-500">*</span>
                </Label>
                <Input
                  type="email"
                  id="email"
                  placeholder="E-mail"
                  required
                  autoComplete="email"
                />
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
                  required
                  autoComplete="new-password"
                />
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
                  required
                  autoComplete="new-password"
                />
              </div>

              <div className="grid w-full items-center gap-1.5">
                <Label htmlFor="phone" className="text-sm font-medium">
                  Telefone <span className="text-red-500">*</span>
                </Label>
                <Input
                  type="tel"
                  id="phone"
                  placeholder="Telefone"
                  required
                  autoComplete="tel"
                  minLength={10}
                />
              </div>

              <div className="grid w-full items-center gap-1.5">
                <Label htmlFor="address" className="text-sm font-medium">
                  Endereço <span className="text-red-500">*</span>
                </Label>
                <Input
                  type="text"
                  id="address"
                  placeholder="Endereço"
                  required
                  autoComplete="street-address"
                />
              </div>

              <div className="flex items-center space-x-2">
                <div className="flex items-center justify-center">
                  <Input type="checkbox" id="terms" required />
                </div>
                <Label htmlFor="terms" className="text-sm">
                  Eu li e aceito os{' '}
                  <Link href="/" className="font-bold text-primary">
                    termos e condições
                  </Link>
                </Label>
              </div>

              <div className="text-center text-xs text-muted-foreground">
                Campos marcados com <span className="text-red-500">*</span> são
                obrigatórios
              </div>

              <Button type="submit" className="w-full hover:bg-primary-hover">
                Cadastrar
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
