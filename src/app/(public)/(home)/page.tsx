import { AnimalItem } from '@/app/_components/animal-item'
import { Footer } from '@/app/_components/footer'
import { Card, CardContent } from '@/app/_components/ui/card'
import { Banner } from './_components/banner'

const animalsCards = [
  {
    id: 1,
    name: 'Salvar uma vida',
    description:
      'Ao adotar, você dá uma segunda chance a um animal que precisa de carinho e cuidados. Cada adoção é uma história de transformação e esperança.',
    url: 'https://i.ibb.co/N6H40DTf/dog-3.png'
  },
  {
    id: 2,
    name: 'Companheiro fiel',
    description:
      'Adotar é garantir um amigo leal e amoroso para toda a vida. Cães e gatos podem ser grandes aliados no seu bem-estar emocional e físico.',
    url: 'https://i.ibb.co/99sWzZ4h/dog-2.png'
  },
  {
    id: 3,
    name: 'Combater o abandono',
    description:
      'Ao escolher adotar, você ajuda a reduzir o número de animais abandonados nas ruas. Juntos, podemos construir um mundo mais justo para os bichinhos.',
    url: 'https://i.ibb.co/b5sw0jpH/dog-4.png'
  },
  {
    id: 4,
    name: 'Contribuir com a mudança',
    description:
      'Adotar um animal é uma atitude responsável e consciente. Você ajuda a combater o comércio ilegal de animais e incentiva práticas mais humanitárias e éticas.',
    url: 'https://i.ibb.co/8D7RTT5m/dog-8.png'
  }
]

export default function Home() {
  return (
    <>
      <div className="mx-auto max-w-[1300px] px-5">
        <div className="my-5 space-y-5">
          <Banner />

          <div>
            <Card>
              <CardContent className="mt-5 space-y-4 px-5 md:p-10">
                <h2 className="text-xl font-bold md:text-[32px]">
                  Porque Adotar?
                </h2>
                <p className="text-base md:text-xl">
                  Somos uma organização dedicada a promover o bem-estar dos
                  animais. Nossa missão é resgatar, cuidar e encontrar lares
                  amorosos para pets que precisam de uma segunda chance. Juntos,
                  podemos transformar vidas e garantir que cada animal receba o
                  amor e o cuidado que merece.
                </p>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4">
            {animalsCards.map((animal) => (
              <AnimalItem key={animal.id} {...animal} />
            ))}
          </div>
        </div>
      </div>
      <Footer />
    </>
  )
}
