import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../contexts/AuthContext'
import { Plus, Pencil, Trash2, Newspaper, Search, X, ExternalLink } from 'lucide-react'
import { Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import axios from 'axios'

const API_URL = import.meta.env.VITE_API_URL

const EMPTY = { title: '', excerpt: '', content: '', category: 'Berita', status: 'published', image_id: '' }

export default function AdminNews() {
  const { user } = useAuth()
  const [news, setNews] = useState([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(EMPTY)
  const [imageFile, setImageFile] = useState(null)
  const [saving, setSaving] = useState(false)

  useEffect(() => { fetchNews() }, [])

  const fetchNews = async () => {
    setLoading(true)
    const { data } = await supabase.from('news').select('*').order('created_at', { ascending: false })
    setNews(data || [])
    setLoading(false)
  }

  const openModal = (item = null) => {
    setEditing(item)
    setForm(item ? { ...item } : EMPTY)
    setImageFile(null)
    setModal(true)
  }

  const handleSave = async () => {
    if (!form.title) { toast.error('Judul wajib diisi'); return }
    setSaving(true)
    try {
      let imageId = form.image_id
      if (imageFile) {
        const fd = new FormData()
        fd.append('image', imageFile)
        const { data: res } = await axios.post(`${API_URL}/upload`, fd)
        imageId = res.imageId
      }
      const payload = { ...form, image_id: imageId }
      if (editing) {
        const { error } = await supabase.from('news').update(payload).eq('id', editing.id)
        if (error) throw error
      } else {
        delete payload.id
        const { error } = await supabase.from('news').insert({ ...payload, created_by: user?.id })
        if (error) throw error
        // Notifikasi ke semua alumni hanya saat berita baru published
        if (form.status === 'published') {
          try {
            const { notifyNewNews } = await import('../../lib/notifications')
            await notifyNewNews({ newsTitle: form.title })
          } catch (_) {}
        }
      }
      toast.success(`Berita berhasil ${editing ? 'diperbarui' : 'ditambahkan'}`)
      setModal(false)
      fetchNews()
    } catch (err) {
      toast.error('Gagal: ' + err.message)
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id) => {
    if (!confirm('Yakin hapus berita ini?')) return
    const { error } = await supabase.from('news').delete().eq('id', id)
    if (error) toast.error('Gagal menghapus')
    else { toast.success('Berhasil dihapus'); fetchNews() }
  }

  const filtered = news.filter(n => n.title?.toLowerCase().includes(search.toLowerCase()))

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-dark-800">Kelola Berita</h1>
          <p className="text-gray-500 text-sm mt-1">{news.length} berita</p>
        </div>
        <div className="flex items-center gap-2 self-start sm:self-auto">
          <Link to="/berita" target="_blank" className="btn-secondary flex items-center gap-1.5 text-sm py-2 px-3">
            <ExternalLink className="w-4 h-4" /><span className="hidden sm:inline">Halaman Publik</span>
          </Link>
          <button onClick={() => openModal()} className="btn-primary flex items-center gap-1.5 text-sm">
            <Plus className="w-4 h-4" /> Tambah Berita
          </button>
        </div>
      </div>

      <div className="card p-4">
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Cari berita..." className="input-field pl-10" />
        </div>
      </div>

      <div className="card overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center h-48">
            <div className="animate-spin rounded-full h-8 w-8 border-4 border-primary-500 border-t-transparent"></div>
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-14">
            <Newspaper className="w-12 h-12 text-gray-200 mx-auto mb-3" />
            <p className="text-gray-400">Belum ada berita</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-50">
            {filtered.map((item) => (
              <div key={item.id} className="p-4 hover:bg-gray-50">
                {/* Row utama: thumbnail + info */}
                <div className="flex items-start gap-3">
                  <div className="w-14 h-14 bg-gray-100 rounded-xl overflow-hidden flex-shrink-0 flex items-center justify-center">
                    {item.image_id
                      ? <img src={`${API_URL}/uploads/${item.image_id}`} alt="" className="w-full h-full object-cover" />
                      : <Newspaper className="w-6 h-6 text-gray-300" />
                    }
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-dark-800 text-sm leading-snug line-clamp-2">{item.title}</p>
                    <p className="text-gray-400 text-xs mt-0.5">{item.category} · {new Date(item.created_at).toLocaleDateString('id-ID')}</p>
                  </div>
                </div>
                {/* Row bawah: status + actions */}
                <div className="flex items-center gap-2 mt-3 pl-[68px]">
                  <span className={`badge text-xs ${item.status === 'published' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                    {item.status === 'published' ? 'Published' : 'Draft'}
                  </span>
                  <div className="flex gap-1 ml-auto">
                    <button onClick={() => openModal(item)} className="p-1.5 rounded-lg text-blue-500 hover:bg-blue-50">
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button onClick={() => handleDelete(item.id)} className="p-1.5 rounded-lg text-red-500 hover:bg-red-50">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modal */}
      {modal && (
        <div style={{ padding: "20px"}} className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center p-0 sm:p-6">
          <div style={{ scrollbarWidth: "none"}} className="bg-white rounded-t-3xl sm:rounded-2xl shadow-2xl w-full sm:max-w-2xl max-h-[94vh] sm:max-h-[88vh] overflow-y-auto flex flex-col">
            {/* Header */}
            <div style={{ background: "#eeeeee"}} className="flex items-center justify-between px-5 py-4 sm:px-7 sm:py-5 border-b border-gray-100 sticky top-0 bg-white/95 backdrop-blur-sm z-10 rounded-t-3xl sm:rounded-t-2xl">
              <div>
                <h2 className="text-base sm:text-lg font-bold text-gray-900">{editing ? 'Edit Berita' : 'Tambah Berita'}</h2>
                <p className="text-xs text-gray-400 mt-0.5">{editing ? 'Perbarui informasi berita' : 'Isi detail berita baru'}</p>
              </div>
              <button onClick={() => setModal(false)} className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-colors">
                <X className="w-4 h-4 text-gray-500" />
              </button>
            </div>

            {/* Body */}
            <div className="px-5 py-5 sm:px-7 sm:py-6 space-y-5 flex-1">
              <div>
                <label className="label">Judul <span className="text-red-500">*</span></label>
                <input value={form.title} onChange={(e) => setForm({...form, title: e.target.value})} className="input-field" placeholder="Judul berita..." />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="label">Kategori</label>
                  <select value={form.category} onChange={(e) => setForm({...form, category: e.target.value})} className="input-field">
                    <option>Berita</option><option>Kegiatan</option><option>Pengumuman</option><option>Prestasi</option>
                  </select>
                </div>
                <div>
                  <label className="label">Status</label>
                  <select value={form.status} onChange={(e) => setForm({...form, status: e.target.value})} className="input-field">
                    <option value="published">Published</option>
                    <option value="draft">Draft</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="label">Ringkasan</label>
                <textarea value={form.excerpt} onChange={(e) => setForm({...form, excerpt: e.target.value})} rows={2} className="input-field resize-none" placeholder="Ringkasan singkat berita..." />
              </div>
              <div>
                <label className="label">Konten</label>
                <textarea value={form.content} onChange={(e) => setForm({...form, content: e.target.value})} rows={5} className="input-field resize-none" placeholder="Tulis konten lengkap berita..." />
              </div>
              <div>
                <label className="label">Gambar</label>
                <div className="mt-1 border-2 border-dashed border-gray-200 hover:border-primary-300 rounded-xl p-4 transition-colors">
                  <input type="file" accept="image/*" onChange={(e) => setImageFile(e.target.files[0])} className="w-full text-sm text-gray-500 file:mr-3 file:py-1.5 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-primary-50 file:text-primary-600 hover:file:bg-primary-100 cursor-pointer" />
                  {!imageFile && <p className="text-xs text-gray-400 mt-1.5">PNG, JPG, WEBP maks. 5MB</p>}
                  {imageFile && <p className="text-xs text-primary-600 mt-1.5 font-medium">✓ {imageFile.name}</p>}
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="flex gap-3 px-5 py-4 sm:px-7 sm:py-5 border-t border-gray-100 bg-gray-50/50 rounded-b-3xl sm:rounded-b-2xl">
              <button onClick={() => setModal(false)} className="btn-secondary flex-1">Batal</button>
              <button onClick={handleSave} disabled={saving} className="btn-primary flex-1 disabled:opacity-60 flex items-center justify-center gap-2">
                {saving && <div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />}
                {saving ? 'Menyimpan...' : 'Simpan'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
