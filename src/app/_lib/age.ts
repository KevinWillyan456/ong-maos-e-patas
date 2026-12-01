// Formata a idade (em anos) com o plural correto: 1 ano / 2 anos
export function formatAge(idade: number): string {
  return idade === 1 ? '1 ano' : `${idade} anos`
}
