import { useEffect, useMemo, useState } from 'react'
import type { DietPlan, DietRules, Profile } from '../lib/models'
import { useAuth } from '../context/AuthContext'
import { generateDietPlan } from '../lib/diet'
import {
  getDietRules,
  getParserStatus,
  setDietRules,
  setGeneratedDiet,
  setParserStatus,
} from '../lib/storage'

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

export default function AdminPage() {
  const { user } = useAuth()

  const [parserBusy, setParserBusy] = useState(false)
  const [parserStatus, setLocalParserStatus] = useState(() => getParserStatus())

  const rules = useMemo(() => getDietRules(), [])
  const [proteinGPerKg, setProteinGPerKg] = useState<number>(rules.proteinGPerKg)
  const [fatGPerKg, setFatGPerKg] = useState<number>(rules.fatGPerKg)
  const [breakfastShare, setBreakfastShare] = useState<number>(rules.mealSplit.breakfast)
  const [lunchShare, setLunchShare] = useState<number>(rules.mealSplit.lunch)

  useEffect(() => {
    setLocalParserStatus(getParserStatus())
  }, [])

  const dinnerShare = Math.max(0.05, 1 - breakfastShare - lunchShare)

  const applyRules = () => {
    const nextRules: DietRules = {
      proteinGPerKg,
      fatGPerKg,
      mealSplit: {
        breakfast: breakfastShare,
        lunch: lunchShare,
        dinner: dinnerShare,
      },
    }
    setDietRules(nextRules)
    alert('Правила сохранены!')
  }

  const runParser = async () => {
    if (parserBusy) return
    setParserBusy(true)
    const start = Date.now()
    setParserStatus({ lastRunAt: start, ok: false, log: ['Запуск парсера каталога (демо)...'] })
    setLocalParserStatus(getParserStatus())

    await new Promise((r) => setTimeout(r, 900))
    const ok = true
    const next = {
      lastRunAt: Date.now(),
      ok,
      log: [
        'Запросы к каталогу отправлены',
        `Получено позиций: ${120 + Math.round(Math.random() * 60)}`,
        'Нормализация названий выполнена',
        'Обновление бизнес-правил не требуется',
        'Парсер завершил работу',
      ],
    }
    setParserStatus(next)
    setLocalParserStatus(next)
    setParserBusy(false)
  }

  const regeneratePlan = () => {
    if (!user) return
    const nextRules: DietRules = {
      proteinGPerKg,
      fatGPerKg,
      mealSplit: { breakfast: breakfastShare, lunch: lunchShare, dinner: dinnerShare },
    }
    const profile = completeProfile(user.profile as Profile | undefined)
    const next: DietPlan = generateDietPlan(profile, nextRules)
    setGeneratedDiet(next)
    alert(`Рацион на ${next.dateISO} перегенерирован.`)
  }

  if (!user) return null

  return (
    <>
      <div className="d-flex align-items-start justify-content-between gap-3 mb-3">
        <div>
          <h2 className="mb-1">Админ-раздел</h2>
          <div className="small text-white-50">мониторинг парсера и бизнес-правила приложения</div>
        </div>
        <div className="text-end small text-white-50">роль: администратор</div>
      </div>

      <div className="cardGlass p-3 mb-3">
        <div className="d-flex align-items-center justify-content-between gap-3">
          <div>
            <div className="fw-bold">Парсер каталога (демо)</div>
            <div className="small text-white-50">имитируем загрузку данных из сервиса доставки “Scooter”</div>
          </div>
          <button className="btn btnAccent" onClick={runParser} disabled={parserBusy}>
            {parserBusy ? 'Запуск...' : 'Запустить парсер'}
          </button>
        </div>

        <div className="row g-3 mt-2">
          <div className="col-12 col-md-4">
            <div className="small text-white-50">Последний запуск</div>
            <div className="fw-semibold">{parserStatus.lastRunAt ? new Date(parserStatus.lastRunAt).toLocaleString() : '—'}</div>
          </div>
          <div className="col-12 col-md-4">
            <div className="small text-white-50">Статус</div>
            <div className="fw-semibold">{parserStatus.ok ? 'ОК' : 'ошибка/в процессе'}</div>
          </div>
          <div className="col-12 col-md-4">
            <div className="small text-white-50">Лог</div>
            <div className="fw-semibold">{parserStatus.log.length} строк</div>
          </div>
        </div>

        {parserStatus.log.length > 0 ? (
          <div className="mt-3">
            <div className="small text-white-50 mb-2">Логи</div>
            <ul className="mb-0 text-white-50">
              {parserStatus.log.map((l) => (
                <li key={l}>{l}</li>
              ))}
            </ul>
          </div>
        ) : null}
      </div>

      <div className="cardGlass p-3 mb-3">
        <div className="d-flex align-items-center justify-content-between gap-3">
          <div>
            <div className="fw-bold">Бизнес-правила диетологии</div>
            <div className="small text-white-50">изменяют расчёт КБЖУ и распределение по приёмам пищи</div>
          </div>
          <button className="btn btn-outline-light" onClick={regeneratePlan}>
            Перегенерировать план ({todayISO()})
          </button>
        </div>

        <div className="row g-3 mt-2">
          <div className="col-12 col-md-6">
            <label className="form-label text-white-50">Белки, г/кг</label>
            <input
              type="range"
              className="form-range"
              min={1.2}
              max={2.5}
              step={0.05}
              value={proteinGPerKg}
              onChange={(e) => setProteinGPerKg(Number(e.target.value))}
            />
            <div className="small text-white-50">текущее: {proteinGPerKg.toFixed(2)} г/кг</div>
          </div>
          <div className="col-12 col-md-6">
            <label className="form-label text-white-50">Жиры, г/кг</label>
            <input
              type="range"
              className="form-range"
              min={0.4}
              max={1.5}
              step={0.05}
              value={fatGPerKg}
              onChange={(e) => setFatGPerKg(Number(e.target.value))}
            />
            <div className="small text-white-50">текущее: {fatGPerKg.toFixed(2)} г/кг</div>
          </div>

          <div className="col-12 col-md-6">
            <label className="form-label text-white-50">Доля калорий: завтрак</label>
            <input
              type="range"
              className="form-range"
              min={0.2}
              max={0.5}
              step={0.01}
              value={breakfastShare}
              onChange={(e) => setBreakfastShare(Number(e.target.value))}
            />
            <div className="small text-white-50">завтрак: {(breakfastShare * 100).toFixed(0)}%</div>
          </div>
          <div className="col-12 col-md-6">
            <label className="form-label text-white-50">Доля калорий: обед</label>
            <input
              type="range"
              className="form-range"
              min={0.2}
              max={0.6}
              step={0.01}
              value={lunchShare}
              onChange={(e) => setLunchShare(Number(e.target.value))}
            />
            <div className="small text-white-50">обед: {(lunchShare * 100).toFixed(0)}%</div>
          </div>

          <div className="col-12">
            <div className="small text-white-50 mb-2">Доля калорий: ужин (авто)</div>
            <div className="fw-semibold">
              ужин: {(dinnerShare * 100).toFixed(0)}% • сумма:{' '}
              {(breakfastShare + lunchShare + dinnerShare).toFixed(2)}
            </div>
          </div>
        </div>

        <div className="d-flex gap-2 flex-wrap mt-3">
          <button className="btn btnAccent" onClick={applyRules}>
            Сохранить правила
          </button>
          <button
            className="btn btn-outline-light"
            onClick={() => {
              const r = getDietRules()
              setProteinGPerKg(r.proteinGPerKg)
              setFatGPerKg(r.fatGPerKg)
              setBreakfastShare(r.mealSplit.breakfast)
              setLunchShare(r.mealSplit.lunch)
            }}
          >
            Сбросить к текущим
          </button>
        </div>
      </div>
    </>
  )
}

