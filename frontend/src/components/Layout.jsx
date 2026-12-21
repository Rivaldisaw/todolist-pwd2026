import { useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from './AuthContext.jsx'
import Waves from './Waves.jsx'
import { IconGrid, IconList, IconLogout, IconMenu, IconUser, IconX } from './Icons.jsx'

const links = [
  { to: '/', label: 'Daftar Kegiatan', icon: IconList, end: true },
  { to: '/kategori', label: 'Kategori', icon: IconGrid },
  { to: '/profil', label: 'Profil', icon: IconUser },
]

export default function Layout() {
  const { logout } = useAuth()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)

  const handleLogout = async () => {
    await logout()
    navigate('/login', { replace: true })
  }

  return (
    <div className="app-shell">
      <header className="mobile-bar">
        <button type="button" className="icon-btn" onClick={() => setOpen(true)} aria-label="Buka menu">
          <IconMenu />
        </button>
        <strong>Manajemen Kegiatan</strong>
      </header>

      {open && <div className="sidebar-overlay" onClick={() => setOpen(false)} />}

      <aside className={`sidebar${open ? ' open' : ''}`}>
        <button type="button" className="icon-btn sidebar-close" onClick={() => setOpen(false)} aria-label="Tutup menu">
          <IconX />
        </button>
        <nav className="nav">
          {links.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
              onClick={() => setOpen(false)}
            >
              <Icon />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
        <button type="button" className="nav-item logout" onClick={handleLogout}>
          <IconLogout />
          <span>Logout</span>
        </button>
      </aside>

      <main className="main">
        <div className="main-inner">
          <Outlet />
        </div>
        <Waves />
      </main>
    </div>
  )
}
