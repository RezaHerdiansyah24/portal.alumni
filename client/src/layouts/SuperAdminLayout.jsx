import { useState } from 'react'
import { Outlet, NavLink, useNavigate, Link } from 'react-router-dom'
import {
  LayoutDashboard, Users, Palette, Menu as MenuIcon,
  TrendingUp, LogOut, Shield, Building2, Users2, ExternalLink
} from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import NotificationBell from '../components/shared/NotificationBell'
import ProfileDropdown from '../components/shared/ProfileDropdown'
import toast from 'react-hot-toast'

const API_URL = import.meta.env.VITE_API_URL

const navItems = [
  { path: '/super-admin',          label: 'Dashboard',    icon: LayoutDashboard, end: true },
  { path: '/super-admin/users',    label: 'Manajemen User', icon: Users },
  { path: '/super-admin/branding', label: 'Branding',     icon: Building2 },
  { path: '/super-admin/theme',    label: 'Tema & Warna', icon: Palette },
  { path: '/super-admin/menu',     label: 'Konfigurasi Menu', icon: MenuIcon },
  { path: '/super-admin/revenue',  label: 'Laporan Pemasukan', icon: TrendingUp },
]

export default function SuperAdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const { profile, signOut } = useAuth()
  const navigate = useNavigate()

  const handleLogout = async () => {
    try {
      await signOut()
      toast.success('Berhasil logout')
      navigate('/')
    } catch {
      toast.error('Gagal logout')
    }
  }

  return (
    <div className="min-h-screen bg-slate-950 flex">
      {sidebarOpen && (
        <div className="fixed inset-0 bg-black/60 z-30 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed top-0 left-0 z-40 h-screen w-64 bg-slate-900 border-r border-slate-800
        flex flex-col transition-transform duration-300
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
        lg:translate-x-0 lg:sticky lg:top-0
      `}>
        {/* Logo */}
        <div className="flex-shrink-0 p-6 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-violet-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg flex-shrink-0">
              <Shield className="w-6 h-6 text-white" />
            </div>
            <div className="min-w-0">
              <p className="font-bold text-white text-sm leading-tight">Super Admin</p>
              <p className="text-slate-400 text-xs truncate">Portal Alumni</p>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto p-4">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 mb-3">
            Menu Utama
          </p>
          <ul className="space-y-1">
            {navItems.map((item) => (
              <li key={item.path}>
                <NavLink
                  to={item.path}
                  end={item.end}
                  onClick={() => setSidebarOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-4 py-3 rounded-xl font-medium text-sm transition-all cursor-pointer
                    ${isActive
                      ? 'bg-violet-500/20 text-violet-400 border border-violet-500/30'
                      : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                    }`
                  }
                >
                  <item.icon className="w-5 h-5 flex-shrink-0" />
                  {item.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        {/* User */}
        <div className="flex-shrink-0 p-4 border-t border-slate-800">
          <button
            onClick={() => navigate('/super-admin/profile')}
            className="w-full flex items-center gap-3 p-3 rounded-xl mb-2 hover:bg-slate-800 transition-colors text-left"
          >
            <div className="w-9 h-9 bg-violet-500/20 border border-violet-500/30 rounded-full flex items-center justify-center flex-shrink-0 overflow-hidden">
              {profile?.avatar_url ? (
                <img
                  src={`${API_URL}/uploads/${profile.avatar_url}`}
                  alt={profile?.full_name}
                  className="w-full h-full object-cover"
                  onError={(e) => { e.target.style.display = 'none'; e.target.nextSibling.style.display = 'flex' }}
                />
              ) : null}
              <span
                className="text-violet-400 font-bold text-sm"
                style={{ display: profile?.avatar_url ? 'none' : 'flex' }}
              >
                {profile?.full_name?.charAt(0)?.toUpperCase() || 'S'}
              </span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-white truncate">{profile?.full_name || 'Super Admin'}</p>
              <p className="text-xs text-violet-400">Super Administrator</p>
            </div>
          </button>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-red-400 hover:bg-red-500/10 transition-colors font-medium text-sm"
          >
            <LogOut className="w-4 h-4" />
            Logout
          </button>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0 min-h-screen">
        {/* Topbar */}
        <header className="bg-slate-900 border-b border-slate-800 px-4 sm:px-6 py-3 sm:py-4 flex items-center justify-between sticky top-0 z-20 flex-shrink-0">
          <button
            className="lg:hidden p-2 rounded-lg text-slate-400 hover:bg-slate-800"
            onClick={() => setSidebarOpen(true)}
          >
            <MenuIcon className="w-5 h-5" />
          </button>
          <div className="hidden lg:flex items-center gap-2">
            <Shield className="w-4 h-4 text-violet-400" />
            <p className="text-sm text-slate-400">Super Admin Panel</p>
          </div>
          <div className="flex items-center gap-3 ml-auto lg:ml-0">
            <Link
              to="/"
              target="_blank"
              rel="noopener noreferrer"
              title="Buka Landing Page"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-700 text-slate-400 hover:border-violet-500/50 hover:text-violet-400 hover:bg-violet-500/10 transition-all text-xs font-medium"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Lihat Portal</span>
            </Link>
            <NotificationBell theme="dark" />
            <ProfileDropdown theme="dark" profilePath="/super-admin/profile" />
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 overflow-auto bg-slate-950">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
