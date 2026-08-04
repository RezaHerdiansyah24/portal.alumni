import { useState } from 'react'
import { Link } from 'react-router-dom'
import { GraduationCap, Mail, Lock, Eye, EyeOff, Home } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import { usePortalSettings } from '../contexts/PortalSettingsContext'
import toast from 'react-hot-toast'

const API_URL = import.meta.env.VITE_API_URL

export default function LoginPage() {
  const [email, setEmail]       = useState('')
  const [password, setPassword] = useState('')
  const [showPass, setShowPass] = useState(false)
  const [loading, setLoading]   = useState(false)
  const { signIn } = useAuth()
  const { authBgImageId } = usePortalSettings()

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!email || !password) { toast.error('Email dan password wajib diisi'); return }
    setLoading(true)
    try {
      await signIn(email, password)
      toast.success('Login berhasil!')
    } catch (err) {
      toast.error(err.message || 'Login gagal. Periksa email dan password Anda.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="relative min-h-screen flex items-center justify-center overflow-hidden">
      {/* Background image with blur */}
      <div
        className="absolute inset-0 bg-cover bg-center scale-105"
        style={{
          backgroundImage: authBgImageId
            ? `url(${API_URL}/uploads/${authBgImageId})`
            : undefined,
          filter: authBgImageId ? 'blur(6px)' : undefined,
        }}
      />
      {/* Overlay: gelap jika ada gambar, gradient jika tidak */}
      <div className={`absolute inset-0 ${authBgImageId ? 'bg-dark-900/60' : 'bg-gradient-to-br from-dark-900 via-dark-800 to-primary-900'}`} />

      {/* Tombol Beranda */}
      <Link
        to="/"
        className="fixed top-4 left-4 z-50 inline-flex items-center gap-1.5 px-3 py-2 sm:px-4 sm:py-2 rounded-xl bg-white/10 hover:bg-white/20 backdrop-blur-sm text-white text-xs sm:text-sm font-medium transition-all duration-200 border border-white/20"
      >
        <Home className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
        Beranda
      </Link>

      {/* Card */}
      <div className="relative z-10 w-full max-w-sm mx-auto px-4 py-16 sm:py-8">
        <div className="bg-white rounded-2xl sm:rounded-3xl shadow-2xl p-6 sm:p-8">
          {/* Logo */}
          <div className="text-center mb-6 sm:mb-8">
            <div className="w-14 h-14 sm:w-16 sm:h-16 bg-primary-500 rounded-xl sm:rounded-2xl flex items-center justify-center mx-auto mb-3 sm:mb-4 shadow-lg">
              <GraduationCap className="w-7 h-7 sm:w-9 sm:h-9 text-white" />
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-dark-800">Masuk ke Portal</h1>
            <p className="text-gray-500 text-xs sm:text-sm mt-1">Selamat datang kembali</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-5">
            {/* Email */}
            <div>
              <label className="label text-sm">Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="email@example.com"
                  className="input-field pl-9 text-sm"
                  disabled={loading}
                  autoComplete="email"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="label text-sm">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type={showPass ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Masukkan password"
                  className="input-field pl-9 pr-10 text-sm"
                  disabled={loading}
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 p-0.5"
                  aria-label={showPass ? 'Sembunyikan password' : 'Tampilkan password'}
                >
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed text-sm sm:text-base py-3"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Memproses...
                </>
              ) : 'Masuk'}
            </button>
          </form>

          <p className="text-center text-xs sm:text-sm text-gray-500 mt-5">
            Belum punya akun?{' '}
            <Link to="/register" className="text-primary-500 font-semibold hover:text-primary-600">
              Daftar sekarang
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
