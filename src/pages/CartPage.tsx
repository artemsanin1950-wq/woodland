import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import type { CartItem as CartItemModel, DietPlan, Profile } from '../lib/models'
import { generateDietPlan } from '../lib/diet'
import { generateCartFromPlan } from '../lib/catalog'
import { getCart, getDietRules, getGeneratedDiet, setCart, setGeneratedDiet } from '../lib/storage'
import { useAuth } from '../context/AuthContext'
import CartItem from '../components/CartItem'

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

function totalPrice(items: CartItemModel[]) {
  return Math.round(items.reduce((s, i) => s + i.totalPrice, 0) * 100) / 100
}

export default function CartPage() {
  const { user } = useAuth()
  const [plan, setPlan] = useState<DietPlan | null>(null)
  const [items, setItems] = useState<CartItemModel[]>([])
  const [exportOpen, setExportOpen] = useState(false)

  useEffect(() => {
    if (!user) return

    const existingPlan = getGeneratedDiet()
    const needPlan = !existingPlan || existingPlan.dateISO !== todayISO()

    if (needPlan) {
      const rules = getDietRules()
      const profile = completeProfile(user.profile as Profile | undefined)
      const nextPlan = generateDietPlan(profile, rules)
      setGeneratedDiet(nextPlan)
      setPlan(nextPlan)
    } else {
      setPlan(existingPlan)
    }
  }, [user])

  useEffect(() => {
    if (!user || !plan) return

    const existing = getCart()
    if (existing.length > 0) {
      setItems(existing)
      return
    }

    const profile = completeProfile(user.profile as Profile | undefined)
    const nextItems = generateCartFromPlan(profile, plan)
    setCart(nextItems)
    setItems(nextItems)
  }, [user, plan])

  const total = useMemo(() => totalPrice(items), [items])

  if (!user) return null

  const onChangeItem = (index: number, next: CartItemModel) => {
    const updated = items.map((it, i) => (i === index ? next : it))
    setItems(updated)
    setCart(updated)
  }

  const onRegenerate = () => {
    if (!plan) return
    const profile = completeProfile(user.profile as Profile | undefined)
    const nextItems = generateCartFromPlan(profile, plan)
    setCart(nextItems)
    setItems(nextItems)
  }

  return (
    <>
      <div className="d-flex align-items-center justify-content-between gap-3 mb-3">
        <div>
          <h2 className="mb-1">Корзина</h2>
          <div className="small text-white-50">список покупок по твоему рациону</div>
        </div>
        <div className="d-flex gap-2 flex-wrap justify-content-end">
          <Link className="btn btn-outline-light" to="/profile">
            Изменить анкету
          </Link>
          <button className="btn btnAccent" onClick={onRegenerate} disabled={!plan}>
            Пересчитать
          </button>
        </div>
      </div>

      {items.length === 0 ? (
        <div className="cardGlass p-4">
          <div className="fw-bold mb-2">Корзина пока пустая</div>
          <div className="text-white-50">вернитесь на главную и заполните профиль.</div>
        </div>
      ) : (
        <>
          {items.map((it, idx) => (
            <CartItem key={`${it.productId}_${idx}`} item={it} onChange={(next) => onChangeItem(idx, next)} />
          ))}

          <div className="cardGlass p-3 mt-1">
            <div className="d-flex align-items-center justify-content-between gap-3">
              <div>
                <div className="text-white-50 small">Итого</div>
                <div className="fs-4 fw-bold">{total.toFixed(2)} ₽</div>
              </div>
              <div className="text-end">
                <button className="btn btn-outline-light" onClick={() => setExportOpen(true)}>
                  Экспорт в доставку (Scooter)
                </button>
              </div>
            </div>
          </div>
        </>
      )}

      {exportOpen ? (
        <div className="modalOverlay" role="dialog" aria-modal="true">
          <div className="modalOverlay__card modalOverlay__card--wide">
            <div className="d-flex align-items-start justify-content-between gap-3">
              <div>
                <div className="text-white-50 small">Экспорт</div>
                <div className="fw-bold fs-5">Заказ сформирован для сервиса ScooterDelivery</div>
              </div>
              <button className="btn btn-close btn-close-white" onClick={() => setExportOpen(false)} aria-label="Закрыть" />
            </div>

            <div className="mt-3">
              <div className="small text-white-50 mb-2">Что будет отправлено (демо):</div>
              <pre
                style={{
                  background: 'rgba(255,255,255,0.08)',
                  border: '1px solid rgba(255,255,255,0.10)',
                  borderRadius: 14,
                  padding: 12,
                  color: 'rgba(255,255,255,0.92)',
                  maxHeight: 320,
                  overflow: 'auto',
                }}
              >
                {JSON.stringify(
                  {
                    user: { email: user.email },
                    date: plan?.dateISO ?? todayISO(),
                    items: items.map((i) => ({
                      productId: i.productId,
                      grams: i.grams,
                      totalPrice: i.totalPrice,
                    })),
                    total: items.reduce((s, i) => s + i.totalPrice, 0),
                  },
                  null,
                  2,
                )}
              </pre>
            </div>

            <div className="d-flex gap-2 flex-wrap mt-3">
              <button
                className="btn btnAccent"
                onClick={() => {
                  setExportOpen(false)
                }}
              >
                Сформировать заказ (демо)
              </button>
              <button className="btn btn-outline-light" onClick={() => setExportOpen(false)}>
                Закрыть
              </button>
            </div>
          </div>
          <div className="modalOverlay__backdrop" onClick={() => setExportOpen(false)} />
        </div>
      ) : null}
    </>
  )
}

