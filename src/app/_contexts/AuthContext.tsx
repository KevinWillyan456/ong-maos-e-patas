'use client'

import { createContext, useContext, useEffect, useState } from 'react'
import { fetchHandler } from '../_lib/api'

interface User {
  id: string
  name: string
  email: string
}

interface AuthContextType {
  user: User | null
  login: (token: string) => void
  logout: () => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null)

  useEffect(() => {
    const fetchUser = async () => {
      const token = localStorage.getItem('token')

      if (token) {
        const data = await fetchHandler('/user', {
          headers: {
            Authorization: `Bearer ${token}`
          }
        })

        if (!data.error && data.id && data.name && data.email) {
          setUser(data)
        } else {
          localStorage.removeItem('token')
        }
      }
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
    <AuthContext.Provider value={{ user, login, logout }}>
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
