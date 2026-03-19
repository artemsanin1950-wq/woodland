import type { Activity, DietPlan, DietRules, Goal, Meal, MealType, Macros, Profile } from './models'

function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n))
}

export function calculateBMI(heightCm: number, weightKg: number): number {
  const hM = heightCm / 100
  return weightKg / (hM * hM)
}

function bmiCategory(bmi: number) {
  if (bmi < 16.0) return 'Дефицит массы тела (выраженный)'
  if (bmi < 18.5) return 'Недостаточная масса тела'
  if (bmi < 24.9) return 'Нормальная масса тела'
  if (bmi < 29.9) return 'Избыточная масса тела'
  if (bmi < 34.9) return 'Ожирение 1 степени'
  if (bmi < 39.9) return 'Ожирение 2 степени'
  return 'Ожирение 3 степени'
}

function bmiTableRows() {
  return [
    { from: -Infinity, to: 16.0, label: 'менее 16,0', note: 'выраженный дефицит массы тела' },
    { from: 16.0, to: 18.5, label: '16,1 - 18,5', note: 'недостаточная масса тела' },
    { from: 18.5, to: 24.9, label: '18,6 - 24,9', note: 'нормальная масса тела' },
    { from: 24.9, to: 29.9, label: '25,1 - 29,9', note: 'избыточная масса тела (предожирение)' },
    { from: 29.9, to: 34.9, label: '30,0 - 34,9', note: 'ожирение 1 степени' },
    { from: 34.9, to: 39.9, label: '35,0 - 39,9', note: 'ожирение 2 степени' },
    { from: 39.9, to: Infinity, label: '40,0 и более', note: 'ожирение 3 степени' },
  ]
}

function activityFactor(activity: Activity) {
  switch (activity) {
    case 'low':
      return 1.2
    case 'high':
      return 1.55
    case 'medium':
    default:
      return 1.375
  }
}

function goalFactor(goal: Goal) {
  switch (goal) {
    case 'cut':
      return 0.9
    case 'bulk':
      return 1.1
    case 'maintain':
    default:
      return 1.0
  }
}

function calcBmr(profile: Profile) {
  const { weightKg, heightCm, age, gender } = profile
  const s = gender === 'male' ? 5 : -161
  return 10 * weightKg + 6.25 * heightCm - 5 * age + s
}

function toInt(n: number) {
  return Math.round(n)
}

function pickDishes(mealType: MealType, profile: Profile): { dishes: string[]; title: string; recipe: Meal['recipe'] } {
  const prefs = profile.preferences.map((p) => p.toLowerCase())
  const allergies = profile.allergies.map((a) => a.toLowerCase())
  const text = prefs.join(' ')

  const isVegetarian = text.includes('вегет') || text.includes('veget')
  const avoidMilk = allergies.some((a) => a.includes('молок') || a.includes('лакт'))
  const highProtein = text.includes('спорт') || text.includes('трен') || text.includes('protein')

  const genericIngredients = [
    'овощи по сезону',
    'зелень',
    'оливковое масло',
    'лимонный сок',
    avoidMilk ? 'безмолочная замена' : 'нежирный молочный продукт (по желанию)',
  ]

  const baseRecipes = {
    ingredients: genericIngredients,
    steps: [
      'Подготовьте продукты и нарежьте ингредиенты.',
      'Смешайте/обжарьте основу и добавьте специи.',
      'Готовьте до готовности и подавайте порционно.',
    ],
  }

  const presets = {
    breakfast: [
      isVegetarian ? 'Овсяная каша с ягодами' : 'Овсянка с бананом и орехами',
      highProtein ? 'Творожный (или йогурт без лактозы) тост с семенами' : 'Греческий йогурт с фруктами',
      avoidMilk ? 'Чиа-пудинг на растительном молоке' : 'Сырники без сахара (запечённые)',
    ],
    lunch: [
      isVegetarian ? 'Чечевичный суп с овощами' : 'Куриный суп с овощами',
      'Салат с зеленью и авокадо',
      highProtein ? 'Киноа с курицей/тофу' : 'Рис с овощами',
    ],
    dinner: [
      isVegetarian ? 'Тёплый салат с тофу и овощами' : 'Запечённая рыба с овощами',
      highProtein ? 'Гречка с индейкой/тофу' : 'Паста из цельнозерновой муки с соусом',
      'Овощи на гриле + легкая заправка',
    ],
  } satisfies Record<MealType, string[]>

  const title = mealType === 'breakfast' ? 'Завтрак' : mealType === 'lunch' ? 'Обед' : 'Ужин'
  const dishes = presets[mealType]

  return {
    title,
    dishes,
    recipe: baseRecipes,
  }
}

function scaleMacros(daily: Macros, share: number): Macros {
  const calories = daily.calories * share
  const protein = daily.protein * share
  const fat = daily.fat * share
  const carbs = daily.carbs * share
  return {
    calories: toInt(calories),
    protein: toInt(protein),
    fat: toInt(fat),
    carbs: toInt(carbs),
  }
}

export function generateDietPlan(profile: Profile, rules: DietRules): DietPlan {
  const bmr = calcBmr(profile)
  const tdee = bmr * activityFactor(profile.activity)
  const targetCalories = toInt(tdee * goalFactor(profile.goal))

  const proteinG = profile.weightKg * rules.proteinGPerKg
  const fatG = profile.weightKg * rules.fatGPerKg
  const fatCalories = fatG * 9
  const proteinCalories = proteinG * 4
  const remaining = targetCalories - proteinCalories - fatCalories
  const carbsG = remaining > 0 ? remaining / 4 : 0

  const dailyTargets: Macros = {
    calories: targetCalories,
    protein: toInt(proteinG),
    fat: toInt(fatG),
    carbs: toInt(carbsG),
  }

  const meals: Meal[] = (['breakfast', 'lunch', 'dinner'] as MealType[]).map((type) => {
    const share = clamp(rules.mealSplit[type], 0.05, 0.9)
    const macros = scaleMacros(dailyTargets, share)
    const picked = pickDishes(type, profile)
    return {
      type,
      title: picked.title,
      dishes: picked.dishes,
      recipe: picked.recipe,
      macros,
    }
  })

  return {
    dateISO: new Date().toISOString().slice(0, 10),
    dailyTargets,
    meals,
    consumed: {
      breakfast: false,
      lunch: false,
      dinner: false,
    },
  }
}

export { bmiCategory, bmiTableRows }

