'use client'

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState
} from 'react'
import { fetchHandler } from '../_lib/api'

interface User {
  id: string
  nome: string
  email: string
  telefone?: string
  tipo?: string
}

interface AuthContextType {
  user: User | null
  isLoading: boolean
  login: (token: string, redirectTo?: string) => void
  logout: () => void
  refreshUser: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  const fetchUser = useCallback(async () => {
    const token = localStorage.getItem('token')

    if (!token) {
      setUser(null)
      return
    }

    try {
      const response = await fetchHandler('/auth/me', {
        headers: {
          Authorization: `Bearer ${token}`
        }
      })

      if (response.success && response.data) {
        setUser(response.data)
      } else {
        localStorage.removeItem('token')
        setUser(null)
      }
    } catch {
      localStorage.removeItem('token')
      setUser(null)
    }
  }, [])

  useEffect(() => {
    const loadUser = async () => {
      await fetchUser()
      setIsLoading(false)
    }

    loadUser()
  }, [fetchUser])

  const login = (token: string, redirectTo = '/') => {
    localStorage.setItem('token', token)

    const target = redirectTo.startsWith('/') ? redirectTo : '/'
    window.location.href = target
  }

  const logout = () => {
    localStorage.removeItem('token')
    setUser(null)
  }

  const refreshUser = async () => {
    await fetchUser()
  }

  return (
    <AuthContext.Provider
      value={{ user, isLoading, login, logout, refreshUser }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
