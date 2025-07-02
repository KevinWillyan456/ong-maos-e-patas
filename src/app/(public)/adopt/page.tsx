'use client'

import { Footer } from '@/app/_components/footer'
import { Button } from '@/app/_components/ui/button'
import { Card, CardContent } from '@/app/_components/ui/card'
import { Input } from '@/app/_components/ui/input'
import { Label } from '@/app/_components/ui/label'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/app/_components/ui/select'

import { Animal, AnimalFeature, AnimalImage } from '@prisma/client'
import { useEffect, useState } from 'react'
import { AnimalItem } from './_components/animal-item'

export interface AnimalAdoptCustom extends Animal {
  images: AnimalImage[]
  features: AnimalFeature[]
}

export default function Adopt() {
  const [animals, setAnimals] = useState<AnimalAdoptCustom[]>([])
  const [filteredAnimals, setFilteredAnimals] = useState<AnimalAdoptCustom[]>(
    []
  )
  const [species, setSpecies] = useState('')
  const [gender, setGender] = useState('')
  const [size, setSize] = useState('')
  const [searchName, setSearchName] = useState('')
  const [ageRange, setAgeRange] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchAnimals = async () => {
      setLoading(true)
      setError(null)
      try {
        const data = await fetch('/api/adopt', {
          cache: 'no-store'
        }).then((res) => {
          if (!res.ok) {
            throw new Error('Erro ao buscar animais')
          }
          return res.json()
        })

        setAnimals(data)
        setFilteredAnimals(data)
      } catch (error) {
        console.error(error)
        setError(
          'Não foi possível carregar os animais. Tente novamente mais tarde.'
        )
        setFilteredAnimals([])
      } finally {
        setLoading(false)
      }
    }

    fetchAnimals()
  }, [])

  function getAgeRange(animal: AnimalAdoptCustom) {
    if (animal.age <= 1) return 'CUB'
    if (animal.age > 1 && animal.age < 8) return 'ADULT'
    return 'ELDERLY'
  }

  useEffect(() => {
    let filtered = animals

    if (searchName) {
      filtered = filtered.filter((a) =>
        a.name.toLowerCase().includes(searchName.toLowerCase())
      )
    }
    if (species) {
      filtered = filtered.filter((a) => a.species === species)
    }
    if (gender) {
      filtered = filtered.filter((a) => a.gender === gender)
    }
    if (size) {
      filtered = filtered.filter((a) => a.animalSize === size)
    }
    if (ageRange) {
      filtered = filtered.filter((a) => getAgeRange(a) === ageRange)
    }

    setFilteredAnimals(filtered)
  }, [searchName, species, gender, size, ageRange, animals])

  return (
    <>
      <div className="mx-auto w-full max-w-[1300px] p-5">
        <Card className="mb-4">
          <CardContent className="px-5 py-6">
            <h2 className="text-primary truncate text-center text-2xl font-bold lg:text-start lg:text-3xl">
              Animais para Adoção
            </h2>
          </CardContent>
        </Card>

        <div className="flex flex-col gap-4 md:flex-row">
          <Card className="h-fit w-full shrink-0 md:w-[308px]">
            <section className="flex w-full flex-col gap-4 p-4">
              <h2 className="text-lg font-semibold">Filtros</h2>

              <div className="flex flex-col gap-2">
                <Label htmlFor="name">Nome</Label>
                <Input
                  id="name"
                  type="text"
                  placeholder="Digite o nome do animal"
                  value={searchName}
                  onChange={(e) => setSearchName(e.target.value)}
                />
              </div>

              <div className="flex flex-col gap-2">
                <Label htmlFor="ageRange">Faixa etária</Label>
                <Select onValueChange={setAgeRange} value={ageRange}>
                  <SelectTrigger className="w-full" id="ageRange">
                    <SelectValue placeholder="Selecione uma faixa etária" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      <SelectItem value="CUB">Filhote</SelectItem>
                      <SelectItem value="ADULT">Adulto</SelectItem>
                      <SelectItem value="ELDERLY">Idoso</SelectItem>
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex flex-col gap-2">
                <Label htmlFor="species">Espécie</Label>
                <Select onValueChange={setSpecies} value={species}>
                  <SelectTrigger className="w-full" id="species">
                    <SelectValue placeholder="Selecione uma espécie" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      <SelectItem value="DOG">Cachorro</SelectItem>
                      <SelectItem value="CAT">Gato</SelectItem>
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex flex-col gap-2">
                <Label htmlFor="gender">Gênero</Label>
                <Select onValueChange={setGender} value={gender}>
                  <SelectTrigger className="w-full" id="gender">
                    <SelectValue placeholder="Selecione um gênero" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      <SelectItem value="MALE">Macho</SelectItem>
                      <SelectItem value="FEMALE">Fêmea</SelectItem>
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex flex-col gap-2">
                <Label htmlFor="size">Porte</Label>
                <Select onValueChange={setSize} value={size}>
                  <SelectTrigger className="w-full" id="size">
                    <SelectValue placeholder="Selecione um porte" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      <SelectItem value="SMALL">Pequeno</SelectItem>
                      <SelectItem value="MEDIUM">Médio</SelectItem>
                      <SelectItem value="LARGE">Grande</SelectItem>
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </div>

              <Button
                variant="secondary"
                onClick={() => {
                  setSearchName('')
                  setSpecies('')
                  setGender('')
                  setSize('')
                  setAgeRange('')
                }}
              >
                Limpar filtros
              </Button>
            </section>
          </Card>

          <div className="flex w-full flex-col gap-4">
            <Card>
              <CardContent className="p-5 text-base md:text-xl">
                {loading ? (
                  <p className="animate-pulse text-center text-2xl">
                    Carregando... 🐾
                  </p>
                ) : error ? (
                  <p className="text-center text-lg">{error}</p>
                ) : filteredAnimals.length > 0 &&
                  filteredAnimals.length === 1 ? (
                  '1 Animal Encontrado'
                ) : filteredAnimals.length === 0 ? (
                  'Nenhum Animal Encontrado'
                ) : (
                  `${filteredAnimals.length} Animais Encontrados`
                )}
              </CardContent>
            </Card>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 xl:grid-cols-3">
              {!loading &&
                !error &&
                filteredAnimals?.length > 0 &&
                filteredAnimals.map((animal) => (
                  <AnimalItem key={animal.id} animal={animal} />
                ))}
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </>
  )
}
