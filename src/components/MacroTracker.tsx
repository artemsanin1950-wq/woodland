import type { Macros } from '../lib/models'

const label: Record<keyof Macros, string> = {
  calories: 'Калории',
  protein: 'Белки',
  fat: 'Жиры',
  carbs: 'Углеводы',
}

const color: Record<keyof Macros, string> = {
  calories: '#7c3aed',
  protein: '#22c55e',
  fat: '#f59e0b',
  carbs: '#60a5fa',
}

function pct(consumed: number, target: number) {
  if (target <= 0) return 0
  return Math.max(0, Math.min(180, (consumed / target) * 100))
}

export default function MacroTracker({
  dailyTargets,
  consumed,
}: {
  dailyTargets: Macros
  consumed: Macros
}) {
  const keys = ['calories', 'protein', 'fat', 'carbs'] as const

  return (
    <div className="cardGlass p-3 mb-3">
      <div className="d-flex align-items-center justify-content-between">
        <div className="fw-bold">Трекер КБЖУ</div>
        <div className="small text-white-50">потреблено / норма</div>
      </div>

      <div className="mt-3">
        {keys.map((k) => {
          const p = pct(consumed[k], dailyTargets[k])
          const valueLabel =
            k === 'calories'
              ? `${Math.round(consumed[k])} / ${Math.round(dailyTargets[k])}`
              : `${Math.round(consumed[k])} / ${Math.round(dailyTargets[k])}`

          return (
            <div key={k} className="mb-3">
              <div className="d-flex align-items-center justify-content-between mb-1">
                <div className="small text-white-50">{label[k]}</div>
                <div className="small text-white-50">
                  {valueLabel}
                  {k === 'calories' ? ' ккал' : ' г'}
                </div>
              </div>

              <div className="progress" style={{ height: 12, background: 'rgba(255,255,255,0.10)' }}>
                <div
                  className="progress-bar"
                  role="progressbar"
                  style={{
                    width: `${p}%`,
                    background: color[k],
                    boxShadow: '0 10px 25px rgba(0,0,0,0.3)',
                  }}
                  aria-valuenow={p}
                  aria-valuemin={0}
                  aria-valuemax={100}
                />
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

