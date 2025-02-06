import { db } from '@/app/_lib/prisma'
import { NextResponse } from 'next/server'

export async function GET() {
  try {
    const animals = await db.animal.findMany()
    const animalsImages = await db.animalImage.findMany()
    const animalsFeatures = await db.animalFeature.findMany()

    const animalsFormatted = animals.map((animal) => {
      const animalImages = animalsImages.filter(
        (animalImage) => animalImage.animalId === animal.id
      )
      const animalFeatures = animalsFeatures.filter(
        (animalFeature) => animalFeature.animalId === animal.id
      )

      return {
        animal: {
          ...animal,
          images: animalImages,
          features: animalFeatures
        }
      }
    })

    return NextResponse.json(animalsFormatted, { status: 200 })
  } catch {
    return NextResponse.json(
      { error: 'Erro ao buscar animais' },
      { status: 500 }
    )
  }
}
