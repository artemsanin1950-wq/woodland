import { useMemo, type ReactNode } from 'react'
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import BottomNav from './components/BottomNav'
import { AuthProvider, useAuth } from './context/AuthContext'
import CartPage from './pages/CartPage'
import DashboardPage from './pages/DashboardPage'
import AdminPage from './pages/AdminPage'
import LoginPage from './pages/LoginPage'
import ProfilePage from './pages/ProfilePage'
import RegisterPage from './pages/RegisterPage'

import './appShell.css'
import scooterLogoUrl from '../../qax7lm9ytltkwqtn2eiqjzc1rmtdu8rw.png'

function RequireAuth({ children, role }: { children: ReactNode; role?: 'admin' }) {
  const { user } = useAuth()
  const location = useLocation()

  const redirectPath = useMemo(() => {
    const currentPathWithSearch = location.pathname + location.search
    const params = new URLSearchParams({ redirect: currentPathWithSearch })
    return `/login?${params.toString()}`
  }, [location.pathname, location.search])

  if (!user) return <Navigate to={redirectPath} replace />
  if (role && user.role !== role) return <Navigate to="/" replace />
  return <>{children}</>
}

function Shell() {
  const location = useLocation()
  const { user } = useAuth()
  const showBottomNav = !['/login', '/register'].includes(location.pathname)

  return (
    <div className="appRoot">
      <header className="appHeader">
        <div className="appHeader__inner">
          <img className="appHeader__logo" src={scooterLogoUrl} alt="Scooter" />
          <div className="appHeader__title">
            <div className="appHeader__subtitle">Рацион + покупки</div>
            <div className="appHeader__name">Health Scooter</div>
          </div>
        </div>

        <div className="appHeader__user">
          {user ? `Вы вошли как ${user.email}` : 'Демо доступ'}
        </div>
      </header>

      <main className="appMain">
        <Routes>
          <Route path="/" element={<DashboardPage />} />
          <Route
            path="/profile"
            element={
              <RequireAuth>
                <ProfilePage />
              </RequireAuth>
            }
          />
          <Route
            path="/cart"
            element={
              <RequireAuth>
                <CartPage />
              </RequireAuth>
            }
          />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route
            path="/admin"
            element={
              <RequireAuth role="admin">
                <AdminPage />
              </RequireAuth>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      {showBottomNav ? <BottomNav /> : null}
    </div>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Shell />
      </AuthProvider>
    </BrowserRouter>
  )
}
