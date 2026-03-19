import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { sha256Hex } from '../lib/sha256'
import { getCurrentUserId, getUsers, setCurrentUserId, setUsers } from '../lib/storage'
import type { Profile, User } from '../lib/models'

type AuthContextValue = {
  user: User | null
  ready: boolean
  login: (email: string, password: string) => Promise<{ ok: true } | { ok: false; error: string }>
  register: (args: {
    email: string
    password: string
    profile?: Partial<Profile>
  }) => Promise<{ ok: true } | { ok: false; error: string }>
  logout: () => void
  setUserProfile: (profile: Partial<Profile>) => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

function createId() {
  const c = globalThis.crypto
  if (typeof c.randomUUID === 'function') return c.randomUUID()
  return `u_${Math.random().toString(16).slice(2)}_${Date.now()}`
}

async function ensureSeedAdminIfNeeded() {
  const users = getUsers()
  if (users.length > 0) return

  const email = 'admin@scooter.local'
  const password = 'admin123'
  const passwordHash = await sha256Hex(password)

  const admin: User = {
    id: createId(),
    email,
    passwordHash,
    role: 'admin',
    profile: {},
  }

  setUsers([admin])
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    let mounted = true

    async function init() {
      await ensureSeedAdminIfNeeded()
      const users = getUsers()
      const currentUserId = getCurrentUserId()
      const currentUser = currentUserId ? users.find((u) => u.id === currentUserId) ?? null : null
      if (mounted) setUser(currentUser)
      if (mounted) setReady(true)
    }

    init()
    return () => {
      mounted = false
    }
  }, [])

  const api = useMemo<AuthContextValue>(
    () => ({
      user,
      ready,
      login: async (email, password) => {
        const users = getUsers()
        const target = users.find((u) => u.email.toLowerCase() === email.toLowerCase())
        if (!target) return { ok: false, error: 'Пользователь не найден' }

        const passwordHash = await sha256Hex(password)
        if (passwordHash !== target.passwordHash) {
          return { ok: false, error: 'Неверный пароль' }
        }

        setCurrentUserId(target.id)
        setUser(target)
        return { ok: true }
      },
      register: async ({ email, password, profile }) => {
        const users = getUsers()
        const exists = users.some((u) => u.email.toLowerCase() === email.toLowerCase())
        if (exists) return { ok: false, error: 'Этот email уже зарегистрирован' }
        if (password.length < 6) return { ok: false, error: 'Пароль должен быть минимум 6 символов' }

        const passwordHash = await sha256Hex(password)
        const newUser: User = {
          id: createId(),
          email,
          passwordHash,
          role: 'user',
          profile: profile ?? {},
        }

        const updated = [...users, newUser]
        setUsers(updated)
        setCurrentUserId(newUser.id)
        setUser(newUser)
        return { ok: true }
      },
      logout: () => {
        setCurrentUserId(null)
        setUser(null)
      },
      setUserProfile: (profile) => {
        if (!user) return
        const users = getUsers()
        const updated = users.map((u) => {
          if (u.id !== user.id) return u
          return { ...u, profile: { ...(u.profile ?? {}), ...profile } }
        })
        setUsers(updated)
        const nextUser = updated.find((u) => u.id === user.id) ?? null
        setUser(nextUser)
      },
    }),
    [ready, user],
  )

  return <AuthContext.Provider value={api}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}

