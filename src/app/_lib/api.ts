const API_URL = process.env.NEXT_PUBLIC_API_URL
  ? process.env.NEXT_PUBLIC_API_URL
  : '/api'

export function getAuthToken(): string | null {
  if (typeof window === 'undefined') return null

  return localStorage.getItem('token')
}

export async function fetchHandler(
  endpoint: string,
  options: RequestInit & {
    method?: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH' | 'OPTIONS'
  } = {}
) {
  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers
    }
  })

  if (!response.ok) {
    const error = await response.json().catch(() => null)

    return {
      success: false,
      error: error?.error || 'Não foi possível concluir a requisição',
      ...(error ?? {}),
      status: response.status
    }
  }
  return response.json()
}
