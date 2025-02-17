import { db } from '@/app/_lib/prisma'
import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  try {
    const limit = request.nextUrl.searchParams.get('limit')

    const animals = await db.animal.findMany({
      take: Number(limit) || undefined,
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
