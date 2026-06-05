import { createContext, useContext, useState, useCallback, useMemo } from 'react'
import { login as loginRequest } from '../api/auth'
import { TOKEN_KEY, REFRESH_KEY } from '../api/client'

const AuthContext = createContext(null)

// Best-effort decode of a JWT payload (no verification — display only).
function decodeToken(token) {
  try {
    const payload = token.split('.')[1]
    const json = atob(payload.replace(/-/g, '+').replace(/_/g, '/'))
    return JSON.parse(json)
  } catch {
    return null
  }
}

function readUser() {
  const token = localStorage.getItem(TOKEN_KEY)
  if (!token) return null
  const claims = decodeToken(token)
  if (!claims) return null
  return {
    username: claims.username || 'User',
    roles: claims.roles || [],
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(readUser)

  const login = useCallback(async (credentials) => {
    const data = await loginRequest(credentials)
    localStorage.setItem(TOKEN_KEY, data.access_token)
    if (data.refresh_token) {
      localStorage.setItem(REFRESH_KEY, data.refresh_token)
    }
    setUser(readUser())
    return data
  }, [])

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(REFRESH_KEY)
    setUser(null)
  }, [])

  const value = useMemo(
    () => ({ user, isAuthenticated: !!user, login, logout }),
    [user, login, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider')
  return ctx
}
