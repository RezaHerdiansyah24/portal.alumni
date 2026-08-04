import { useState, useEffect } from 'react'
import { useAuth } from '../../contexts/AuthContext'
import { usePortalSettings } from '../../contexts/PortalSettingsContext'
import { User, Phone, BookOpen, Calendar, MapPin, Briefcase, Save, Camera, School } from 'lucide-react'
import toast from 'react-hot-toast'
import axios from 'axios'

const API_URL = import.meta.env.VITE_API_URL

export default function AlumniProfile() {
  const { profile, updateProfile } = useAuth()
  const { units, institutionName } = usePortalSettings()
  const [form, setForm] = useState({
    full_name: '',
    phone: '',
    major: '',
    graduation_year: '',
    address: '',
    current_job: '',
    current_company: '',
    bio: '',
  })
  const [selectedUnits, setSelectedUnits] = useState([])
  const [avatarFile, setAvatarFile] = useState(null)
  const [avatarPreview, setAvatarPreview] = useState(null)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (profile) {
      setForm({
        full_name: profile.full_name || '',
        phone: profile.phone || '',
        major: profile.major || '',
        graduation_year: profile.graduation_year || '',
        address: profile.address || '',
        current_job: profile.current_job || '',
        current_company: profile.current_company || '',
        bio: profile.bio || '',
      })
      setSelectedUnits(profile.units || [])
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
      await updateProfile({ ...form, avatar_url: avatarUrl, units: selectedUnits })
      toast.success('Profil berhasil diperbarui')
      setAvatarFile(null)
    } catch (err) {
      toast.error('Gagal memperbarui profil: ' + err.message)
    } finally {
      setSaving(false)
    }
  }

  const avatarSrc = avatarPreview || (profile?.avatar_url ? `${API_URL}/uploads/${profile.avatar_url}` : null)

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-dark-800">Profil Saya</h1>
        <p className="text-gray-500 text-sm mt-1">Perbarui informasi profil Anda</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Avatar + Info singkat */}
        <div className="card p-4 sm:p-6">
          <div className="flex flex-wrap items-center gap-4">
            {/* Avatar */}
            <div className="relative flex-shrink-0">
              <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-primary-100 overflow-hidden flex items-center justify-center">
                {avatarSrc ? (
                  <img src={avatarSrc} alt="" className="w-full h-full object-cover" />
                ) : (
                  <span className="text-primary-600 font-bold text-2xl sm:text-3xl">
                    {profile?.full_name?.charAt(0)?.toUpperCase()}
                  </span>
                )}
              </div>
              <label className="absolute -bottom-2 -right-2 w-7 h-7 sm:w-8 sm:h-8 bg-primary-500 rounded-lg flex items-center justify-center cursor-pointer shadow-md hover:bg-primary-600 transition-colors">
                <Camera className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-white" />
                <input type="file" accept="image/*" onChange={handleAvatarChange} className="hidden" />
              </label>
            </div>

            {/* Nama + email — grow untuk isi sisa ruang */}
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-dark-800 text-base sm:text-lg truncate">{profile?.full_name}</p>
              <p className="text-gray-400 text-xs sm:text-sm truncate">{profile?.email}</p>
              <p className="text-gray-400 text-xs mt-0.5">Klik ikon kamera untuk ganti foto</p>
            </div>

            {/* Tombol — di kanan pada layar besar, full width di mobile */}
            <button
              type="submit"
              disabled={saving}
              className="btn-primary flex items-center justify-center gap-2 disabled:opacity-60 w-full sm:w-auto flex-shrink-0"
            >
              {saving ? (
                <><div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />Menyimpan...</>
              ) : (
                <><Save className="w-4 h-4" />Simpan Perubahan</>
              )}
            </button>
          </div>
        </div>

        {/* 2 kolom utama */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Kolom kiri */}
          <div className="space-y-6">
            {/* Info Dasar */}
            <div className="card p-6 space-y-4">
              <h2 className="font-semibold text-dark-800 border-b pb-2">Informasi Dasar</h2>
              <div>
                <label className="label">Nama Lengkap <span className="text-red-500">*</span></label>
                <div className="relative">
                  <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input value={form.full_name} onChange={(e) => setForm({...form, full_name: e.target.value})} className="input-field pl-10" />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="label">No. HP</label>
                  <div className="relative">
                    <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input value={form.phone} onChange={(e) => setForm({...form, phone: e.target.value})} className="input-field pl-10" />
                  </div>
                </div>
                <div>
                  <label className="label">Alamat</label>
                  <div className="relative">
                    <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input value={form.address} onChange={(e) => setForm({...form, address: e.target.value})} className="input-field pl-10" />
                  </div>
                </div>
              </div>
              <div>
                <label className="label">Bio</label>
                <textarea value={form.bio} onChange={(e) => setForm({...form, bio: e.target.value})} rows={4} placeholder="Ceritakan sedikit tentang diri Anda..." className="input-field resize-none" />
              </div>
            </div>

            {/* Unit Al-Izhar */}
            <div className="card p-6 space-y-4">
              <h2 className="font-semibold text-dark-800 border-b pb-2 flex items-center gap-2">
                <School className="w-4 h-4 text-primary-500" />
                Unit {institutionName}
              </h2>
              <div>
                <label className="label">
                  Alumni unit mana saja? (bisa lebih dari satu)
                  {profile?.units?.length > 0 && (
                    <span className="ml-2 text-xs text-gray-400 font-normal">— tidak dapat diubah</span>
                  )}
                </label>
                <div className="grid grid-cols-3 sm:grid-cols-5 gap-2 mt-1">
                  {units.map((unit) => {
                    const sel = selectedUnits.includes(unit.short_name)
                    const isLocked = profile?.units?.length > 0
                    return (
                      <button key={unit.short_name} type="button"
                        disabled={isLocked}
                        onClick={() => !isLocked && setSelectedUnits(prev => prev.includes(unit.short_name) ? prev.filter(u => u !== unit.short_name) : [...prev, unit.short_name])}
                        className={`py-2.5 rounded-xl text-xs sm:text-sm font-semibold border-2 transition-all ${sel ? 'bg-primary-500 border-primary-500 text-white' : 'bg-white border-gray-200 text-gray-600'} ${isLocked ? 'opacity-70 cursor-not-allowed' : 'hover:border-primary-300'}`}>
                        {unit.short_name}
                      </button>
                    )
                  })}
                </div>
                {selectedUnits.length > 0 && (
                  <p className="text-xs text-primary-600 mt-2 font-medium leading-relaxed">
                    Dipilih: {selectedUnits.map(k => units.find(u => u.short_name === k)?.full_name || k).join(', ')}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Kolom kanan */}
          <div className="space-y-6">
            {/* Pendidikan */}
            <div className="card p-6 space-y-4">
              <h2 className="font-semibold text-dark-800 border-b pb-2">Pendidikan</h2>
              <div>
                <label className="label">Program Studi / Jurusan</label>
                <div className="relative">
                  <BookOpen className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input value={form.major} onChange={(e) => setForm({...form, major: e.target.value})} placeholder="IPA / IPS / Teknik Informatika" className="input-field pl-10" />
                </div>
              </div>
              <div>
                <label className="label">
                  Tahun Lulus
                  {profile?.graduation_year && (
                    <span className="ml-2 text-xs text-gray-400 font-normal">— tidak dapat diubah</span>
                  )}
                </label>
                <div className="relative">
                  <Calendar className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type="number"
                    value={form.graduation_year}
                    onChange={(e) => !profile?.graduation_year && setForm({...form, graduation_year: e.target.value})}
                    disabled={!!profile?.graduation_year}
                    className={`input-field pl-10 ${profile?.graduation_year ? 'opacity-70 cursor-not-allowed bg-gray-50' : ''}`}
                    min="1990"
                    max={new Date().getFullYear()}
                    placeholder="2020"
                  />
                </div>
              </div>
            </div>

            {/* Karir */}
            <div className="card p-6 space-y-4">
              <h2 className="font-semibold text-dark-800 border-b pb-2">Karir Saat Ini</h2>
              <div>
                <label className="label">Jabatan / Posisi</label>
                <div className="relative">
                  <Briefcase className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input value={form.current_job} onChange={(e) => setForm({...form, current_job: e.target.value})} placeholder="Software Engineer" className="input-field pl-10" />
                </div>
              </div>
              <div>
                <label className="label">Perusahaan / Instansi</label>
                <div className="relative">
                  <Briefcase className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input value={form.current_company} onChange={(e) => setForm({...form, current_company: e.target.value})} placeholder="PT. ABC" className="input-field pl-10" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </form>
    </div>
  )
}
