import { db } from '@/app/_lib/prisma'
import { NextResponse } from 'next/server'

export async function GET(req: Request) {
  try {
    const url = new URL(req.url)
    const id = url.searchParams.get('id')

    if (id) {
      const animal = await db.animal.findUnique({
        where: { id: id },
        include: {
          features: true,
          images: true
        }
      })

      if (!animal) {
        return NextResponse.json(
          { error: 'Animal não encontrado' },
          { status: 404 }
        )
      }

      return NextResponse.json(animal, { status: 200 })
    } else {
      return NextResponse.json({ error: 'ID não fornecido' }, { status: 400 })
    }
  } catch (error) {
    console.error(error)
    return NextResponse.json(
      { error: 'Erro ao buscar animais' },
      { status: 500 }
    )
  }
}
