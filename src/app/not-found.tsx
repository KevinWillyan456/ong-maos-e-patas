import Link from 'next/link'
import { Button } from './_components/ui/button'
import { Card, CardContent } from './_components/ui/card'

export default function NotFound() {
  return (
    <section
      className="flex w-full items-center justify-center"
      style={{ minHeight: 'calc(100dvh - 80px)' }}
    >
      <Card style={{ maxWidth: '600px', width: 'calc(100% - 40px)' }}>
        <CardContent className="flex flex-col items-center justify-center space-y-4 p-8">
          <h1 className="text-4xl font-bold">Ops!</h1>
          <p className="text-center text-lg">
            Desculpe, a página que você está procurando não existe.
          </p>
          <Button asChild>
            <Link href="/">Voltar para a Página Inicial</Link>
          </Button>
        </CardContent>
      </Card>
    </section>
  )
}
