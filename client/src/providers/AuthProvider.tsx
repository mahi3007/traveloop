import { createContext, useCallback, useEffect, useMemo, useState, type PropsWithChildren } from 'react'
import { getMe, loginRequest, signupRequest } from '../services/auth'
import { clearToken, getToken, setToken } from '../services/token'

export type AuthUser = {
  id: string
  email: string
  name: string | null
}

type AuthStatus = 'loading' | 'authenticated' | 'unauthenticated'

type AuthContextValue = {
  status: AuthStatus
  user: AuthUser | null
  token: string | null
  login: (input: { email: string; password: string }) => Promise<void>
  signup: (input: { email: string; password: string; name?: string }) => Promise<void>
  logout: () => void
  refresh: () => Promise<void>
}

// eslint-disable-next-line react-refresh/only-export-components
export const AuthContext = createContext<AuthContextValue | null>(null)

export default function AuthProvider({ children }: PropsWithChildren) {
  const [status, setStatus] = useState<AuthStatus>('loading')
  const [user, setUser] = useState<AuthUser | null>(null)
  const [token, setTokenState] = useState<string | null>(getToken())

  const refresh = useCallback(async () => {
    // ── Dev-only mock bypass ───────────────────────────────────────────────────
    if (import.meta.env.VITE_MOCK_AUTH === 'true') {
      setUser({ id: 'dev-user', email: 'dev@traveloop.local', name: 'Dev User' })
      setStatus('authenticated')
      return
    }
    // ──────────────────────────────────────────────────────────────────────────

    const stored = getToken()
    setTokenState(stored)

    if (!stored) {
      setUser(null)
      setStatus('unauthenticated')
      return
    }

    try {
      const me = await getMe()
      setUser(me.user)
      setStatus('authenticated')
    } catch {
      clearToken()
      setTokenState(null)
      setUser(null)
      setStatus('unauthenticated')
    }
  }, [])

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    refresh()
  }, [refresh])

  const login = useCallback(async (input: { email: string; password: string }) => {
    const res = await loginRequest(input)
    setToken(res.token)
    setTokenState(res.token)
    setUser(res.user)
    setStatus('authenticated')
  }, [])

  const signup = useCallback(
    async (input: { email: string; password: string; name?: string }) => {
      const res = await signupRequest(input)
      setToken(res.token)
      setTokenState(res.token)
      setUser(res.user)
      setStatus('authenticated')
    },
    [],
  )

  const logout = useCallback(() => {
    clearToken()
    setTokenState(null)
    setUser(null)
    setStatus('unauthenticated')
  }, [])

  const value = useMemo<AuthContextValue>(
    () => ({ status, user, token, login, signup, logout, refresh }),
    [status, user, token, login, signup, logout, refresh],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
