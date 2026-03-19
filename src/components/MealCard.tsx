import { useMemo, useState } from 'react'
import type { Meal } from '../lib/models'

function typeLabel(type: Meal['type']) {
  switch (type) {
    case 'breakfast':
      return 'Завтрак'
    case 'lunch':
      return 'Обед'
    case 'dinner':
      return 'Ужин'
  }
}

export default function MealCard({
  meal,
  consumed,
  onToggleConsumed,
}: {
  meal: Meal
  consumed: boolean
  onToggleConsumed: () => void
}) {
  const [open, setOpen] = useState(false)
  const caloriesLabel = useMemo(() => `${meal.macros.calories} ккал`, [meal.macros.calories])

  return (
    <div className="cardGlass p-3 mb-3">
      <div className="d-flex align-items-start justify-content-between gap-2">
        <div>
          <div className="text-uppercase small text-white-50">{typeLabel(meal.type)}</div>
          <div className="fw-bold fs-5">{meal.title}</div>
        </div>
        <div className="text-end">
          <div className={`badge ${consumed ? 'text-bg-success' : 'text-bg-secondary'}`}>
            {consumed ? 'Съедено' : 'План'}
          </div>
          <div className="small text-white-50 mt-1">{caloriesLabel}</div>
        </div>
      </div>

      <div className="mt-3">
        <div className="d-flex flex-wrap gap-2">
          {meal.dishes.map((d) => (
            <span key={d} className="badge text-bg-light" style={{ background: 'rgba(255,255,255,0.10)' }}>
              {d}
            </span>
          ))}
        </div>
      </div>

      <div className="mt-3 d-flex gap-2">
        <button className="btn btn-outline-light flex-grow-1" onClick={() => setOpen(true)}>
          Посмотреть рецепт
        </button>
        <button className="btn btnAccent" onClick={onToggleConsumed}>
          {consumed ? 'Отменить' : 'Отметить как съедено'}
        </button>
      </div>

      {open ? (
        <div className="modalOverlay" role="dialog" aria-modal="true">
          <div className="modalOverlay__card">
            <div className="d-flex align-items-start justify-content-between gap-3">
              <div>
                <div className="text-uppercase small text-white-50">{typeLabel(meal.type)}</div>
                <div className="fw-bold fs-5">{meal.title}</div>
              </div>
              <button className="btn btn-close btn-close-white" onClick={() => setOpen(false)} aria-label="Закрыть" />
            </div>

            <div className="mt-3">
              <div className="fw-semibold mb-2">Ингредиенты</div>
              <ul className="mb-3">
                {meal.recipe.ingredients.map((i) => (
                  <li key={i}>{i}</li>
                ))}
              </ul>

              <div className="fw-semibold mb-2">Шаги</div>
              <ol className="mb-1">
                {meal.recipe.steps.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ol>
            </div>
          </div>
          <div className="modalOverlay__backdrop" onClick={() => setOpen(false)} />
        </div>
      ) : null}
    </div>
  )
}

