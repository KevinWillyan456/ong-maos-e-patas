'use client'

import { createContext, useContext, useEffect, useState } from 'react'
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
  login: (token: string) => void
  logout: () => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const fetchUser = async () => {
      const token = localStorage.getItem('token')

      if (token) {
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
          }
        } catch {
          localStorage.removeItem('token')
        }
      }
      setIsLoading(false)
    }

    fetchUser()
  }, [])

  const login = (token: string) => {
    localStorage.setItem('token', token)
    window.location.href = '/'
  }

  const logout = () => {
    localStorage.removeItem('token')
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, isLoading, login, logout }}>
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
