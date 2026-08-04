import { useState, useEffect } from 'react'
import { useAuth } from '../../contexts/AuthContext'
import { User, Phone, MapPin, Save, Camera, Mail, Lock, Eye, EyeOff, ArrowLeft } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import axios from 'axios'
import { supabase } from '../../lib/supabase'

const API_URL = import.meta.env.VITE_API_URL

export default function SuperAdminProfile() {
  const { profile, updateProfile } = useAuth()
  const navigate = useNavigate()

  const [form, setForm] = useState({
    full_name: '',
    phone: '',
    address: '',
    bio: '',
  })
  const [avatarFile, setAvatarFile] = useState(null)
  const [avatarPreview, setAvatarPreview] = useState(null)
  const [saving, setSaving] = useState(false)

  const [pwForm, setPwForm] = useState({ new: '', confirm: '' })
  const [showPw, setShowPw] = useState({ new: false, confirm: false })
  const [savingPw, setSavingPw] = useState(false)

  useEffect(() => {
    if (profile) {
      setForm({
        full_name: profile.full_name || '',
        phone: profile.phone || '',
        address: profile.address || '',
        bio: profile.bio || '',
      })
    }
  }, [profile])

  const handleAvatarChange = (e) => {
    const file = e.target.files[0]
    if (!file) return
    if (file.size > 2 * 1024 * 1024) {
      toast.error('Ukuran foto maksimal 2MB')
      return
    }
    setAvatarFile(file)
    setAvatarPreview(URL.createObjectURL(file))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.full_name) {
      toast.error('Nama wajib diisi')
      return
    }
    setSaving(true)
    try {
      let avatarUrl = profile?.avatar_url
      if (avatarFile) {
        const fd = new FormData()
        fd.append('image', avatarFile)
        const { data: res } = await axios.post(`${API_URL}/upload`, fd)
        avatarUrl = res.imageId
      }
      await updateProfile({ ...form, avatar_url: avatarUrl })
      toast.success('Profil berhasil diperbarui')
      setAvatarFile(null)
    } catch (err) {
      toast.error('Gagal memperbarui profil: ' + err.message)
    } finally {
      setSaving(false)
    }
  }

  const handleChangePassword = async () => {
    if (!pwForm.new || pwForm.new.length < 6) {
      toast.error('Password baru minimal 6 karakter')
      return
    }
    if (pwForm.new !== pwForm.confirm) {
      toast.error('Konfirmasi password tidak cocok')
      return
    }
    setSavingPw(true)
    try {
      const { error } = await supabase.auth.updateUser({ password: pwForm.new })
      if (error) throw error
      toast.success('Password berhasil diubah')
      setPwForm({ new: '', confirm: '' })
    } catch (err) {
      toast.error('Gagal ubah password: ' + err.message)
    } finally {
      setSavingPw(false)
    }
  }

  const avatarSrc = avatarPreview || (profile?.avatar_url ? `${API_URL}/uploads/${profile.avatar_url}` : null)

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => navigate(-1)}
          className="w-9 h-9 flex items-center justify-center rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-white">Profil Saya</h1>
          <p className="text-slate-400 text-sm mt-0.5">Perbarui informasi akun Super Admin</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Avatar card */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-6">
          <div className="flex flex-wrap items-center gap-4">
            {/* Avatar — selalu sejajar horizontal dengan nama */}
            <div className="relative flex-shrink-0">
              <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-violet-500/20 border border-violet-500/30 overflow-hidden flex items-center justify-center">
                {avatarSrc ? (
                  <img src={avatarSrc} alt="" className="w-full h-full object-cover" />
                ) : (
                  <span className="text-violet-400 font-bold text-2xl sm:text-3xl">
                    {profile?.full_name?.charAt(0)?.toUpperCase() || 'S'}
                  </span>
                )}
              </div>
              <label className="absolute -bottom-2 -right-2 w-7 h-7 sm:w-8 sm:h-8 bg-violet-500 rounded-lg flex items-center justify-center cursor-pointer shadow-md hover:bg-violet-600 transition-colors">
                <Camera className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-white" />
                <input type="file" accept="image/*" onChange={handleAvatarChange} className="hidden" />
              </label>
            </div>

            {/* Nama + info — grow untuk isi sisa ruang */}
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-white text-base sm:text-lg truncate">{profile?.full_name || 'Super Admin'}</p>
              <p className="text-slate-400 text-xs sm:text-sm truncate">{profile?.email}</p>
              <p className="text-violet-400 text-xs mt-0.5">Super Administrator</p>
              <p className="text-slate-500 text-xs mt-0.5">Klik ikon kamera untuk ganti foto</p>
            </div>

            {/* Tombol — di kanan pada layar besar, full width di mobile */}
            <button
              type="submit"
              disabled={saving}
              className="flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-violet-500 hover:bg-violet-600 text-white font-semibold text-sm disabled:opacity-60 transition-colors w-full sm:w-auto flex-shrink-0"
            >
              {saving ? (
                <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />Menyimpan...</>
              ) : (
                <><Save className="w-4 h-4" />Simpan Perubahan</>
              )}
            </button>
          </div>
        </div>

        {/* 2 kolom */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Info Dasar */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
            <h2 className="font-semibold text-white border-b border-slate-800 pb-2">Informasi Dasar</h2>

            <div>
              <label className="block text-sm font-medium text-slate-400 mb-1.5">
                Nama Lengkap <span className="text-red-400">*</span>
              </label>
              <div className="relative">
                <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <input
                  value={form.full_name}
                  onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 pl-10 text-white text-sm placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-violet-500"
                  placeholder="Nama lengkap"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-400 mb-1.5">Email</label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <input
                  value={profile?.email || ''}
                  disabled
                  className="w-full bg-slate-800/50 border border-slate-700 rounded-xl px-4 py-3 pl-10 text-slate-500 text-sm cursor-not-allowed"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-400 mb-1.5">No. HP</label>
              <div className="relative">
                <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <input
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 pl-10 text-white text-sm placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-violet-500"
                  placeholder="08xxxxxxxxxx"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-400 mb-1.5">Alamat</label>
              <div className="relative">
                <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <input
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 pl-10 text-white text-sm placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-violet-500"
                  placeholder="Alamat"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-400 mb-1.5">Bio</label>
              <textarea
                value={form.bio}
                onChange={(e) => setForm({ ...form, bio: e.target.value })}
                rows={3}
                placeholder="Ceritakan sedikit tentang diri Anda..."
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white text-sm placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-violet-500 resize-none"
              />
            </div>
          </div>

          {/* Ganti Password */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
            <h2 className="font-semibold text-white border-b border-slate-800 pb-2 flex items-center gap-2">
              <Lock className="w-4 h-4 text-violet-400" />
              Ganti Password
            </h2>
            <p className="text-xs text-slate-500">Biarkan kosong jika tidak ingin mengganti password.</p>

            <div className="space-y-4">
              {[
                { key: 'new', label: 'Password Baru' },
                { key: 'confirm', label: 'Konfirmasi Password Baru' },
              ].map(({ key, label }) => (
                <div key={key}>
                  <label className="block text-sm font-medium text-slate-400 mb-1.5">{label}</label>
                  <div className="relative">
                    <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                    <input
                      type={showPw[key] ? 'text' : 'password'}
                      value={pwForm[key]}
                      onChange={(e) => setPwForm({ ...pwForm, [key]: e.target.value })}
                      className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 pl-10 pr-10 text-white text-sm placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-violet-500"
                      placeholder={label}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPw(s => ({ ...s, [key]: !s[key] }))}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300"
                    >
                      {showPw[key] ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              ))}

              <button
                type="button"
                onClick={handleChangePassword}
                disabled={savingPw || !pwForm.new || !pwForm.confirm}
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-violet-500 hover:bg-violet-600 text-white font-semibold text-sm disabled:opacity-60 transition-colors"
              >
                {savingPw ? (
                  <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />Menyimpan...</>
                ) : (
                  <><Lock className="w-4 h-4" />Ubah Password</>
                )}
              </button>
            </div>
          </div>
        </div>
      </form>
    </div>
  )
}
