import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'
import { api, getAdminToken, setAdminToken } from '../lib/api'

type AuthContextValue = {
  isAuthenticated: boolean
  token: string | null
  login: (password: string) => Promise<void>
  logout: () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(() => getAdminToken())

  const login = useCallback(async (password: string) => {
    const nextToken = await api.adminLogin(password)
    setAdminToken(nextToken)
    setToken(nextToken)
  }, [])

  const logout = useCallback(() => {
    setAdminToken(null)
    setToken(null)
  }, [])

  const value = useMemo(
    () => ({ isAuthenticated: Boolean(token), token, login, logout }),
    [token, login, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used inside AuthProvider')
  return context
}
