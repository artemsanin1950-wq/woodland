import { useState, type FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function LoginPage() {
  const { login } = useAuth()
  const nav = useNavigate()
  const location = useLocation()

  const [email, setEmail] = useState('admin@scooter.local')
  const [password, setPassword] = useState('admin123')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const redirect = (() => {
    const sp = new URLSearchParams(location.search)
    return sp.get('redirect') || '/profile'
  })()

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)
    setLoading(true)

    const res = await login(email, password)
    setLoading(false)
    if (!res.ok) {
      setError(res.error)
      return
    }
    nav(redirect)
  }

  return (
    <div className="cardGlass p-3">
      <h2 className="mb-2">Вход</h2>
      <div className="small text-white-50 mb-3">
        demo-аккаунт: <span className="text-white">admin@scooter.local</span> / <span className="text-white">admin123</span>
      </div>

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
            autoComplete="current-password"
          />
        </div>

        {error ? <div className="alert alert-danger" role="alert">{error}</div> : null}

        <button className="btn btnAccent w-100" disabled={loading}>
          {loading ? 'Проверяем...' : 'Войти'}
        </button>

        <div className="mt-3 text-center small text-white-50">
          Нет аккаунта? <Link to="/register">Зарегистрироваться</Link>
        </div>
      </form>
    </div>
  )
}

