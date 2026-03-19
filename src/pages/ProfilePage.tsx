import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import type { Activity, Gender, Goal, Profile } from '../lib/models'
import { bmiCategory, bmiTableRows, calculateBMI } from '../lib/diet'
import { useAuth } from '../context/AuthContext'

import bmiImgUrl from '../../../piktochart_60145784.png'

function parseList(text: string) {
  return text
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
}

export default function ProfilePage() {
  const { user, setUserProfile } = useAuth()
  const nav = useNavigate()

  const existing = (user?.profile ?? {}) as Partial<Profile>

  const [heightCm, setHeightCm] = useState<number>(existing.heightCm ?? 170)
  const [weightKg, setWeightKg] = useState<number>(existing.weightKg ?? 70)
  const [age, setAge] = useState<number>(existing.age ?? 25)
  const [gender, setGender] = useState<Gender>((existing.gender as Gender) ?? 'male')
  const [activity, setActivity] = useState<Activity>((existing.activity as Activity) ?? 'medium')
  const [goal, setGoal] = useState<Goal>((existing.goal as Goal) ?? 'maintain')

  const [allergiesText, setAllergiesText] = useState<string>((existing.allergies ?? []).join(', '))
  const [prefsText, setPrefsText] = useState<string>((existing.preferences ?? []).join(', '))

  const bmi = useMemo(() => calculateBMI(heightCm, weightKg), [heightCm, weightKg])
  const category = useMemo(() => bmiCategory(bmi), [bmi])

  const onSave = () => {
    if (!Number.isFinite(heightCm) || heightCm <= 0) return
    if (!Number.isFinite(weightKg) || weightKg <= 0) return
    if (!Number.isFinite(age) || age <= 0) return

    setUserProfile({
      heightCm,
      weightKg,
      age,
      gender,
      activity,
      goal,
      allergies: parseList(allergiesText),
      preferences: parseList(prefsText),
    })

    nav('/')
  }

  if (!user) return null

  return (
    <>
      <div className="cardGlass p-3 mb-3">
        <div className="d-flex align-items-center justify-content-between gap-3 mb-2">
          <div>
            <h2 className="mb-1">Анкета</h2>
            <div className="small text-white-50">ввод биометрии, норм и предпочтений</div>
          </div>
          <Link className="btn btn-outline-light" to="/cart">
            Далее: корзина <i className="bi bi-arrow-right" style={{ marginLeft: 8 }} />
          </Link>
        </div>

        <div className="row g-3">
          <div className="col-12 col-lg-5">
            <div className="p-2" style={{ border: '1px solid rgba(255,255,255,0.10)', borderRadius: 16 }}>
              <img src={bmiImgUrl} alt="Индекс массы тела" className="img-fluid rounded-3 mb-3" />
              <div className="d-flex align-items-end justify-content-between gap-2">
                <div>
                  <div className="text-white-50 small">Ваш ИМТ (BMI)</div>
                  <div className="display-6 fw-bold" style={{ lineHeight: 1.1 }}>
                    {bmi.toFixed(1)}
                  </div>
                </div>
                <div className="text-end">
                  <div className="text-white-50 small">Категория</div>
                  <div className="fw-semibold">{category}</div>
                </div>
              </div>
            </div>
          </div>

          <div className="col-12 col-lg-7">
            <div className="row g-3">
              <div className="col-6">
                <label className="form-label text-white-50">Рост (см)</label>
                <input
                  type="number"
                  className="form-control"
                  value={heightCm}
                  onChange={(e) => setHeightCm(Number(e.target.value))}
                />
              </div>
              <div className="col-6">
                <label className="form-label text-white-50">Вес (кг)</label>
                <input
                  type="number"
                  className="form-control"
                  value={weightKg}
                  onChange={(e) => setWeightKg(Number(e.target.value))}
                />
              </div>
              <div className="col-6">
                <label className="form-label text-white-50">Возраст</label>
                <input type="number" className="form-control" value={age} onChange={(e) => setAge(Number(e.target.value))} />
              </div>
              <div className="col-6">
                <label className="form-label text-white-50">Пол</label>
                <select className="form-select" value={gender} onChange={(e) => setGender(e.target.value as Gender)}>
                  <option value="male">Мужской</option>
                  <option value="female">Женский</option>
                </select>
              </div>

              <div className="col-6">
                <label className="form-label text-white-50">Активность</label>
                <select
                  className="form-select"
                  value={activity}
                  onChange={(e) => setActivity(e.target.value as Activity)}
                >
                  <option value="low">Низкая</option>
                  <option value="medium">Средняя</option>
                  <option value="high">Высокая</option>
                </select>
              </div>

              <div className="col-6">
                <label className="form-label text-white-50">Цель</label>
                <select className="form-select" value={goal} onChange={(e) => setGoal(e.target.value as Goal)}>
                  <option value="cut">Снижение</option>
                  <option value="maintain">Поддержание</option>
                  <option value="bulk">Набор</option>
                </select>
              </div>

              <div className="col-12">
                <label className="form-label text-white-50">Аллергии (через запятую)</label>
                <input
                  type="text"
                  className="form-control"
                  value={allergiesText}
                  onChange={(e) => setAllergiesText(e.target.value)}
                  placeholder="например: молоко, орехи"
                />
              </div>
              <div className="col-12">
                <label className="form-label text-white-50">Предпочтения (через запятую)</label>
                <input
                  type="text"
                  className="form-control"
                  value={prefsText}
                  onChange={(e) => setPrefsText(e.target.value)}
                  placeholder="например: вегетарианство, спорт"
                />
              </div>
            </div>

            <div className="d-flex gap-2 flex-wrap mt-3">
              <button className="btn btnAccent" onClick={onSave}>
                Сохранить и рассчитать рацион
              </button>
              <Link className="btn btn-outline-light" to="/">
                Назад к плану
              </Link>
            </div>
          </div>
        </div>
      </div>

      <div className="cardGlass p-3">
        <div className="fw-bold mb-2">Шкала ИМТ</div>
        <div className="table-responsive">
          <table className="table table-dark table-striped align-middle" style={{ marginBottom: 0 }}>
            <thead>
              <tr>
                <th>Показатель ИМТ</th>
                <th>Что показывает</th>
              </tr>
            </thead>
            <tbody>
              {bmiTableRows().map((r, idx) => (
                <tr key={idx}>
                  <td>{r.label}</td>
                  <td>{r.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  )
}

