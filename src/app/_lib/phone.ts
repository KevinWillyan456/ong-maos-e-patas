// Utilitários de telefone brasileiro usados nos formulários do app

export function onlyDigits(value: string): string {
  return value.replace(/\D/g, '')
}

// Formata o telefone no padrão brasileiro enquanto o usuário digita
export function formatPhone(value: string): string {
  let digits = onlyDigits(value)

  // Remove o código do país caso o número seja colado com +55
  if (digits.length > 11 && digits.startsWith('55')) {
    digits = digits.slice(2)
  }

  digits = digits.slice(0, 11)

  if (!digits) return ''

  if (digits.length <= 2) return `(${digits}`

  const ddd = digits.slice(0, 2)
  const rest = digits.slice(2)

  if (rest.length <= 4) return `(${ddd}) ${rest}`

  // Celular (11 dígitos) usa 5 dígitos antes do hífen; fixo (10) usa 4
  const splitIndex = digits.length > 10 ? 5 : 4
  const first = rest.slice(0, splitIndex)
  const second = rest.slice(splitIndex)

  return second ? `(${ddd}) ${first}-${second}` : `(${ddd}) ${first}`
}

// Regras de telefone brasileiro: DDD válido + fixo (10) ou celular (11, começando com 9)
export function validatePhone(digits: string): string | null {
  if (digits.length === 0) return 'Informe o telefone.'

  if (digits.length !== 10 && digits.length !== 11) {
    return 'Informe DDD + número: 10 dígitos (fixo) ou 11 (celular).'
  }

  const ddd = Number(digits.slice(0, 2))

  if (Number.isNaN(ddd) || ddd < 11) {
    return 'DDD inválido. Use o código da sua região (ex.: 67).'
  }

  const numero = digits.slice(2)

  if (/^(\d)\1+$/.test(numero)) {
    return 'Informe um número de telefone válido.'
  }

  if (digits.length === 11 && !numero.startsWith('9')) {
    return 'Celular deve ter 9 dígitos começando com 9 após o DDD.'
  }

  if (digits.length === 10 && !/^[2-5]/.test(numero)) {
    return 'Telefone fixo deve começar com 2, 3, 4 ou 5 após o DDD.'
  }

  return null
}
