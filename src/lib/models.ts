export type Role = 'user' | 'admin'

export type Gender = 'male' | 'female'

export type Goal = 'cut' | 'maintain' | 'bulk'

export type Activity = 'low' | 'medium' | 'high'

export type MealType = 'breakfast' | 'lunch' | 'dinner'

export type MacroKey = 'calories' | 'protein' | 'fat' | 'carbs'

export type Macros = Record<MacroKey, number>

export interface Profile {
  heightCm: number
  weightKg: number
  age: number
  gender: Gender
  activity: Activity
  goal: Goal
  allergies: string[]
  preferences: string[]
}

export interface User {
  id: string
  email: string
  passwordHash: string
  role: Role
  profile?: Partial<Profile>
}

export interface DietRules {
  proteinGPerKg: number
  fatGPerKg: number
  mealSplit: Record<MealType, number> // доля от дневной калорийности (сумма = 1)
}

export interface Meal {
  type: MealType
  title: string
  dishes: string[]
  recipe: {
    ingredients: string[]
    steps: string[]
  }
  macros: Macros
}

export interface DietPlan {
  dateISO: string
  dailyTargets: Macros
  meals: Meal[]
  consumed: Record<MealType, boolean>
}

export interface CartItem {
  productId: string
  name: string
  grams: number
  unitPrice: number
  totalPrice: number
}

export interface CatalogProduct {
  id: string
  name: string
  unitPrice: number
  defaultGrams: number
  tags: string[]
}

