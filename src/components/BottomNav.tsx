import { NavLink } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function BottomNav() {
  const { user } = useAuth()
  const isAdmin = user?.role === 'admin'

  return (
    <nav className="bottomNav" aria-label="Нижняя навигация">
      <NavLink to="/" className={({ isActive }) => `bottomNav__link ${isActive ? 'is-active' : ''}`}>
        <i className="bi bi-house-fill bottomNav__icon" aria-hidden="true" />
        <span className="bottomNav__label">Питание</span>
      </NavLink>

      <NavLink
        to="/profile"
        className={({ isActive }) => `bottomNav__link ${isActive ? 'is-active' : ''}`}
      >
        <i className="bi bi-person-fill bottomNav__icon" aria-hidden="true" />
        <span className="bottomNav__label">Анкета</span>
      </NavLink>

      <NavLink to="/cart" className={({ isActive }) => `bottomNav__link ${isActive ? 'is-active' : ''}`}>
        <i className="bi bi-basket-fill bottomNav__icon" aria-hidden="true" />
        <span className="bottomNav__label">Корзина</span>
      </NavLink>

      {isAdmin ? (
        <NavLink
          to="/admin"
          className={({ isActive }) => `bottomNav__link ${isActive ? 'is-active' : ''}`}
        >
          <i className="bi bi-shield-lock-fill bottomNav__icon" aria-hidden="true" />
          <span className="bottomNav__label">Админ</span>
        </NavLink>
      ) : null}
    </nav>
  )
}

