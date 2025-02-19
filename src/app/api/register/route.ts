import { db } from '@/app/_lib/prisma'
import bcrypt from 'bcryptjs'
import { NextResponse } from 'next/server'

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const hashedPassword = await bcrypt.hash(body.password, 10)

    const userExists = await db.user.findUnique({
      where: { email: body.email }
    })

    if (userExists) {
      return NextResponse.json(
        { error: 'E-mail já está em uso' },
        { status: 409 }
      )
    }

    const user = await db.user.create({
      data: {
        name: body.name,
        email: body.email,
        password: hashedPassword,
        address: body.address,
        phone: body.phone
      }
    })

    return NextResponse.json(user, { status: 201 })
  } catch {
    return NextResponse.json(
      { error: 'Erro ao criar usuário' },
      { status: 500 }
    )
  }
}
