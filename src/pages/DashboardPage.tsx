import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import type { DietPlan, Macros, Profile } from '../lib/models'
import { getDietRules, getGeneratedDiet, setGeneratedDiet } from '../lib/storage'
import { generateDietPlan } from '../lib/diet'
import { useAuth } from '../context/AuthContext'
import MealCard from '../components/MealCard'
import MacroTracker from '../components/MacroTracker'

function completeProfile(partial: Profile | undefined): Profile {
  const p = partial ?? ({} as Profile)
  return {
    heightCm: p.heightCm ?? 170,
    weightKg: p.weightKg ?? 70,
    age: p.age ?? 25,
    gender: p.gender ?? 'male',
    activity: p.activity ?? 'medium',
    goal: p.goal ?? 'maintain',
    allergies: p.allergies ?? [],
    preferences: p.preferences ?? [],
  }
}

function todayISO() {
  return new Date().toISOString().slice(0, 10)
}

function sumConsumed(plan: DietPlan): Macros {
  const out: Macros = { calories: 0, protein: 0, fat: 0, carbs: 0 }
  for (const meal of plan.meals) {
    if (!plan.consumed[meal.type]) continue
    out.calories += meal.macros.calories
    out.protein += meal.macros.protein
    out.fat += meal.macros.fat
    out.carbs += meal.macros.carbs
  }
  return out
}

export default function DashboardPage() {
  const { user, ready } = useAuth()
  const [plan, setPlan] = useState<DietPlan | null>(null)

  useEffect(() => {
    if (!ready) return
    if (!user) {
      setPlan(null)
      return
    }

    const existing = getGeneratedDiet()
    const shouldRegenerate = !existing || existing.dateISO !== todayISO()

    if (!shouldRegenerate) {
      setPlan(existing!)
      return
    }

    const rules = getDietRules()
    const completedProfile = completeProfile(user.profile as Profile | undefined)
    const next = generateDietPlan(completedProfile, rules)
    setGeneratedDiet(next)
    setPlan(next)
  }, [ready, user])

  const consumed = useMemo(() => (plan ? sumConsumed(plan) : { calories: 0, protein: 0, fat: 0, carbs: 0 }), [plan])

  const canShowPlan = Boolean(user)

  return (
    <>
      {canShowPlan && plan ? (
        <>
          <div className="d-flex align-items-start justify-content-between gap-3 mb-3">
            <div>
              <h2 className="mb-1">План питания на сегодня</h2>
              <div className="small text-white-50">
                {plan.dateISO} • отмечай приёмы пищи как “съедено”, чтобы трекер обновлялся
              </div>
            </div>
            <Link className="btn btn-outline-light" to="/cart">
              В корзину <i className="bi bi-arrow-right" style={{ marginLeft: 8 }} />
            </Link>
          </div>

          <MacroTracker dailyTargets={plan.dailyTargets} consumed={consumed} />

          {plan.meals.map((meal) => (
            <MealCard
              key={meal.type}
              meal={meal}
              consumed={plan.consumed[meal.type]}
              onToggleConsumed={() => {
                const next: DietPlan = {
                  ...plan,
                  consumed: {
                    ...plan.consumed,
                    [meal.type]: !plan.consumed[meal.type],
                  },
                }
                setGeneratedDiet(next)
                setPlan(next)
              }}
            />
          ))}
        </>
      ) : (
        <div className="cardGlass p-4">
          <h2 className="mb-2">Умный рацион + “Scooter” покупки</h2>
          <p className="text-white-50">
            Сначала войди в аккаунт и заполни анкету — тогда приложение сможет рассчитать КБЖУ и сформировать список покупок.
          </p>
          <div className="d-flex gap-2 flex-wrap mt-3">
            <Link className="btn btnAccent" to="/login">
              Войти
            </Link>
            <Link className="btn btn-outline-light" to="/register">
              Регистрация
            </Link>
          </div>

          <div className="mt-4 small text-white-50">
            Для демо: создай пользователя или войди в админ-аккаунт: <span className="text-white">admin@scooter.local</span> /{' '}
            <span className="text-white">admin123</span>
          </div>
        </div>
      )}
    </>
  )
}

