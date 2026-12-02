// Espécies, gêneros e portes aceitos pela API, com os rótulos em português
// usados nas telas. As listas precisam manter os mesmos valores do enum do
// Prisma, porque são enviadas direto para a API.

export const ESPECIES = [
  'CACHORRO',
  'GATO',
  'PASSARO',
  'AVE',
  'ROEDOR',
  'REPTIL',
  'PEIXE',
  'OUTRO'
] as const

export type Especie = (typeof ESPECIES)[number]

export const ESPECIE_LABELS: Record<Especie, string> = {
  CACHORRO: 'Cachorro',
  GATO: 'Gato',
  PASSARO: 'Pássaro',
  AVE: 'Ave',
  ROEDOR: 'Roedor',
  REPTIL: 'Réptil',
  PEIXE: 'Peixe',
  OUTRO: 'Outro'
}

export const GENEROS = ['MACHO', 'FEMEA'] as const

export type Genero = (typeof GENEROS)[number]

export const GENERO_LABELS: Record<Genero, string> = {
  MACHO: 'Macho',
  FEMEA: 'Fêmea'
}

export const PORTES = ['PEQUENO', 'MEDIO', 'GRANDE'] as const

export type Porte = (typeof PORTES)[number]

export const PORTE_LABELS: Record<Porte, string> = {
  PEQUENO: 'Pequeno',
  MEDIO: 'Médio',
  GRANDE: 'Grande'
}
