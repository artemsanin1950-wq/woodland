import type { CatalogProduct, CartItem, DietPlan, Profile } from './models'
import { similarity } from './fuzzy'

export const catalogProducts: CatalogProduct[] = [
  { id: 'oats', name: 'Овсяные хлопья', unitPrice: 3.5, defaultGrams: 100, tags: ['oats', 'овсянк', 'завтрак', 'крупа'] },
  { id: 'rice', name: 'Рис басмати', unitPrice: 5.9, defaultGrams: 100, tags: ['рис', 'крупа', 'carb', 'гарнир'] },
  { id: 'quinoa', name: 'Киноа', unitPrice: 12.0, defaultGrams: 100, tags: ['киноа', 'крупа', 'protein', 'carb'] },
  { id: 'lentils', name: 'Чечевица', unitPrice: 6.2, defaultGrams: 100, tags: ['чечев', 'lentil', 'protein', 'bop'] },
  { id: 'chicken', name: 'Куриная грудка', unitPrice: 12.5, defaultGrams: 100, tags: ['куриц', 'chicken', 'индейк', 'птиц', 'protein'] },
  { id: 'tofu', name: 'Тофу', unitPrice: 9.4, defaultGrams: 100, tags: ['тофу', 'tofu', 'вегет', 'vegetarian', 'protein'] },
  { id: 'fish', name: 'Лосось', unitPrice: 24.0, defaultGrams: 100, tags: ['рыб', 'сёмг', 'fish', 'omega', 'protein'] },
  { id: 'yogurt', name: 'Греческий йогурт', unitPrice: 8.6, defaultGrams: 120, tags: ['йогурт', 'молок', 'yogurt', 'завтрак', 'protein'] },
  { id: 'eggs', name: 'Яйца', unitPrice: 9.2, defaultGrams: 100, tags: ['яйц', 'eggs', 'protein', 'завтрак'] },
  { id: 'vegMix', name: 'Овощная смесь', unitPrice: 6.8, defaultGrams: 250, tags: ['овощ', 'salad', 'veg', 'витамины'] },
  { id: 'avocado', name: 'Авокадо', unitPrice: 16.5, defaultGrams: 100, tags: ['авокад', 'fat', 'жир', 'здоровые'] },
  { id: 'oliveOil', name: 'Оливковое масло', unitPrice: 18.0, defaultGrams: 100, tags: ['масло', 'olive', 'жир', 'fat'] },
]

export function getProductById(id: string) {
  return catalogProducts.find((p) => p.id === id) ?? null
}

export function bestAnalog(query: string, currentProductId: string) {
  const current = getProductById(currentProductId)
  const q = query.trim()
  if (!q) return current

  let best: CatalogProduct | null = null
  let bestScore = -Infinity
  for (const p of catalogProducts) {
    const score = Math.max(similarity(q, p.name), ...p.tags.map((t) => similarity(q, t)))
    if (score > bestScore) {
      bestScore = score
      best = p
    }
  }

  if (best && bestScore >= 0.25) return best
  return current
}

function isVegetarian(profile: Profile) {
  const p = profile.preferences.join(' ').toLowerCase()
  return p.includes('вегет') || p.includes('veget')
}

function hasAllergy(profile: Profile, keyword: string) {
  const a = profile.allergies.join(' ').toLowerCase()
  return a.includes(keyword.toLowerCase())
}

export function generateCartFromPlan(profile: Profile, plan: DietPlan): CartItem[] {
  const vegetarian = isVegetarian(profile)
  const avoidMilk = hasAllergy(profile, 'молок') || hasAllergy(profile, 'лакт')

  const proteinMain = vegetarian ? 'tofu' : 'chicken'
  const proteinAlt = avoidMilk ? 'tofu' : 'yogurt'

  const templates: Array<{ productId: string; grams: number }> = [
    { productId: 'oats', grams: 90 },
    { productId: proteinMain, grams: 200 },
    { productId: avoidMilk ? 'lentils' : 'rice', grams: 180 },
    { productId: proteinAlt, grams: avoidMilk ? 160 : 120 },
    { productId: 'vegMix', grams: 250 },
    { productId: 'avocado', grams: 80 },
    { productId: 'oliveOil', grams: 30 },
  ]

  const scale = plan.dailyTargets.calories ? plan.dailyTargets.calories / 2000 : 1

  return templates.map((t) => {
    const p = getProductById(t.productId)
    if (!p) throw new Error(`Unknown productId: ${t.productId}`)

    const grams = Math.round(p.defaultGrams ? t.grams * scale : t.grams)
    const ratio = grams / p.defaultGrams
    const totalPrice = p.unitPrice * ratio
    return {
      productId: p.id,
      name: p.name,
      grams,
      unitPrice: p.unitPrice,
      totalPrice: Math.round(totalPrice * 100) / 100,
    }
  })
}

