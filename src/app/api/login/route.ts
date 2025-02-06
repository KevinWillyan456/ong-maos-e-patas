import { db } from '@/app/_lib/prisma'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { NextResponse } from 'next/server'

const JWT_SECRET = process.env.JWT_SECRET || 'secret'

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const user = await db.user.findUnique({ where: { email: body.email } })

    if (!user) {
      return NextResponse.json(
        { error: 'E-mail ou senha inválidos' },
        { status: 404 }
      )
    }

    const isPasswordValid = await bcrypt.compare(body.password, user.password)
    if (!isPasswordValid) {
      return NextResponse.json(
        { error: 'E-mail ou senha inválidos' },
        { status: 401 }
      )
    }

    const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, {
      expiresIn: '1h'
    })
    return NextResponse.json({ token }, { status: 200 })
  } catch {
    return NextResponse.json({ error: 'Erro ao fazer login' }, { status: 500 })
  }
}
