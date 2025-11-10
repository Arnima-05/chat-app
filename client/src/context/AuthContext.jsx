import { createContext, useContext, useEffect, useState } from 'react'
import { api } from '../services/api'

const AuthCtx = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const raw = localStorage.getItem('chat_user')
    return raw ? JSON.parse(raw) : null
  })
  const [token, setToken] = useState(() => localStorage.getItem('chat_token'))

  useEffect(() => {
    if (token) localStorage.setItem('chat_token', token)
    else localStorage.removeItem('chat_token')
  }, [token])

  useEffect(() => {
    if (user) localStorage.setItem('chat_user', JSON.stringify(user))
    else localStorage.removeItem('chat_user')
  }, [user])

  const login = async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password })
    setUser(data.user)
    setToken(data.token)
    return data
  }

  const register = async (name, email, password) => {
    const { data } = await api.post('/auth/register', { name, email, password })
    setUser(data.user)
    setToken(data.token)
    return data
  }

  const logout = () => {
    setUser(null)
    setToken(null)
  }

  return (
    <AuthCtx.Provider value={{ user, token, login, register, logout }}>
      {children}
    </AuthCtx.Provider>
  )
}

export function useAuth() {
  return useContext(AuthCtx)
}