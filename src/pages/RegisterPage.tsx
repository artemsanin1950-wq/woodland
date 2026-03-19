import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import type { Activity, Gender, Goal, Profile } from '../lib/models'
import { useAuth } from '../context/AuthContext'

function parseList(text: string) {
  return text
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
}

export default function RegisterPage() {
  const { register } = useAuth()
  const nav = useNavigate()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  const [heightCm, setHeightCm] = useState(170)
  const [weightKg, setWeightKg] = useState(70)
  const [age, setAge] = useState(25)
  const [gender, setGender] = useState<Gender>('male')
  const [activity, setActivity] = useState<Activity>('medium')
  const [goal, setGoal] = useState<Goal>('maintain')

  const [allergiesText, setAllergiesText] = useState('')
  const [prefsText, setPrefsText] = useState('')

  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)
    setLoading(true)

    const res = await register({
      email,
      password,
      profile: {
        heightCm,
        weightKg,
        age,
        gender,
        activity,
        goal,
        allergies: parseList(allergiesText),
        preferences: parseList(prefsText),
      } satisfies Partial<Profile>,
    })

    setLoading(false)
    if (!res.ok) {
      setError(res.error)
      return
    }
    nav('/profile')
  }

  return (
    <div className="cardGlass p-3">
      <h2 className="mb-2">Регистрация</h2>
      <div className="small text-white-50 mb-3">аккаунт хранится в localStorage (демо-версия)</div>

      <form onSubmit={onSubmit}>
        <div className="mb-3">
          <label className="form-label text-white-50">Email</label>
          <input className="form-control" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
        </div>
        <div className="mb-3">
          <label className="form-label text-white-50">Пароль</label>
          <input
            type="password"
            className="form-control"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="new-password"
          />
        </div>

        <div className="row g-3 mb-1">
          <div className="col-6">
            <label className="form-label text-white-50">Рост (см)</label>
            <input type="number" className="form-control" value={heightCm} onChange={(e) => setHeightCm(Number(e.target.value))} />
          </div>
          <div className="col-6">
            <label className="form-label text-white-50">Вес (кг)</label>
            <input type="number" className="form-control" value={weightKg} onChange={(e) => setWeightKg(Number(e.target.value))} />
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
            <select className="form-select" value={activity} onChange={(e) => setActivity(e.target.value as Activity)}>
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
            <label className="form-label text-white-50">Аллергии</label>
            <input className="form-control" value={allergiesText} onChange={(e) => setAllergiesText(e.target.value)} placeholder="например: молоко, орехи" />
          </div>
          <div className="col-12">
            <label className="form-label text-white-50">Предпочтения</label>
            <input className="form-control" value={prefsText} onChange={(e) => setPrefsText(e.target.value)} placeholder="например: вегетарианство, спорт" />
          </div>
        </div>

        {error ? <div className="alert alert-danger mt-3">{error}</div> : null}

        <button className="btn btnAccent w-100 mt-3" disabled={loading}>
          {loading ? 'Создаём аккаунт...' : 'Зарегистрироваться'}
        </button>

        <div className="mt-3 text-center small text-white-50">
          Уже есть аккаунт? <Link to="/login">Войти</Link>
        </div>
      </form>
    </div>
  )
}

