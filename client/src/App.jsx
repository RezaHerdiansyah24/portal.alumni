import { lazy, Suspense, Component, useEffect } from 'react'
import { Routes, Route, Navigate, useNavigate } from 'react-router-dom'
import { useAuth, getDashboardPath } from './contexts/AuthContext'
import { supabase } from './lib/supabase'

// ── Halaman logout darurat ──
function LogoutPage() {
  const navigate = useNavigate()
  useEffect(() => {
    const doLogout = async () => {
      await supabase.auth.signOut()
      localStorage.clear()
      sessionStorage.clear()
      navigate('/', { replace: true })
    }
    doLogout()
  }, [])
  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <p style={{ color: '#94a3b8' }}>Keluar...</p>
    </div>
  )
}

// ── Error Boundary ──
class ErrorBoundary extends Component {
  constructor(props) { super(props); this.state = { error: null } }
  static getDerivedStateFromError(error) { return { error } }
  render() {
    if (this.state.error) {
      return (
        <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
          <div style={{ maxWidth: 500, textAlign: 'center' }}>
            <h2 style={{ color: '#ef4444', marginBottom: 12 }}>Terjadi Kesalahan</h2>
            <pre style={{ background: '#fee2e2', padding: 16, borderRadius: 8, textAlign: 'left', fontSize: 12, overflow: 'auto' }}>
              {this.state.error.message}
            </pre>
            <button onClick={() => window.location.reload()} style={{ marginTop: 16, padding: '8px 24px', background: '#f97316', color: 'white', border: 'none', borderRadius: 8, cursor: 'pointer' }}>
              Muat Ulang
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

// ── Lazy imports ──
const LandingPage       = lazy(() => import('./pages/LandingPage'))
const NewsPage          = lazy(() => import('./pages/NewsPage'))
const JobsPage          = lazy(() => import('./pages/JobsPage'))
const PodcastPage       = lazy(() => import('./pages/PodcastPage'))
const BusinessPage      = lazy(() => import('./pages/BusinessPage'))
const ForumPage         = lazy(() => import('./pages/ForumPage'))
const MentoringPage     = lazy(() => import('./pages/MentoringPage'))
const GalleryPage       = lazy(() => import('./pages/GalleryPage'))
const LoginPage         = lazy(() => import('./pages/LoginPage'))
const RegisterPage      = lazy(() => import('./pages/RegisterPage'))

// Admin
const AdminLayout       = lazy(() => import('./layouts/AdminLayout'))
const AdminDashboard    = lazy(() => import('./pages/admin/AdminDashboard'))
const AdminProfile      = lazy(() => import('./pages/admin/AdminProfile'))
const AdminAlumni       = lazy(() => import('./pages/admin/AdminAlumni'))
const AdminContent      = lazy(() => import('./pages/admin/AdminContent'))
const AdminPodcast      = lazy(() => import('./pages/admin/AdminPodcast'))
const AdminJobs         = lazy(() => import('./pages/admin/AdminJobs'))
const AdminNews         = lazy(() => import('./pages/admin/AdminNews'))
const AdminSettings     = lazy(() => import('./pages/admin/AdminSettings'))
const AdminTestimonials = lazy(() => import('./pages/admin/AdminTestimonials'))
const AdminLandingPage  = lazy(() => import('./pages/admin/AdminLandingPage'))
const AdminBusiness     = lazy(() => import('./pages/admin/AdminBusiness'))
const AdminForum        = lazy(() => import('./pages/admin/AdminForum'))
const AdminMentoring    = lazy(() => import('./pages/admin/AdminMentoring'))
const AdminGallery      = lazy(() => import('./pages/admin/AdminGallery'))

// Alumni
const AlumniLayout      = lazy(() => import('./layouts/AlumniLayout'))
const AlumniDashboard   = lazy(() => import('./pages/alumni/AlumniDashboard'))
const AlumniProfile     = lazy(() => import('./pages/alumni/AlumniProfile'))
const AlumniPodcast     = lazy(() => import('./pages/alumni/AlumniPodcast'))
const AlumniJobs        = lazy(() => import('./pages/alumni/AlumniJobs'))
const AlumniNews        = lazy(() => import('./pages/alumni/AlumniNews'))
const AlumniBusiness    = lazy(() => import('./pages/alumni/AlumniBusiness'))
const AlumniForum       = lazy(() => import('./pages/alumni/AlumniForum'))
const AlumniMentoring   = lazy(() => import('./pages/alumni/AlumniMentoring'))

// Super Admin
const SuperAdminLayout      = lazy(() => import('./layouts/SuperAdminLayout'))
const SuperAdminDashboard   = lazy(() => import('./pages/super-admin/SuperAdminDashboard'))
const SuperAdminProfile     = lazy(() => import('./pages/super-admin/SuperAdminProfile'))
const SuperAdminUsers       = lazy(() => import('./pages/super-admin/SuperAdminUsers'))
const SuperAdminBranding    = lazy(() => import('./pages/super-admin/SuperAdminBranding'))
const SuperAdminTheme       = lazy(() => import('./pages/super-admin/SuperAdminTheme'))
const SuperAdminMenuConfig  = lazy(() => import('./pages/super-admin/SuperAdminMenuConfig'))
const SuperAdminRevenue     = lazy(() => import('./pages/super-admin/SuperAdminRevenue'))

// ── Loader ──
function Loader() {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f8fafc' }}>
      <div style={{ textAlign: 'center' }}>
        <div style={{
          width: 48, height: 48,
          border: '4px solid #f97316',
          borderTopColor: 'transparent',
          borderRadius: '50%',
          animation: 'spin 0.8s linear infinite',
          margin: '0 auto 12px'
        }} />
        <p style={{ color: '#94a3b8', fontSize: 14, margin: 0 }}>Memuat...</p>
      </div>
      <style>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>
    </div>
  )
}

// ── Banner akun diblokir ──
function BlockedBanner({ reason, onClose }) {
  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 9999,
      background: 'rgba(0,0,0,0.6)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24
    }}>
      <div style={{ background: 'white', borderRadius: 16, padding: 32, maxWidth: 420, textAlign: 'center' }}>
        <div style={{ width: 56, height: 56, background: '#fee2e2', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
          <span style={{ fontSize: 24 }}>🚫</span>
        </div>
        <h2 style={{ color: '#991b1b', marginBottom: 8, fontSize: 18 }}>Akun Dinonaktifkan</h2>
        <p style={{ color: '#6b7280', fontSize: 14, marginBottom: 24, lineHeight: 1.6 }}>
          {reason || 'Akun Anda telah dinonaktifkan oleh administrator. Hubungi admin untuk informasi lebih lanjut.'}
        </p>
        <button
          onClick={onClose}
          style={{ background: '#f97316', color: 'white', border: 'none', borderRadius: 8, padding: '10px 24px', cursor: 'pointer', fontWeight: 600 }}
        >
          Tutup
        </button>
      </div>
    </div>
  )
}

// ── Protected Route ──
function ProtectedRoute({ children, role }) {
  const { user, profile, loading } = useAuth()
  if (loading) return <Loader />
  if (!user) return <Navigate to="/login" replace />
  // Tunggu profile selesai dimuat sebelum cek role
  if (role && profile && profile.role !== role) {
    return <Navigate to={getDashboardPath(profile.role)} replace />
  }
  return children
}

// ── App ──
export default function App() {
  const { user, profile, loading, blocked, clearBlocked } = useAuth()
  if (loading) return <Loader />

  // Redirect URL berdasarkan role untuk halaman auth
  const dashboardPath = profile ? getDashboardPath(profile.role) : '/alumni'

  return (
    <ErrorBoundary>
      {/* Banner blokir — muncul di atas semua halaman */}
      {blocked && <BlockedBanner reason={blocked.reason} onClose={clearBlocked} />}

      <Suspense fallback={<Loader />}>
        <Routes>
          {/* Public */}
          <Route path="/"        element={<LandingPage />} />
          <Route path="/berita"    element={<NewsPage />} />
          <Route path="/jobs"      element={<JobsPage />} />
          <Route path="/podcast"   element={<PodcastPage />} />
          <Route path="/bisnis"    element={<BusinessPage />} />
          <Route path="/forum"     element={<ForumPage />} />
          <Route path="/mentoring" element={<MentoringPage />} />
          <Route path="/galeri"    element={<GalleryPage />} />
          <Route path="/logout"    element={<LogoutPage />} />

          {/* Auth — redirect ke dashboard jika sudah login */}
          <Route path="/login"    element={user ? <Navigate to={dashboardPath} replace /> : <LoginPage />} />
          <Route path="/register" element={user ? <Navigate to={dashboardPath} replace /> : <RegisterPage />} />

          {/* Super Admin */}
          <Route path="/super-admin" element={<ProtectedRoute role="super_admin"><SuperAdminLayout /></ProtectedRoute>}>
            <Route index            element={<SuperAdminDashboard />} />
            <Route path="profile"   element={<SuperAdminProfile />} />
            <Route path="users"     element={<SuperAdminUsers />} />
            <Route path="branding"  element={<SuperAdminBranding />} />
            <Route path="theme"     element={<SuperAdminTheme />} />
            <Route path="menu"      element={<SuperAdminMenuConfig />} />
            <Route path="revenue"   element={<SuperAdminRevenue />} />
          </Route>

          {/* Admin */}
          <Route path="/admin" element={<ProtectedRoute role="admin"><AdminLayout /></ProtectedRoute>}>
            <Route index                element={<AdminDashboard />} />
            <Route path="profile"       element={<AdminProfile />} />
            <Route path="alumni"        element={<AdminAlumni />} />
            <Route path="podcast"       element={<AdminPodcast />} />
            <Route path="jobs"          element={<AdminJobs />} />
            <Route path="news"          element={<AdminNews />} />
            <Route path="content"       element={<AdminContent />} />
            <Route path="testimonials"  element={<AdminTestimonials />} />
            <Route path="landing"       element={<AdminLandingPage />} />
            <Route path="settings"      element={<AdminSettings />} />
            <Route path="business"      element={<AdminBusiness />} />
            <Route path="forum"         element={<AdminForum />} />
            <Route path="mentoring"    element={<AdminMentoring />} />
            <Route path="gallery"      element={<AdminGallery />} />
          </Route>

          {/* Alumni */}
          <Route path="/alumni" element={<ProtectedRoute role="alumni"><AlumniLayout /></ProtectedRoute>}>
            <Route index           element={<AlumniDashboard />} />
            <Route path="profile"  element={<AlumniProfile />} />
            <Route path="podcast"  element={<AlumniPodcast />} />
            <Route path="jobs"     element={<AlumniJobs />} />
            <Route path="news"     element={<AlumniNews />} />
            <Route path="business" element={<AlumniBusiness />} />
            <Route path="forum"    element={<AlumniForum />} />
            <Route path="mentoring" element={<AlumniMentoring />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </ErrorBoundary>
  )
}
