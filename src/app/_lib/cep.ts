// Consulta de CEP com ViaCEP e fallback para BrasilAPI

export interface CepAddress {
  logradouro: string
  bairro: string
  cidade: string
  estado: string
}

export type CepLookupResult =
  | { status: 'found'; address: CepAddress }
  | { status: 'not-found' }
  | { status: 'error' }

export function formatCep(value: string): string {
  const digits = value.replace(/\D/g, '').slice(0, 8)

  if (digits.length <= 5) return digits

  return `${digits.slice(0, 5)}-${digits.slice(5)}`
}

async function fetchViaCep(cep: string): Promise<CepAddress | null> {
  const response = await fetch(`https://viacep.com.br/ws/${cep}/json/`)

  if (!response.ok) {
    throw new Error('ViaCEP indisponível')
  }

  const data = await response.json()

  // CEP com formato válido mas inexistente retorna { erro: true }
  if (data.erro) return null

  return {
    logradouro: data.logradouro ?? '',
    bairro: data.bairro ?? '',
    cidade: data.localidade ?? '',
    estado: data.uf ?? ''
  }
}

async function fetchBrasilApi(cep: string): Promise<CepAddress | null> {
  const response = await fetch(`https://brasilapi.com.br/api/cep/v2/${cep}`)

  if (response.status === 404) return null

  if (!response.ok) {
    throw new Error('BrasilAPI indisponível')
  }

  const data = await response.json()

  return {
    logradouro: data.street ?? '',
    bairro: data.neighborhood ?? '',
    cidade: data.city ?? '',
    estado: data.state ?? ''
  }
}

/**
 * Busca o endereço de um CEP de 8 dígitos.
 * Tenta a ViaCEP primeiro e usa a BrasilAPI como fallback.
 */
export async function lookupCep(value: string): Promise<CepLookupResult> {
  const cep = value.replace(/\D/g, '')

  if (cep.length !== 8) {
    return { status: 'not-found' }
  }

  try {
    const address = await fetchViaCep(cep)

    // A ViaCEP é a fonte principal: quando ela responde "não encontrado",
    // não vale consultar o fallback (evita dados divergentes)
    return address ? { status: 'found', address } : { status: 'not-found' }
  } catch {
    // ViaCEP fora do ar: segue para o fallback
  }

  try {
    const address = await fetchBrasilApi(cep)

    if (address) return { status: 'found', address }

    return { status: 'not-found' }
  } catch {
    return { status: 'error' }
  }
}
