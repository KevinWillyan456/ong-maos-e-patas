'use client'

import { Card, CardContent } from '@/app/_components/ui/card'
import { AnimalForm, emptyAnimalForm } from '../_components/animal-form'

export default function NovoAnimal() {
  return (
    <div className="space-y-4">
      <Card className="animate-enter-from-center rounded-2xl">
        <CardContent>
          <h1 className="text-primary text-2xl font-bold md:text-3xl">
            Cadastrar animal
          </h1>
          <p className="text-muted-foreground mt-1 text-sm">
            Publique um animal resgatado para que ele apareça na lista de
            adoção.
          </p>
        </CardContent>
      </Card>

      <AnimalForm mode="create" initialValues={emptyAnimalForm()} />
    </div>
  )
}
