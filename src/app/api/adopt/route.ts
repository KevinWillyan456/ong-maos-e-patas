import { db } from '@/app/_lib/prisma'
import { NextResponse } from 'next/server'

export async function GET() {
  try {
    const animals = await db.animal.findMany({
      include: {
        images: true,
        features: true
      }
    })

    return NextResponse.json(animals, { status: 200 })
  } catch {
    return NextResponse.json(
      { error: 'Erro ao buscar animais' },
      { status: 500 }
    )
  }
}
