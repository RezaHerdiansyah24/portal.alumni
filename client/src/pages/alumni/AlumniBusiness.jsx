import { useState, useEffect } from 'react'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../contexts/AuthContext'
import {
  Plus, Pencil, Trash2, Building2, Globe, MessageCircle,
  MapPin, X, Camera, Tag, Users, ExternalLink, CheckCircle,
  Clock, XCircle, Star
} from 'lucide-react'
import toast from 'react-hot-toast'
import axios from 'axios'
import { notifyNewBusiness } from '../../lib/notifications'

const API_URL = import.meta.env.VITE_API_URL

const CATEGORIES = ['Kuliner', 'Teknologi', 'Fashion', 'Pendidikan', 'Kesehatan', 'Properti', 'Kreatif', 'Konsultan', 'Retail', 'Jasa', 'Agribisnis', 'Umum']
const STAGES     = ['Rintisan', 'Aktif', 'Berkembang', 'Tutup']
const TEAM_SIZES = ['1 (Solo)', '2-5', '6-20', '21-50', '50+']
const PRICE_RANGES = ['Budget', 'Menengah', 'Premium']

const EMPTY = {
  name: '', tagline: '', description: '', category: 'Umum', stage: 'Aktif',
  founded_year: '', founder_name: '', team_size: '',
  city: '', province: '', country: 'Indonesia', full_address: '',
  email: '', phone: '', whatsapp: '', website_url: '',
  instagram_url: '', linkedin_url: '', tiktok_url: '',
  products_summary: '', price_range: '', achievements: '', clients_info: '',
  cover_image_id: '', logo_id: '',
}

const STATUS_BADGE = {
  pending:  { label: 'Menunggu Review', icon: Clock,        cls: 'bg-yellow-100 text-yellow-700' },
  approved: { label: 'Disetujui',       icon: CheckCircle,  cls: 'bg-green-100 text-green-700'  },
  rejected: { label: 'Ditolak',         icon: XCircle,      cls: 'bg-red-100 text-red-700'      },
}

export default function AlumniBusiness() {
  const { user, profile } = useAuth()
  const [businesses, setBusinesses] = useState([])
  const [loading, setLoading]       = useState(true)
  const [modal, setModal]           = useState(false)
  const [editing, setEditing]       = useState(null)
  const [form, setForm]             = useState(EMPTY)
  const [coverFile, setCoverFile]   = useState(null)
  const [logoFile, setLogoFile]     = useState(null)
  const [coverPreview, setCoverPreview] = useState(null)
  const [logoPreview, setLogoPreview]   = useState(null)
  const [saving, setSaving]         = useState(false)

  useEffect(() => { fetchBusinesses() }, [])

  const fetchBusinesses = async () => {
    setLoading(true)
    const { data } = await supabase
      .from('businesses')
      .select('*')
      .eq('owner_id', user.id)
      .order('created_at', { ascending: false })
    setBusinesses(data || [])
    setLoading(false)
  }

  const openModal = (item = null) => {
    setEditing(item)
    setForm(item ? { ...item } : { ...EMPTY, founder_name: profile?.full_name || '' })
    setCoverFile(null); setLogoFile(null)
    setCoverPreview(null); setLogoPreview(null)
    setModal(true)
  }

  const handleImageChange = (e, type) => {
    const file = e.target.files[0]
    if (!file) return
    if (file.size > 5 * 1024 * 1024) { toast.error('Maksimal 5MB'); return }
    if (type === 'cover') { setCoverFile(file); setCoverPreview(URL.createObjectURL(file)) }
    else                  { setLogoFile(file);  setLogoPreview(URL.createObjectURL(file))  }
  }

  const uploadImage = async (file) => {
    const fd = new FormData()
    fd.append('image', file)
    const { data } = await axios.post(`${API_URL}/upload`, fd)
    return data.imageId
  }

  const handleSave = async () => {
    if (!form.name) { toast.error('Nama bisnis wajib diisi'); return }
    setSaving(true)
    try {
      let cover_image_id = form.cover_image_id
      let logo_id        = form.logo_id
      if (coverFile) cover_image_id = await uploadImage(coverFile)
      if (logoFile)  logo_id        = await uploadImage(logoFile)

      const payload = { ...form, cover_image_id, logo_id, owner_id: user.id, status: editing?.status || 'pending' }

      if (editing) {
        const { error } = await supabase.from('businesses').update(payload).eq('id', editing.id)
        if (error) throw error
        toast.success('Bisnis berhasil diperbarui')
      } else {
        delete payload.id
        const { error } = await supabase.from('businesses').insert(payload)
        if (error) throw error
        toast.success('Bisnis berhasil didaftarkan, menunggu persetujuan admin')
        // Notifikasi ke admin
        try {
          await notifyNewBusiness({ alumniName: profile?.full_name || 'Alumni', businessName: form.name })
        } catch (_) {}
      }
      setModal(false)
      fetchBusinesses()
    } catch (err) {
      toast.error('Gagal: ' + err.message)
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id) => {
    if (!confirm('Yakin hapus bisnis ini?')) return
    await supabase.from('businesses').delete().eq('id', id)
    toast.success('Bisnis dihapus')
    fetchBusinesses()
  }

  const f = (key) => (e) => setForm(p => ({ ...p, [key]: e.target.value }))

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-dark-800">Bisnis Saya</h1>
          <p className="text-gray-500 text-sm mt-1">Daftarkan dan kelola bisnis atau usaha Anda</p>
        </div>
        <button onClick={() => openModal()} className="btn-primary flex items-center gap-1.5 text-sm">
          <Plus className="w-4 h-4" /> Daftarkan Bisnis
        </button>
      </div>

      {/* Info banner */}
      <div className="card p-4 bg-primary-50 border border-primary-100 text-sm text-primary-700 flex items-start gap-3">
        <CheckCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
        <p>Setelah mendaftar, bisnis Anda akan direview oleh admin sebelum ditampilkan di landing page portal.</p>
      </div>

      {/* List */}
      {loading ? (
        <div className="flex items-center justify-center h-48">
          <div className="animate-spin rounded-full h-8 w-8 border-4 border-primary-500 border-t-transparent" />
        </div>
      ) : businesses.length === 0 ? (
        <div className="card text-center py-16">
          <Building2 className="w-12 h-12 text-gray-200 mx-auto mb-3" />
          <p className="text-gray-400 font-medium">Belum ada bisnis terdaftar</p>
          <p className="text-gray-300 text-sm mt-1">Klik "Daftarkan Bisnis" untuk mulai</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5">
          {businesses.map(biz => {
            const st = STATUS_BADGE[biz.status] || STATUS_BADGE.pending
            const coverSrc = biz.cover_image_id ? `${API_URL}/uploads/${biz.cover_image_id}` : null
            const logoSrc  = biz.logo_id        ? `${API_URL}/uploads/${biz.logo_id}`        : null
            return (
              <div key={biz.id} className="card overflow-hidden">
                {/* Cover */}
                <div className="h-36 bg-gray-100 relative">
                  {coverSrc
                    ? <img src={coverSrc} alt="" className="w-full h-full object-cover" />
                    : <div className="w-full h-full flex items-center justify-center"><Building2 className="w-10 h-10 text-gray-300" /></div>
                  }
                  {logoSrc && (
                    <div className="absolute bottom-2 left-3 w-10 h-10 rounded-xl border-2 border-white bg-white overflow-hidden shadow">
                      <img src={logoSrc} alt="" className="w-full h-full object-cover" />
                    </div>
                  )}
                  {biz.is_featured && (
                    <div className="absolute top-2 right-2 flex items-center gap-1 bg-yellow-400 text-yellow-900 text-xs font-bold px-2 py-0.5 rounded-full">
                      <Star className="w-3 h-3" /> Featured
                    </div>
                  )}
                </div>

                <div className="p-4">
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div>
                      <h3 className="font-bold text-dark-800">{biz.name}</h3>
                      {biz.tagline && <p className="text-gray-400 text-xs mt-0.5">{biz.tagline}</p>}
                    </div>
                    <span className={`flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-full flex-shrink-0 ${st.cls}`}>
                      <st.icon className="w-3 h-3" /> {st.label}
                    </span>
                  </div>

                  <div className="flex items-center gap-3 text-xs text-gray-400 mb-3 flex-wrap">
                    <span className="bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full font-medium">{biz.category}</span>
                    {(biz.city || biz.province) && (
                      <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{[biz.city, biz.province].filter(Boolean).join(', ')}</span>
                    )}
                    {biz.founded_year && <span>Est. {biz.founded_year}</span>}
                  </div>

                  {biz.description && (
                    <p className="text-gray-500 text-sm line-clamp-2 mb-4">{biz.description}</p>
                  )}

                  <div className="flex items-center gap-2">
                    {biz.website_url && (
                      <a href={biz.website_url.startsWith('http') ? biz.website_url : `https://${biz.website_url}`}
                        target="_blank" rel="noopener noreferrer"
                        className="flex items-center gap-1 text-xs text-primary-500 hover:underline">
                        <Globe className="w-3.5 h-3.5" /> Website
                      </a>
                    )}
                    <div className="flex gap-2 ml-auto">
                      <button onClick={() => openModal(biz)} className="p-2 rounded-lg text-blue-500 hover:bg-blue-50">
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button onClick={() => handleDelete(biz.id)} className="p-2 rounded-lg text-red-500 hover:bg-red-50">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Modal */}
      {modal && (
        <div  style={{ padding: "20px"}} className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div style={{ scrollbarWidth: 'none' }}
            className="bg-white rounded-t-3xl sm:rounded-2xl shadow-2xl w-full sm:max-w-2xl max-h-[95vh] overflow-y-auto flex flex-col">
            {/* Header */}
            <div style={{ background: "#eeeeee"}} className="flex items-center justify-between px-5 py-4 sm:px-7 border-b border-gray-100 sticky top-0 bg-white z-10 rounded-t-3xl sm:rounded-t-2xl">
              <div>
                <h2 className="font-bold text-gray-900">{editing ? 'Edit Bisnis' : 'Daftarkan Bisnis'}</h2>
                <p className="text-xs text-gray-400 mt-0.5">Isi informasi bisnis selengkap mungkin</p>
              </div>
              <button onClick={() => setModal(false)} className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center">
                <X className="w-4 h-4 text-gray-500" />
              </button>
            </div>

            <div className="px-5 py-5 sm:px-7 space-y-6 flex-1">

              {/* Foto Cover & Logo */}
              <div>
                <h3 className="text-sm font-semibold text-dark-800 mb-3 flex items-center gap-2">
                  <Camera className="w-4 h-4 text-primary-500" /> Foto & Logo
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Cover */}
                  <div>
                    <label className="label">Foto Cover / Banner</label>
                    <div className="mt-1 relative h-28 bg-gray-100 rounded-xl overflow-hidden border-2 border-dashed border-gray-200 hover:border-primary-300 transition-colors">
                      {(coverPreview || form.cover_image_id) ? (
                        <img src={coverPreview || `${API_URL}/uploads/${form.cover_image_id}`}
                          alt="" className="w-full h-full object-cover" />
                      ) : (
                        <div className="flex flex-col items-center justify-center h-full gap-1">
                          <Camera className="w-7 h-7 text-gray-300" />
                          <p className="text-xs text-gray-400">Upload cover</p>
                        </div>
                      )}
                      <label className="absolute inset-0 cursor-pointer">
                        <input type="file" accept="image/*" onChange={e => handleImageChange(e, 'cover')} className="hidden" />
                      </label>
                    </div>
                  </div>
                  {/* Logo */}
                  <div>
                    <label className="label">Logo Bisnis</label>
                    <div className="mt-1 relative h-28 bg-gray-100 rounded-xl overflow-hidden border-2 border-dashed border-gray-200 hover:border-primary-300 transition-colors">
                      {(logoPreview || form.logo_id) ? (
                        <img src={logoPreview || `${API_URL}/uploads/${form.logo_id}`}
                          alt="" className="w-full h-full object-contain p-2" />
                      ) : (
                        <div className="flex flex-col items-center justify-center h-full gap-1">
                          <Building2 className="w-7 h-7 text-gray-300" />
                          <p className="text-xs text-gray-400">Upload logo</p>
                        </div>
                      )}
                      <label className="absolute inset-0 cursor-pointer">
                        <input type="file" accept="image/*" onChange={e => handleImageChange(e, 'logo')} className="hidden" />
                      </label>
                    </div>
                  </div>
                </div>
              </div>

              {/* Identitas Bisnis */}
              <div>
                <h3 className="text-sm font-semibold text-dark-800 mb-3 flex items-center gap-2">
                  <Building2 className="w-4 h-4 text-primary-500" /> Identitas Bisnis
                </h3>
                <div className="space-y-4">
                  <div>
                    <label className="label">Nama Bisnis <span className="text-red-500">*</span></label>
                    <input value={form.name} onChange={f('name')} className="input-field" placeholder="Nama bisnis atau merek Anda" />
                  </div>
                  <div>
                    <label className="label">Tagline / Slogan</label>
                    <input value={form.tagline} onChange={f('tagline')} className="input-field" placeholder="Slogan singkat yang menggambarkan bisnis Anda" />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="label">Kategori</label>
                      <select value={form.category} onChange={f('category')} className="input-field">
                        {CATEGORIES.map(c => <option key={c}>{c}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="label">Tahap Bisnis</label>
                      <select value={form.stage} onChange={f('stage')} className="input-field">
                        {STAGES.map(s => <option key={s}>{s}</option>)}
                      </select>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="label">Tahun Berdiri</label>
                      <input type="number" value={form.founded_year} onChange={f('founded_year')}
                        className="input-field" placeholder="2020" min="1980" max={new Date().getFullYear()} />
                    </div>
                    <div>
                      <label className="label">Kisaran Harga</label>
                      <select value={form.price_range} onChange={f('price_range')} className="input-field">
                        <option value="">-- Pilih --</option>
                        {PRICE_RANGES.map(p => <option key={p}>{p}</option>)}
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="label">Deskripsi Bisnis</label>
                    <textarea value={form.description} onChange={f('description')} rows={4}
                      className="input-field resize-none"
                      placeholder="Ceritakan secara lengkap tentang bisnis Anda, produk/layanan yang ditawarkan, keunggulan, dan visi misi..." />
                  </div>
                </div>
              </div>

              {/* Pendiri & Tim */}
              <div>
                <h3 className="text-sm font-semibold text-dark-800 mb-3 flex items-center gap-2">
                  <Users className="w-4 h-4 text-primary-500" /> Pendiri & Tim
                </h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="label">Nama Founder</label>
                    <input value={form.founder_name} onChange={f('founder_name')} className="input-field" placeholder="Nama pendiri bisnis" />
                  </div>
                  <div>
                    <label className="label">Ukuran Tim</label>
                    <select value={form.team_size} onChange={f('team_size')} className="input-field">
                      <option value="">-- Pilih --</option>
                      {TEAM_SIZES.map(t => <option key={t}>{t}</option>)}
                    </select>
                  </div>
                </div>
              </div>

              {/* Lokasi */}
              <div>
                <h3 className="text-sm font-semibold text-dark-800 mb-3 flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-primary-500" /> Lokasi
                </h3>
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="label">Kota</label>
                      <input value={form.city} onChange={f('city')} className="input-field" placeholder="Jakarta" />
                    </div>
                    <div>
                      <label className="label">Provinsi</label>
                      <input value={form.province} onChange={f('province')} className="input-field" placeholder="DKI Jakarta" />
                    </div>
                  </div>
                  <div>
                    <label className="label">Alamat Lengkap</label>
                    <textarea value={form.full_address} onChange={f('full_address')} rows={2}
                      className="input-field resize-none" placeholder="Jl. Contoh No. 1, Kelurahan, Kecamatan..." />
                  </div>
                </div>
              </div>

              {/* Kontak */}
              <div>
                <h3 className="text-sm font-semibold text-dark-800 mb-3 flex items-center gap-2">
                  <MessageCircle className="w-4 h-4 text-primary-500" /> Kontak
                </h3>
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="label">Email Bisnis</label>
                      <input type="email" value={form.email} onChange={f('email')} className="input-field" placeholder="bisnis@email.com" />
                    </div>
                    <div>
                      <label className="label">No. Telepon</label>
                      <input value={form.phone} onChange={f('phone')} className="input-field" placeholder="021-xxxxxxxx" />
                    </div>
                  </div>
                  <div>
                    <label className="label">WhatsApp (untuk tombol Kontak Alumni)</label>
                    <input value={form.whatsapp} onChange={f('whatsapp')} className="input-field" placeholder="628xxxxxxxxxx (format internasional)" />
                  </div>
                </div>
              </div>

              {/* Online Presence */}
              <div>
                <h3 className="text-sm font-semibold text-dark-800 mb-3 flex items-center gap-2">
                  <Globe className="w-4 h-4 text-primary-500" /> Online & Media Sosial
                </h3>
                <div className="space-y-4">
                  <div>
                    <label className="label">Website</label>
                    <input value={form.website_url} onChange={f('website_url')} className="input-field" placeholder="https://bisnis.com" />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="label">Instagram</label>
                      <input value={form.instagram_url} onChange={f('instagram_url')} className="input-field" placeholder="@username" />
                    </div>
                    <div>
                      <label className="label">LinkedIn</label>
                      <input value={form.linkedin_url} onChange={f('linkedin_url')} className="input-field" placeholder="URL profil" />
                    </div>
                    <div>
                      <label className="label">TikTok</label>
                      <input value={form.tiktok_url} onChange={f('tiktok_url')} className="input-field" placeholder="@username" />
                    </div>
                  </div>
                </div>
              </div>

              {/* Produk & Portofolio */}
              <div>
                <h3 className="text-sm font-semibold text-dark-800 mb-3 flex items-center gap-2">
                  <Tag className="w-4 h-4 text-primary-500" /> Produk, Layanan & Portofolio
                </h3>
                <div className="space-y-4">
                  <div>
                    <label className="label">Ringkasan Produk / Layanan</label>
                    <textarea value={form.products_summary} onChange={f('products_summary')} rows={3}
                      className="input-field resize-none"
                      placeholder="Sebutkan produk atau layanan utama yang Anda tawarkan..." />
                  </div>
                  <div>
                    <label className="label">Pencapaian & Penghargaan</label>
                    <textarea value={form.achievements} onChange={f('achievements')} rows={3}
                      className="input-field resize-none"
                      placeholder="Penghargaan, sertifikasi, atau pencapaian bisnis yang pernah diraih..." />
                  </div>
                  <div>
                    <label className="label">Klien & Partner</label>
                    <textarea value={form.clients_info} onChange={f('clients_info')} rows={2}
                      className="input-field resize-none"
                      placeholder="Klien atau partner bisnis yang pernah bekerja sama..." />
                  </div>
                </div>
              </div>

            </div>

            {/* Footer */}
            <div className="flex gap-3 px-5 py-4 sm:px-7 border-t border-gray-100 bg-gray-50/50 rounded-b-3xl sm:rounded-b-2xl sticky bottom-0">
              <button onClick={() => setModal(false)} className="btn-secondary flex-1">Batal</button>
              <button onClick={handleSave} disabled={saving}
                className="btn-primary flex-1 disabled:opacity-60 flex items-center justify-center gap-2">
                {saving && <div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />}
                {saving ? 'Menyimpan...' : editing ? 'Simpan Perubahan' : 'Daftarkan Bisnis'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
