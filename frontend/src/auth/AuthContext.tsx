import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'

import {
  clearSession,
  getStoredUser,
  hasAccessToken,
  loginRequest,
  registerRequest,
} from '../api/client'
import type { UserProfile } from '../api/types'

type AuthContextValue = {
  user: UserProfile | null
  isAuthenticated: boolean
  login: (email: string, password: string) => Promise<void>
  register: (email: string, password: string, name: string) => Promise<void>
  logout: () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(() => {
    if (!hasAccessToken()) return null
    return getStoredUser()
  })

  useEffect(() => {
    if (hasAccessToken() && !getStoredUser()) {
      clearSession()
      setUser(null)
    }
  }, [])

  const login = useCallback(async (email: string, password: string) => {
    await loginRequest(email, password)
    setUser(getStoredUser())
  }, [])

  const register = useCallback(async (email: string, password: string, name: string) => {
    await registerRequest(email, password, name)
    setUser(getStoredUser())
  }, [])

  const logout = useCallback(() => {
    clearSession()
    setUser(null)
  }, [])

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isAuthenticated: Boolean(user && hasAccessToken()),
      login,
      register,
      logout,
    }),
    [user, login, register, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
