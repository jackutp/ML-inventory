import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import { login as loginRequest } from '../services/api'
import { ROLE_PERMISSIONS } from '../data/mockData'

const AuthContext = createContext(null)
const STORAGE_KEY = 'frio.auth'

const readSession = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(readSession)
  const [loading, setLoading] = useState(false)

  const login = useCallback(async (credentials) => {
    setLoading(true)
    try {
      const data = await loginRequest(credentials)
      const next = { token: data.token, user: data.user }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
      localStorage.setItem('frio.token', data.token)
      setSession(next)
      return next
    } finally {
      setLoading(false)
    }
  }, [])

  const logout = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY)
    localStorage.removeItem('frio.token')
    setSession(null)
  }, [])

  const permissions = session?.user ? ROLE_PERMISSIONS[session.user.role] || [] : []

  const can = useCallback(
    (permission) => permissions.includes('*') || permissions.includes(permission),
    [permissions],
  )

  const value = useMemo(
    () => ({
      session,
      user: session?.user || null,
      token: session?.token || null,
      isAuthenticated: Boolean(session?.token),
      loading,
      login,
      logout,
      can,
    }),
    [session, loading, login, logout, can],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth debe usarse dentro de AuthProvider')
  return context
}
