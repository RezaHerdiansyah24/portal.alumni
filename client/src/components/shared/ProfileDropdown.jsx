import { useState, useEffect, useRef } from 'react'
import { UserCircle, LogOut } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import toast from 'react-hot-toast'

const API_URL = import.meta.env.VITE_API_URL

/**
 * @param {Object} props
 * @param {'light'|'dark'} props.theme       - 'light' untuk Admin/Alumni, 'dark' untuk Super Admin
 * @param {string}         props.profilePath  - path ke halaman profil, e.g. '/admin/profile'
 */
export default function ProfileDropdown({ theme = 'light', profilePath }) {
  const { profile, signOut } = useAuth()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const ref = useRef(null)

  const isDark = theme === 'dark'

  // Tutup dropdown saat klik di luar
  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const handleLogout = async () => {
    try {
      await signOut()
      toast.success('Berhasil logout')
      navigate('/')
    } catch {
      toast.error('Gagal logout')
    }
  }

  const handleProfile = () => {
    navigate(profilePath)
    setOpen(false)
  }

  const avatarSrc = profile?.avatar_url ? `${API_URL}/uploads/${profile.avatar_url}` : null

  // Style classes
  const btnRing = isDark
    ? 'hover:ring-2 hover:ring-violet-500/50'
    : 'hover:ring-2 hover:ring-primary-300'

  const avatarBg = isDark
    ? 'bg-violet-500/20 border border-violet-500/30'
    : 'bg-primary-100'

  const avatarText = isDark ? 'text-violet-400' : 'text-primary-600'

  const dropdownBg = isDark
    ? 'bg-slate-900 border border-slate-800'
    : 'bg-white border border-gray-100'

  const nameText  = isDark ? 'text-white' : 'text-dark-800'
  const emailText = isDark ? 'text-slate-400' : 'text-gray-400'
  const divider   = isDark ? 'border-slate-800' : 'border-gray-100'

  const menuItem = isDark
    ? 'flex items-center gap-3 w-full px-4 py-2.5 text-sm text-slate-300 hover:bg-slate-800 hover:text-white transition-colors'
    : 'flex items-center gap-3 w-full px-4 py-2.5 text-sm text-gray-600 hover:bg-gray-50 hover:text-dark-800 transition-colors'

  const logoutItem = isDark
    ? 'flex items-center gap-3 w-full px-4 py-2.5 text-sm text-red-400 hover:bg-red-500/10 transition-colors'
    : 'flex items-center gap-3 w-full px-4 py-2.5 text-sm text-red-500 hover:bg-red-50 transition-colors'

  return (
    <div className="relative" ref={ref}>
      {/* Trigger — avatar button */}
      <button
        onClick={() => setOpen(o => !o)}
        className={`w-9 h-9 rounded-full flex items-center justify-center overflow-hidden transition-all ${avatarBg} ${btnRing}`}
      >
        {avatarSrc ? (
          <img
            src={avatarSrc}
            alt={profile?.full_name}
            className="w-full h-full object-cover"
            onError={(e) => { e.target.style.display = 'none'; e.target.nextSibling.style.display = 'flex' }}
          />
        ) : null}
        <span
          className={`font-bold text-sm ${avatarText}`}
          style={{ display: avatarSrc ? 'none' : 'flex' }}
        >
          {profile?.full_name?.charAt(0)?.toUpperCase() || 'U'}
        </span>
      </button>

      {/* Dropdown */}
      {open && (
        <div className={`absolute right-0 top-11 w-56 rounded-2xl shadow-2xl z-50 overflow-hidden ${dropdownBg}`}>
          {/* User info */}
          <div className={`px-4 py-3 border-b ${divider}`}>
            <p className={`text-sm font-semibold truncate ${nameText}`}>
              {profile?.full_name || 'User'}
            </p>
            <p className={`text-xs truncate mt-0.5 ${emailText}`}>
              {profile?.email}
            </p>
          </div>

          {/* Menu items */}
          <div className="py-1">
            <button onClick={handleProfile} className={menuItem}>
              <UserCircle className="w-4 h-4 flex-shrink-0" />
              Profil Saya
            </button>
          </div>

          <div className={`border-t ${divider} py-1`}>
            <button onClick={handleLogout} className={logoutItem}>
              <LogOut className="w-4 h-4 flex-shrink-0" />
              Logout
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
