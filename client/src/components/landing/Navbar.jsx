import { useState, useEffect } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { Menu, X, GraduationCap, LogIn } from 'lucide-react'
import { useAuth, getDashboardPath } from '../../contexts/AuthContext'
import { usePortalSettings } from '../../contexts/PortalSettingsContext'

const API_URL = import.meta.env.VITE_API_URL

const NAV_ITEMS = [
  { label: 'Beranda',     href: '#beranda' },
  { label: 'Tentang',     href: '#tentang' },
  { label: 'Kontak Kami', href: '#kontak' },
  { label: 'Mentoring',   href: '/mentoring' },
  { label: 'Berita',      href: '/berita' },
  { label: 'Job Vacancy', href: '/jobs' },
  { label: 'Podcast',     href: '/podcast' },
  { label: 'Forum',       href: '/forum' },
  { label: 'Bisnis',      href: '/bisnis' },
  { label: 'Galeri',      href: '/galeri' },  
]

function NavItem({ item, isSolid, onClose }) {
  const location = useLocation()
  const href = item.href.startsWith('#') && location.pathname !== '/'
    ? `/${item.href}`
    : item.href
  const cls = `font-medium text-sm transition-colors duration-200 hover:text-primary-400 ${isSolid ? 'text-gray-600' : 'text-white/90'}`
  if (!href.startsWith('#')) return <Link to={href} className={cls} onClick={onClose}>{item.label}</Link>
  return <a href={href} className={cls} onClick={onClose}>{item.label}</a>
}

function NavItemMobile({ item, onClose }) {
  const location = useLocation()
  const href = item.href.startsWith('#') && location.pathname !== '/'
    ? `/${item.href}`
    : item.href
  const cls = 'block px-4 py-3 text-gray-700 hover:text-primary-500 hover:bg-primary-50 rounded-xl font-medium transition-colors'
  if (!href.startsWith('#')) return <Link to={href} className={cls} onClick={onClose}>{item.label}</Link>
  return <a href={href} className={cls} onClick={onClose}>{item.label}</a>
}

export default function Navbar({ settings }) {
  const [isOpen, setIsOpen]     = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const { user, profile }       = useAuth()
  const { institutionName, institutionTagline, institutionLogoId } = usePortalSettings()
  const navigate                = useNavigate()
  const location                = useLocation()

  const siteName    = institutionName    || settings?.site_name    || 'Portal Alumni'
  const siteTagline = institutionTagline || settings?.site_tagline || ''
  const logoUrl     = institutionLogoId ? `${API_URL}/uploads/${institutionLogoId}` : null
  const isLanding   = location.pathname === '/'
  const isSolid     = scrolled || !isLanding

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', handler)
    return () => window.removeEventListener('scroll', handler)
  }, [])

  const handleDashboard = () => navigate(getDashboardPath(profile?.role))
  const closeMenu = () => setIsOpen(false)

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
      isSolid ? 'bg-white shadow-md py-3' : 'bg-transparent py-4'
    }`}>
      <div className="w-full px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">

          {/* Logo */}
          <Link to="/" className="flex items-center gap-3 flex-shrink-0">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center shadow-md transition-colors flex-shrink-0 overflow-hidden ${
              isSolid ? 'bg-primary-500' : 'bg-white/20 backdrop-blur-sm'
            }`}>
              {logoUrl
                ? <img src={logoUrl} alt="logo" className="w-full h-full object-cover" />
                : <GraduationCap className="w-6 h-6 text-white" />
              }
            </div>
            <div>
              <p className={`font-bold text-lg leading-none transition-colors ${isSolid ? 'text-dark-800' : 'text-white'}`}>
                {siteName}
              </p>
              <p className={`text-xs transition-colors ${isSolid ? 'text-gray-400' : 'text-white/70'}`}>
                {siteTagline}
              </p>
            </div>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-7">
            {NAV_ITEMS.map((item) => (
              <NavItem key={item.label} item={item} isSolid={isSolid} onClose={closeMenu} />
            ))}
          </div>

          {/* CTA */}
          <div className="hidden md:flex items-center gap-3">
            {user && profile ? (
              <button onClick={handleDashboard} className="btn-primary flex items-center gap-2 text-sm">
                <GraduationCap className="w-4 h-4" /> Dashboard
              </button>
            ) : (
              <>
                <Link to="/register"
                  className={`font-semibold text-sm transition-colors ${isSolid ? 'text-gray-600 hover:text-primary-500' : 'text-white/80 hover:text-white'}`}>
                  Daftar
                </Link>
                <Link to="/login"
                  className={`flex items-center gap-2 font-semibold text-sm px-5 py-2.5 rounded-lg transition-all duration-200 active:scale-95 ${
                    isSolid
                      ? 'bg-primary-500 text-white hover:bg-primary-600 shadow-md'
                      : 'bg-white/10 backdrop-blur-sm text-white border border-white/30 hover:bg-white/20'
                  }`}>
                  <LogIn className="w-4 h-4" /> Login
                </Link>
              </>
            )}
          </div>

          {/* Mobile toggle */}
          <button
            className={`md:hidden p-2 rounded-lg transition-colors ${
              isSolid ? 'text-gray-700 hover:bg-gray-100' : 'text-white hover:bg-white/10'
            }`}
            onClick={() => setIsOpen(o => !o)}>
            {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile menu */}
        {isOpen && (
          <div className="md:hidden mt-4 bg-white rounded-2xl shadow-xl p-4 border border-gray-100">
            {NAV_ITEMS.map((item) => (
              <NavItemMobile key={item.label} item={item} onClose={closeMenu} />
            ))}
            <div className="mt-3 pt-3 border-t border-gray-100 space-y-2">
              {user && profile ? (
                <button onClick={handleDashboard} className="w-full btn-primary text-sm">Dashboard</button>
              ) : (
                <>
                  <Link to="/register" className="w-full btn-secondary text-sm flex items-center justify-center" onClick={closeMenu}>
                    Daftar
                  </Link>
                  <Link to="/login" className="w-full btn-primary text-sm flex items-center justify-center gap-2" onClick={closeMenu}>
                    <LogIn className="w-4 h-4" /> Login
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </nav>
  )
}
