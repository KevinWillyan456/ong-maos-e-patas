// eslint-disable-next-line @typescript-eslint/no-require-imports
const { PrismaClient } = require('@prisma/client')

const prisma = new PrismaClient()

async function seedDatabase() {
  try {
    const images = [
      'https://i.ibb.co/N6H40DTf/dog-3.png',
      'https://i.ibb.co/mrMj3zCr/dog-9.png',
      'https://i.ibb.co/b5sw0jpH/dog-4.png',
      'https://i.ibb.co/ZRdCTVbY/dog-7.png',
      'https://i.ibb.co/3YmfBDhr/dog-5.png',
      'https://i.ibb.co/0RCXcDtC/dog-6.png'
    ]

    const dogNames = ['Max', 'Luna', 'Spike', 'Bella', 'Brutus', 'Pingo']

    const dogBreeds = [
      'Golden Retriever',
      'Poodle',
      'Bulldog',
      'Beagle',
      'Dalmatian',
      'Pug'
    ]

    const dogAge = [4, 3, 4, 5, 6, 7]

    const dogGenders = ['Macho', 'Fêmea', 'Macho', 'Fêmea', 'Macho', 'Macho']

    const dogDescriptions = [
      'Adora brincar e correr no parque.',
      'Ama receber carinho e atenção.',
      'Gosta de passear e conhecer novos lugares.',
      'Adora brincar com outros animais.',
      'Gosta de dormir e descansar.',
      'Ama comer e experimentar novos petiscos.'
    ]

    const dogSizes = ['Grande', 'Pequeno', 'Médio', 'Grande', 'Médio', 'Grande']

    const dogFeatures = [
      'Vacinado',
      'Vermifugado',
      'Castrado',
      'Vacinado',
      'Vermifugado',
      'Castrado'
    ]

    for (let i = 0; i < 6; i++) {
      const name = dogNames[i]
      const breed = dogBreeds[i]
      const species = 'Cachorro'
      const age = dogAge[i]
      const gender = dogGenders[i]
      const description = dogDescriptions[i]
      const animalSize = dogSizes[i]
      const features = dogFeatures
      const image = images[i]

      const createdAnimal = await prisma.Animal.create({
        data: {
          name,
          breed,
          species,
          age,
          gender,
          description,
          animalSize
        }
      })

      await prisma.AnimalImage.create({
        data: {
          url: image,
          animal: {
            connect: { id: createdAnimal.id }
          }
        }
      })

      for (const feature of features) {
        await prisma.AnimalFeature.create({
          data: {
            name: feature,
            animal: {
              connect: { id: createdAnimal.id }
            }
          }
        })
      }
    }

    await prisma.$disconnect()
  } catch (error) {
    console.error('Erro ao popular o banco de dados:', error)
  }
}

seedDatabase()
