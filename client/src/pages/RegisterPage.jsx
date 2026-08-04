import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { GraduationCap, Mail, Lock, User, Eye, EyeOff, Home, Phone, BookOpen, School } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { usePortalSettings } from '../contexts/PortalSettingsContext'
import toast from 'react-hot-toast'

const API_URL = import.meta.env.VITE_API_URL

export default function RegisterPage() {
  const { units, institutionName, authBgImageId } = usePortalSettings()
  const [form, setForm] = useState({
    full_name: '',
    email: '',
    password: '',
    confirm_password: '',
    phone: '',
    graduation_year: '',
    major: '',
  })
  const [selectedUnits, setSelectedUnits] = useState([])
  const [showPass, setShowPass]           = useState(false)
  const [loading, setLoading]             = useState(false)
  const navigate = useNavigate()

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const toggleUnit = (key) => {
    setSelectedUnits(prev =>
      prev.includes(key) ? prev.filter(u => u !== key) : [...prev, key]
    )
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.full_name || !form.email || !form.password) {
      toast.error('Nama, email, dan password wajib diisi'); return
    }
    if (form.password !== form.confirm_password) {
      toast.error('Password tidak cocok'); return
    }
    if (form.password.length < 6) {
      toast.error('Password minimal 6 karakter'); return
    }
    if (selectedUnits.length === 0) {
      toast.error('Pilih minimal satu unit Al-Izhar'); return
    }
    setLoading(true)
    try {
      const { data: blockData } = await supabase
        .from('blocked_users').select('reason').eq('email', form.email).maybeSingle()
      if (blockData) {
        toast.error('Email ini tidak dapat digunakan untuk mendaftar.')
        setLoading(false); return
      }

      const { data, error } = await supabase.auth.signUp({
        email: form.email,
        password: form.password,
        options: { data: { full_name: form.full_name } }
      })
      if (error) throw error

      if (data.user) {
        const { error: profileErr } = await supabase.from('profiles').insert({
          id: data.user.id,
          full_name: form.full_name,
          email: form.email,
          phone: form.phone || null,
          graduation_year: form.graduation_year ? parseInt(form.graduation_year) : null,
          major: form.major || null,
          units: selectedUnits,
          role: 'alumni',
        })
        if (profileErr) throw profileErr

        // Notifikasi ke admin & super admin
        try {
          const { notifyNewAlumni } = await import('../lib/notifications')
          await notifyNewAlumni({ alumniName: form.full_name })
        } catch (_) {}
      }

      await supabase.auth.signOut()
      toast.success('Pendaftaran berhasil! Silakan login.')
      navigate('/login')
    } catch (err) {
      toast.error(err.message || 'Pendaftaran gagal.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="relative min-h-screen overflow-x-hidden">
      {/* Background image with blur */}
      <div
        className="fixed inset-0 bg-cover bg-center scale-105"
        style={{
          backgroundImage: authBgImageId
            ? `url(${API_URL}/uploads/${authBgImageId})`
            : undefined,
          filter: authBgImageId ? 'blur(6px)' : undefined,
        }}
      />
      {/* Overlay: gelap jika ada gambar, gradient jika tidak */}
      <div className={`fixed inset-0 ${authBgImageId ? 'bg-dark-900/60' : 'bg-gradient-to-br from-dark-900 via-dark-800 to-primary-900'}`} />

      {/* Tombol Beranda */}
      <Link
        to="/"
        className="fixed top-4 left-4 z-50 inline-flex items-center gap-1.5 px-3 py-2 sm:px-4 sm:py-2 rounded-xl bg-white/10 hover:bg-white/20 backdrop-blur-sm text-white text-xs sm:text-sm font-medium transition-all duration-200 border border-white/20"
      >
        <Home className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
        Beranda
      </Link>

      {/* Card */}
      <div className="relative z-10 w-full max-w-lg mx-auto px-4 py-20 sm:py-12">
        <div className="bg-white rounded-2xl sm:rounded-3xl shadow-2xl p-5 sm:p-8">

          {/* Header */}
          <div className="text-center mb-6">
            <div className="w-14 h-14 sm:w-16 sm:h-16 bg-primary-500 rounded-xl sm:rounded-2xl flex items-center justify-center mx-auto mb-3 shadow-lg">
              <GraduationCap className="w-7 h-7 sm:w-9 sm:h-9 text-white" />
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-dark-800">Daftar sebagai Alumni</h1>
            <p className="text-gray-500 text-xs sm:text-sm mt-1">{institutionName}</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">

            {/* Nama */}
            <div>
              <label className="label text-sm">Nama Lengkap <span className="text-red-500">*</span></label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input name="full_name" value={form.full_name} onChange={handleChange}
                  placeholder="Nama lengkap Anda" className="input-field pl-9 text-sm" disabled={loading} />
              </div>
            </div>

            {/* Email */}
            <div>
              <label className="label text-sm">Email <span className="text-red-500">*</span></label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input type="email" name="email" value={form.email} onChange={handleChange}
                  placeholder="email@example.com" className="input-field pl-9 text-sm"
                  disabled={loading} autoComplete="email" />
              </div>
            </div>

            {/* Unit Al-Izhar */}
            <div>
              <label className="label text-sm flex flex-wrap items-center gap-1">
                <School className="w-4 h-4 text-primary-500" />
                Alumni Unit Al-Izhar <span className="text-red-500">*</span>
                <span className="text-gray-400 font-normal text-xs">(bisa lebih dari satu)</span>
              </label>
              {/* grid-cols-3 di mobile, grid-cols-5 di sm+ */}
              <div className="grid grid-cols-3 sm:grid-cols-5 gap-2 mt-1.5">
                {units.map((unit) => {
                  const selected = selectedUnits.includes(unit.short_name)
                  return (
                    <button
                      key={unit.short_name}
                      type="button"
                      onClick={() => toggleUnit(unit.short_name)}
                      className={`py-2.5 rounded-xl text-xs sm:text-sm font-semibold border-2 transition-all duration-150 ${
                        selected
                          ? 'bg-primary-500 border-primary-500 text-white shadow-md'
                          : 'bg-white border-gray-200 text-gray-600 hover:border-primary-300 hover:text-primary-500'
                      }`}
                    >
                      {unit.short_name}
                    </button>
                  )
                })}
              </div>
              {selectedUnits.length > 0 && (
                <p className="text-xs text-primary-600 mt-1.5 font-medium leading-relaxed">
                  Dipilih: {selectedUnits.map(k => units.find(u => u.short_name === k)?.full_name).join(', ')}
                </p>
              )}
            </div>

            {/* HP & Tahun Lulus */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="label text-sm">No. HP</label>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input name="phone" value={form.phone} onChange={handleChange}
                    placeholder="08xx-xxxx" className="input-field pl-9 text-sm" disabled={loading} />
                </div>
              </div>
              <div>
                <label className="label text-sm">Tahun Lulus</label>
                <input name="graduation_year" value={form.graduation_year} onChange={handleChange}
                  placeholder="2023" type="number" min="1970" max={new Date().getFullYear()}
                  className="input-field text-sm" disabled={loading} />
              </div>
            </div>

            {/* Jurusan */}
            <div>
              <label className="label text-sm">Jurusan / Program <span className="text-gray-400 font-normal">(opsional)</span></label>
              <div className="relative">
                <BookOpen className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input name="major" value={form.major} onChange={handleChange}
                  placeholder="IPA / IPS / dll." className="input-field pl-9 text-sm" disabled={loading} />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="label text-sm">Password <span className="text-red-500">*</span></label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input type={showPass ? 'text' : 'password'} name="password" value={form.password}
                  onChange={handleChange} placeholder="Min. 6 karakter"
                  className="input-field pl-9 pr-10 text-sm" disabled={loading}
                  autoComplete="new-password" />
                <button type="button" onClick={() => setShowPass(!showPass)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 p-0.5"
                  aria-label={showPass ? 'Sembunyikan password' : 'Tampilkan password'}>
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Konfirmasi Password */}
            <div>
              <label className="label text-sm">Konfirmasi Password <span className="text-red-500">*</span></label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input type="password" name="confirm_password" value={form.confirm_password}
                  onChange={handleChange} placeholder="Ulangi password"
                  className="input-field pl-9 text-sm" disabled={loading}
                  autoComplete="new-password" />
              </div>
            </div>

            <button type="submit" disabled={loading}
              className="btn-primary w-full flex items-center justify-center gap-2 disabled:opacity-60 py-3 text-sm sm:text-base mt-1">
              {loading
                ? <><div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />Mendaftar...</>
                : 'Daftar Sekarang'
              }
            </button>
          </form>

          <p className="text-center text-xs sm:text-sm text-gray-500 mt-5">
            Sudah punya akun?{' '}
            <Link to="/login" className="text-primary-500 font-semibold hover:text-primary-600">
              Masuk sekarang
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
