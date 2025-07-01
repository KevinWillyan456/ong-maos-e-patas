import Link from 'next/link'
import { Button } from './_components/ui/button'
import { Card, CardContent } from './_components/ui/card'

export default function NotFound() {
  return (
    <Card
      className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"
      style={{ maxWidth: '600px', width: 'calc(100% - 40px)' }}
    >
      <CardContent className="flex flex-col items-center justify-center space-y-4 p-8">
        <h1 className="text-2xl font-bold lg:text-4xl">Ops!</h1>
        <p className="text-center lg:text-lg">
          Desculpe, a página que você está procurando não existe.
        </p>
        <Button asChild>
          <Link href="/">Voltar para a Página Inicial</Link>
        </Button>
      </CardContent>
    </Card>
  )
}
