/* eslint-disable @typescript-eslint/no-require-imports */
/* eslint-disable @typescript-eslint/no-explicit-any */
const { PrismaClient } = require('@prisma/client')

const prisma = new PrismaClient()

const main = async () => {
  await prisma.$transaction(async (tx: any) => {
    await tx.animal.deleteMany()

    // Animais
    const animals = [
      {
        name: 'Max',
        breed: 'Golden Retriever',
        species: 'DOG',
        age: 4,
        gender: 'MALE',
        description: 'Adora brincar e correr no parque.',
        animalSize: 'LARGE',
        images: ['https://i.ibb.co/N6H40DTf/dog-3.png'],
        features: ['Vacinado', 'Vermifugado', 'Castrado']
      },
      {
        name: 'Luna',
        breed: 'Poodle',
        species: 'DOG',
        age: 3,
        gender: 'FEMALE',
        description: 'Ama receber carinho e atenção.',
        animalSize: 'SMALL',
        images: ['https://i.ibb.co/mrMj3zCr/dog-9.png'],
        features: ['Vacinado', 'Vermifugado', 'Castrado']
      },
      {
        name: 'Spike',
        breed: 'Bulldog',
        species: 'DOG',
        age: 4,
        gender: 'MALE',
        description: 'Gosta de passear e conhecer novos lugares.',
        animalSize: 'MEDIUM',
        images: ['https://i.ibb.co/b5sw0jpH/dog-4.png'],
        features: ['Vacinado', 'Vermifugado']
      },
      {
        name: 'Bella',
        breed: 'Beagle',
        species: 'DOG',
        age: 5,
        gender: 'FEMALE',
        description: 'Adora brincar com outros animais.',
        animalSize: 'LARGE',
        images: ['https://i.ibb.co/ZRdCTVbY/dog-7.png'],
        features: ['Vacinado']
      },
      {
        name: 'Brutus',
        breed: 'Dalmatian',
        species: 'DOG',
        age: 6,
        gender: 'MALE',
        description: 'Gosta de dormir e descansar.',
        animalSize: 'MEDIUM',
        images: ['https://i.ibb.co/3YmfBDhr/dog-5.png'],
        features: ['Vermifugado', 'Castrado']
      },
      {
        name: 'Pingo',
        breed: 'Pug',
        species: 'DOG',
        age: 7,
        gender: 'MALE',
        description: 'Ama comer e experimentar novos petiscos.',
        animalSize: 'LARGE',
        images: ['https://i.ibb.co/0RCXcDtC/dog-6.png'],
        features: ['Castrado', 'Vermifugado', 'Vacinado']
      }
    ]

    const excludeKeys = ['images', 'features']
    const animalsWithoutImagesAndFeatures = animals.map((animal) =>
      Object.fromEntries(
        Object.entries(animal).filter(([key]) => !excludeKeys.includes(key))
      )
    )

    // Criar animais
    await tx.animal.createMany({
      data: animalsWithoutImagesAndFeatures
    })

    // Buscar animais criados
    const animalRecords = await tx.animal.findMany()

    // Criar imagens dos animais
    for (const [index, animal] of animalRecords.entries()) {
      await tx.animalImage.createMany({
        data: animals[index].images.map((url: string) => ({
          url,
          animalId: animal.id
        }))
      })
    }

    // Criar características dos animais
    for (const [index, animal] of animalRecords.entries()) {
      await tx.animalFeature.createMany({
        data: animals[index].features.map((name: string) => ({
          name,
          animalId: animal.id
        }))
      })
    }
  })
}

main()
  .catch((e) => {
    throw e
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
