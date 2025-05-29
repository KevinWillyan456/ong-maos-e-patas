import { PrismaClient } from '@prisma/client'
import jwt from 'jsonwebtoken'

const prisma = new PrismaClient()

const JWT_SECRET = process.env.JWT_SECRET ? process.env.JWT_SECRET : 'secret'

export const verifyToken = async (token: string) => {
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as { id: string }

    const user = await prisma.user.findUnique({
      where: { id: decoded.id },
      select: { id: true, name: true, email: true }
    })

    if (!user) throw new Error('Usuário não encontrado')

    return user
  } catch {
    throw new Error('Token inválido ou expirado')
  }
}
