import { verifyToken } from '@/app/_lib/auth'
import { headers } from 'next/headers'
import { NextResponse } from 'next/server'

export async function GET() {
  const headerList = headers()
  const referer = (await headerList).get('authorization')

  if (!referer)
    return NextResponse.json({ error: 'Token não fornecido' }, { status: 401 })

  const token = referer.split(' ')[1]
  if (!token)
    return NextResponse.json({ error: 'Token não fornecido' }, { status: 401 })

  try {
    const user = await verifyToken(token)
    return NextResponse.json(user, { status: 200 })
  } catch {
    return NextResponse.json(
      { error: 'Erro ao buscar usuário' },
      { status: 500 }
    )
  }
}
