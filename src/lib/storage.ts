import type { CartItem, DietPlan, DietRules, User } from './models'

const KEYS = {
  users: 'users',
  currentUserId: 'currentUser',
  generatedDiet: 'generatedDiet',
  cart: 'cart',
  dietRules: 'dietRules',
  parserStatus: 'parserStatus',
} as const

function safeParseJson<T>(value: string | null): T | null {
  if (!value) return null
  try {
    return JSON.parse(value) as T
  } catch {
    return null
  }
}

export function getUsers(): User[] {
  return safeParseJson<User[]>(localStorage.getItem(KEYS.users)) ?? []
}

export function setUsers(users: User[]) {
  localStorage.setItem(KEYS.users, JSON.stringify(users))
}

export function getCurrentUserId(): string | null {
  const v = safeParseJson<string>(localStorage.getItem(KEYS.currentUserId))
  if (typeof v === 'string') return v
  const raw = localStorage.getItem(KEYS.currentUserId)
  return raw && raw !== 'null' ? raw : null
}

export function setCurrentUserId(userId: string | null) {
  if (!userId) localStorage.removeItem(KEYS.currentUserId)
  else localStorage.setItem(KEYS.currentUserId, JSON.stringify(userId))
}

export function getGeneratedDiet(): DietPlan | null {
  return safeParseJson<DietPlan>(localStorage.getItem(KEYS.generatedDiet))
}

export function setGeneratedDiet(plan: DietPlan) {
  localStorage.setItem(KEYS.generatedDiet, JSON.stringify(plan))
}

export function getCart(): CartItem[] {
  return safeParseJson<CartItem[]>(localStorage.getItem(KEYS.cart)) ?? []
}

export function setCart(items: CartItem[]) {
  localStorage.setItem(KEYS.cart, JSON.stringify(items))
}

export function getDietRules(): DietRules {
  const fallback: DietRules = {
    proteinGPerKg: 1.8,
    fatGPerKg: 0.9,
    mealSplit: {
      breakfast: 0.3,
      lunch: 0.4,
      dinner: 0.3,
    },
  }

  const parsed = safeParseJson<DietRules>(localStorage.getItem(KEYS.dietRules))
  if (!parsed) return fallback
  return {
    ...fallback,
    ...parsed,
    mealSplit: { ...fallback.mealSplit, ...(parsed.mealSplit ?? {}) },
  }
}

export function setDietRules(rules: DietRules) {
  localStorage.setItem(KEYS.dietRules, JSON.stringify(rules))
}

export type ParserStatus = {
  lastRunAt: number | null
  ok: boolean
  log: string[]
}

export function getParserStatus(): ParserStatus {
  const fallback: ParserStatus = { lastRunAt: null, ok: true, log: [] }
  return safeParseJson<ParserStatus>(localStorage.getItem(KEYS.parserStatus)) ?? fallback
}

export function setParserStatus(status: ParserStatus) {
  localStorage.setItem(KEYS.parserStatus, JSON.stringify(status))
}

