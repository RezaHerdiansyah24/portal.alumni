import { useState } from 'react'
import { Outlet, NavLink, useNavigate, Link } from 'react-router-dom'
import {
  LayoutDashboard, Users, Newspaper, Briefcase, Mic,
  Settings, LogOut, GraduationCap, Menu,
  Globe, Quote, UserCircle, Building2, MessageCircle, Users2, ExternalLink, Images
} from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import { usePortalSettings } from '../contexts/PortalSettingsContext'
import { useMenuConfig } from '../hooks/useMenuConfig'
import NotificationBell from '../components/shared/NotificationBell'
import ProfileDropdown from '../components/shared/ProfileDropdown'
import toast from 'react-hot-toast'

const API_URL = import.meta.env.VITE_API_URL

// Map menu_key → icon component
const ICON_MAP = {
  dashboard:    LayoutDashboard,
  alumni:       Users,
  news:         Newspaper,
  jobs:         Briefcase,
  podcast:      Mic,
  testimonials: Quote,
  landing:      Globe,
  settings:     Settings,
  profile:      UserCircle,
  business:     Building2,
  forum:        MessageCircle,
  mentoring:    Users2,
  gallery:      Images,
}

export default function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const { profile, signOut }          = useAuth()
  const { institutionName }           = usePortalSettings()
  const { menus }                     = useMenuConfig('admin')
  const navigate                      = useNavigate()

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
    <div className="min-h-screen bg-gray-50 flex">
      {sidebarOpen && (
        <div className="fixed inset-0 bg-black/40 z-30 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      {/* SIDEBAR */}
      <aside className={`
        fixed top-0 left-0 z-40 h-screen w-64 bg-white border-r border-gray-100
        flex flex-col transition-transform duration-300
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
        lg:translate-x-0 lg:sticky lg:top-0 lg:shadow-none shadow-xl
      `}>
        {/* Logo */}
        <div className="flex-shrink-0 p-6 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-primary-500 rounded-xl flex items-center justify-center shadow-md flex-shrink-0">
              <GraduationCap className="w-6 h-6 text-white" />
            </div>
            <div className="min-w-0">
              <p className="font-bold text-dark-800 text-sm leading-tight">Admin Panel</p>
              <p className="text-gray-400 text-xs truncate">{institutionName}</p>
            </div>
          </div>
        </div>

        {/* Nav — dari menu_config */}
        <nav className="flex-1 overflow-y-auto p-4">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider px-4 mb-3">Menu Utama</p>
          <ul className="space-y-1">
            {menus.map((item) => {
              const Icon = ICON_MAP[item.menu_key] || Settings
              return (
                <li key={item.menu_key}>
                  <NavLink
                    to={item.path}
                    end={item.always_visible}
                    className={({ isActive }) => `sidebar-item ${isActive ? 'active' : ''}`}
                    onClick={() => setSidebarOpen(false)}
                  >
                    <Icon className="w-5 h-5 flex-shrink-0" />
                    {item.label}
                  </NavLink>
                </li>
              )
            })}
          </ul>
        </nav>

        {/* User + logout */}
        <div className="flex-shrink-0 p-4 border-t border-gray-100">
          <div className="flex items-center gap-3 p-3 rounded-xl hover:bg-gray-50 mb-2">
            <div className="w-9 h-9 bg-primary-100 rounded-full flex items-center justify-center flex-shrink-0 overflow-hidden">
              {profile?.avatar_url ? (
                <img
                  src={`${API_URL}/uploads/${profile.avatar_url}`}
                  alt={profile?.full_name}
                  className="w-full h-full object-cover"
                  onError={(e) => { e.target.style.display = 'none'; e.target.nextSibling.style.display = 'flex' }}
                />
              ) : null}
              <span
                className="text-primary-600 font-bold text-sm"
                style={{ display: profile?.avatar_url ? 'none' : 'flex' }}
              >
                {profile?.full_name?.charAt(0)?.toUpperCase() || 'A'}
              </span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-dark-800 truncate">{profile?.full_name || 'Admin'}</p>
              <p className="text-xs text-gray-400">Administrator</p>
            </div>
          </div>
          <button onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-red-500 hover:bg-red-50 transition-colors font-medium text-sm">
            <LogOut className="w-4 h-4" /> Logout
          </button>
        </div>
      </aside>

      {/* MAIN */}
      <div className="flex-1 flex flex-col min-w-0 min-h-screen">
        <header className="bg-white border-b border-gray-100 px-6 py-4 flex items-center justify-between sticky top-0 z-20 flex-shrink-0">
          <button className="lg:hidden p-2 rounded-lg text-gray-500 hover:bg-gray-100" onClick={() => setSidebarOpen(true)}>
            <Menu className="w-5 h-5" />
          </button>
          <div className="hidden lg:block">
            <p className="text-sm text-gray-400">Selamat datang,</p>
            <p className="font-semibold text-dark-800">{profile?.full_name || 'Admin'}</p>
          </div>
          <div className="flex items-center gap-3 ml-auto lg:ml-0">
            <Link
              to="/"
              target="_blank"
              rel="noopener noreferrer"
              title="Buka Landing Page"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-gray-200 text-gray-500 hover:border-primary-300 hover:text-primary-600 hover:bg-primary-50 transition-all text-xs font-medium"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Lihat Portal</span>
            </Link>
            <NotificationBell theme="light" />
            <ProfileDropdown theme="light" profilePath="/admin/profile" />
          </div>
        </header>
        <main className="flex-1 p-3 sm:p-6 overflow-auto">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
