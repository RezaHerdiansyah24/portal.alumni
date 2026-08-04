import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../contexts/AuthContext'
import {
  Images, Plus, Trash2, X, ExternalLink, Search,
  Star, StarOff, Upload, Edit3, Check
} from 'lucide-react'
import { Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import axios from 'axios'

const API_URL = import.meta.env.VITE_API_URL

const UNITS = ['KB', 'TK', 'SD', 'SMP', 'SMA', 'Umum']

const UNIT_COLORS = {
  KB:   'bg-pink-100 text-pink-700 border-pink-200',
  TK:   'bg-purple-100 text-purple-700 border-purple-200',
  SD:   'bg-blue-100 text-blue-700 border-blue-200',
  SMP:  'bg-green-100 text-green-700 border-green-200',
  SMA:  'bg-primary-100 text-primary-700 border-primary-200',
  Umum: 'bg-gray-100 text-gray-700 border-gray-200',
}

const EMPTY = { title: '', description: '', unit: 'Umum', is_featured: false }

export default function AdminGallery() {
  const { user } = useAuth()
  const [items, setItems]       = useState([])
  const [loading, setLoading]   = useState(true)
  const [modal, setModal]       = useState(false)
  const [editing, setEditing]   = useState(null)
  const [form, setForm]         = useState(EMPTY)
  const [imageFile, setImageFile] = useState(null)
  const [imagePreview, setImagePreview] = useState(null)
  const [saving, setSaving]     = useState(false)
  const [search, setSearch]     = useState('')
  const [filterUnit, setFilterUnit] = useState('Semua')

  useEffect(() => { fetchItems() }, [])

  const fetchItems = async () => {
    setLoading(true)
    const { data } = await supabase
      .from('galleries')
      .select('*')
      .order('sort_order')
      .order('created_at', { ascending: false })
    setItems(data || [])
    setLoading(false)
  }

  const openCreate = () => {
    setEditing(null)
    setForm(EMPTY)
    setImageFile(null)
    setImagePreview(null)
    setModal(true)
  }

  const openEdit = (item) => {
    setEditing(item)
    setForm({ title: item.title, description: item.description || '', unit: item.unit, is_featured: item.is_featured })
    setImageFile(null)
    setImagePreview(null)
    setModal(true)
  }

  const handleImageChange = (e) => {
    const file = e.target.files[0]
    if (!file) return
    setImageFile(file)
    setImagePreview(URL.createObjectURL(file))
  }

  const handleSave = async () => {
    if (!form.title) { toast.error('Judul wajib diisi'); return }
    if (!editing && !imageFile) { toast.error('Gambar wajib dipilih'); return }
    setSaving(true)
    try {
      let imageId = editing?.image_id || ''
      if (imageFile) {
        const fd = new FormData()
        fd.append('image', imageFile)
        const { data: res } = await axios.post(`${API_URL}/upload`, fd)
        imageId = res.imageId
      }

      const payload = {
        title:       form.title,
        description: form.description,
        unit:        form.unit,
        is_featured: form.is_featured,
        image_id:    imageId,
      }

      if (editing) {
        const { error } = await supabase.from('galleries').update({ ...payload, updated_at: new Date().toISOString() }).eq('id', editing.id)
        if (error) throw error
        toast.success('Foto berhasil diperbarui')
      } else {
        const { error } = await supabase.from('galleries').insert({ ...payload, created_by: user?.id })
        if (error) throw error
        toast.success('Foto berhasil ditambahkan')
      }

      setModal(false)
      fetchItems()
    } catch (err) {
      toast.error('Gagal: ' + err.message)
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id) => {
    if (!confirm('Yakin hapus foto ini?')) return
    const { error } = await supabase.from('galleries').delete().eq('id', id)
    if (error) toast.error('Gagal menghapus')
    else { toast.success('Foto dihapus'); fetchItems() }
  }

  const toggleFeatured = async (item) => {
    const newVal = !item.is_featured
    await supabase.from('galleries').update({ is_featured: newVal }).eq('id', item.id)
    setItems(prev => prev.map(i => i.id === item.id ? { ...i, is_featured: newVal } : i))
    toast.success(newVal ? 'Ditandai sebagai pilihan' : 'Dihapus dari pilihan')
  }

  const filtered = items.filter(item => {
    const matchUnit   = filterUnit === 'Semua' || item.unit === filterUnit
    const matchSearch = !search.trim() || item.title?.toLowerCase().includes(search.toLowerCase())
    return matchUnit && matchSearch
  })

  const unitCounts = ['Semua', ...UNITS].reduce((acc, u) => {
    acc[u] = u === 'Semua' ? items.length : items.filter(i => i.unit === u).length
    return acc
  }, {})

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-dark-800">Kelola Galeri</h1>
          <p className="text-gray-500 text-sm mt-1">{items.length} foto tersimpan</p>
        </div>
        <div className="flex items-center gap-2 self-start sm:self-auto">
          <Link to="/galeri" target="_blank" className="btn-secondary flex items-center gap-1.5 text-sm py-2 px-3">
            <ExternalLink className="w-4 h-4" /><span className="hidden sm:inline">Halaman Publik</span>
          </Link>
          <button onClick={openCreate} className="btn-primary flex items-center gap-1.5 text-sm">
            <Plus className="w-4 h-4" /> Tambah Foto
          </button>
        </div>
      </div>

      {/* Search + Filter Unit */}
      <div className="card p-4 space-y-3">
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Cari foto..."
            className="input-field pl-10"
          />
        </div>
        <div className="flex gap-2 flex-wrap">
          {['Semua', ...UNITS].map(u => (
            <button
              key={u}
              onClick={() => setFilterUnit(u)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all whitespace-nowrap ${
                filterUnit === u
                  ? 'bg-primary-500 text-white shadow-sm'
                  : 'bg-gray-100 text-gray-600 hover:bg-primary-50 hover:text-primary-600'
              }`}
            >
              {u}
              <span className={`ml-1.5 px-1.5 py-0.5 rounded-full text-xs ${filterUnit === u ? 'bg-white/20' : 'bg-gray-200'}`}>
                {unitCounts[u] || 0}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Grid */}
      {loading ? (
        <div className="flex items-center justify-center h-48">
          <div className="animate-spin rounded-full h-8 w-8 border-4 border-primary-500 border-t-transparent" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="card p-14 text-center">
          <Images className="w-14 h-14 text-gray-200 mx-auto mb-4" />
          <h3 className="font-semibold text-dark-800 mb-1">Belum ada foto</h3>
          <p className="text-gray-400 text-sm mb-5">Tambahkan foto kegiatan untuk ditampilkan di galeri</p>
          <button onClick={openCreate} className="btn-primary mx-auto flex items-center gap-2">
            <Plus className="w-4 h-4" /> Tambah Foto Pertama
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
          {filtered.map(item => (
            <div key={item.id} className="group relative bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-sm hover:shadow-md transition-all">
              {/* Image */}
              <div className="aspect-square bg-gray-100 overflow-hidden">
                <img
                  src={`${API_URL}/uploads/${item.image_id}`}
                  alt={item.title}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  loading="lazy"
                />
              </div>

              {/* Info */}
              <div className="p-3">
                <p className="font-medium text-dark-800 text-xs leading-snug line-clamp-1 mb-1">{item.title}</p>
                <div className="flex items-center justify-between gap-1">
                  <span className={`px-1.5 py-0.5 rounded-full text-xs font-semibold border ${UNIT_COLORS[item.unit] || UNIT_COLORS.Umum}`}>
                    {item.unit}
                  </span>
                  {item.is_featured && (
                    <span className="text-yellow-500 text-xs font-bold flex items-center gap-0.5">
                      <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" /> Pilihan
                    </span>
                  )}
                </div>
              </div>

              {/* Action overlay */}
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-all duration-300 rounded-2xl" />
              <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-all duration-200 transform translate-y-1 group-hover:translate-y-0">
                <button
                  onClick={() => toggleFeatured(item)}
                  title={item.is_featured ? 'Hapus dari pilihan' : 'Tandai pilihan'}
                  className="w-8 h-8 bg-white rounded-full flex items-center justify-center shadow-md hover:bg-yellow-50 transition-colors"
                >
                  {item.is_featured
                    ? <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                    : <StarOff className="w-4 h-4 text-gray-400" />
                  }
                </button>
                <button
                  onClick={() => openEdit(item)}
                  className="w-8 h-8 bg-white rounded-full flex items-center justify-center shadow-md hover:bg-blue-50 transition-colors"
                >
                  <Edit3 className="w-4 h-4 text-blue-500" />
                </button>
                <button
                  onClick={() => handleDelete(item.id)}
                  className="w-8 h-8 bg-white rounded-full flex items-center justify-center shadow-md hover:bg-red-50 transition-colors"
                >
                  <Trash2 className="w-4 h-4 text-red-500" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {modal && (
        <div style={{ padding: '20px' }} className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center p-0 sm:p-6">
          <div style={{ scrollbarWidth: 'none' }} className="bg-white rounded-t-3xl sm:rounded-2xl shadow-2xl w-full sm:max-w-lg max-h-[94vh] overflow-y-auto flex flex-col">

            {/* Header */}
            <div style={{ background: '#eeeeee' }} className="flex items-center justify-between px-5 py-4 sm:px-6 border-b border-gray-100 sticky top-0 bg-white z-10 rounded-t-3xl sm:rounded-t-2xl">
              <div>
                <h2 className="font-bold text-dark-800">{editing ? 'Edit Foto' : 'Tambah Foto'}</h2>
                <p className="text-xs text-gray-400 mt-0.5">{editing ? 'Perbarui info foto' : 'Upload foto ke galeri'}</p>
              </div>
              <button onClick={() => setModal(false)} className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-colors">
                <X className="w-4 h-4 text-gray-500" />
              </button>
            </div>

            {/* Body */}
            <div className="px-5 py-5 sm:px-6 space-y-5 flex-1">

              {/* Image Upload */}
              <div>
                <label className="label">Foto {!editing && <span className="text-red-500">*</span>}</label>
                <label className="block cursor-pointer group">
                  <div className={`relative rounded-2xl overflow-hidden transition-all ${
                    imagePreview || editing?.image_id
                      ? 'aspect-video bg-gray-100'
                      : 'border-2 border-dashed border-gray-200 hover:border-primary-300 p-8 bg-gray-50 hover:bg-primary-50/30 rounded-2xl'
                  }`}>
                    {imagePreview ? (
                      <>
                        <img src={imagePreview} alt="preview" className="w-full h-full object-cover" />
                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                          <div className="bg-white rounded-xl px-4 py-2 flex items-center gap-2 text-sm font-medium text-dark-800">
                            <Upload className="w-4 h-4" /> Ganti Foto
                          </div>
                        </div>
                      </>
                    ) : editing?.image_id ? (
                      <>
                        <img src={`${API_URL}/uploads/${editing.image_id}`} alt="current" className="w-full h-full object-cover" />
                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                          <div className="bg-white rounded-xl px-4 py-2 flex items-center gap-2 text-sm font-medium text-dark-800">
                            <Upload className="w-4 h-4" /> Ganti Foto
                          </div>
                        </div>
                      </>
                    ) : (
                      <div className="text-center">
                        <div className="w-12 h-12 bg-primary-100 rounded-2xl flex items-center justify-center mx-auto mb-3">
                          <Upload className="w-6 h-6 text-primary-500" />
                        </div>
                        <p className="text-sm font-medium text-dark-800">Klik untuk upload foto</p>
                        <p className="text-xs text-gray-400 mt-1">PNG, JPG, WEBP — maks. 5MB</p>
                      </div>
                    )}
                  </div>
                  <input type="file" accept="image/*" onChange={handleImageChange} className="hidden" />
                </label>
              </div>

              {/* Title */}
              <div>
                <label className="label">Judul <span className="text-red-500">*</span></label>
                <input
                  value={form.title}
                  onChange={e => setForm({ ...form, title: e.target.value })}
                  placeholder="Nama kegiatan atau deskripsi singkat..."
                  className="input-field"
                />
              </div>

              {/* Description */}
              <div>
                <label className="label">Keterangan</label>
                <textarea
                  value={form.description}
                  onChange={e => setForm({ ...form, description: e.target.value })}
                  rows={2}
                  placeholder="Keterangan tambahan (opsional)..."
                  className="input-field resize-none"
                />
              </div>

              {/* Unit */}
              <div>
                <label className="label">Unit</label>
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                  {UNITS.map(u => (
                    <button
                      key={u}
                      type="button"
                      onClick={() => setForm({ ...form, unit: u })}
                      className={`py-2.5 rounded-xl text-xs font-semibold border-2 transition-all flex items-center justify-center gap-1.5 ${
                        form.unit === u
                          ? 'border-primary-500 bg-primary-50 text-primary-700 shadow-sm'
                          : 'border-gray-200 text-gray-600 hover:border-primary-200 hover:bg-primary-50/50'
                      }`}
                    >
                      {form.unit === u && <Check className="w-3 h-3 flex-shrink-0" />}
                      {u}
                    </button>
                  ))}
                </div>
              </div>

              {/* Featured */}
              <div>
                <label className="flex items-center gap-3 cursor-pointer p-3.5 rounded-xl border border-gray-100 hover:bg-gray-50 transition-colors">
                  <div className={`w-5 h-5 rounded-md border-2 flex items-center justify-center transition-all flex-shrink-0 ${
                    form.is_featured ? 'bg-yellow-400 border-yellow-400' : 'border-gray-300'
                  }`} onClick={() => setForm({ ...form, is_featured: !form.is_featured })}>
                    {form.is_featured && <Check className="w-3 h-3 text-white" />}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-dark-800">Tandai sebagai foto pilihan</p>
                    <p className="text-xs text-gray-400 mt-0.5">Foto pilihan akan ditampilkan lebih menonjol</p>
                  </div>
                  <Star className={`w-4 h-4 ml-auto flex-shrink-0 ${form.is_featured ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'}`} />
                </label>
              </div>
            </div>

            {/* Footer */}
            <div className="flex gap-3 px-5 py-4 sm:px-6 border-t border-gray-100 bg-gray-50/50 rounded-b-3xl sm:rounded-b-2xl">
              <button onClick={() => setModal(false)} className="btn-secondary flex-1">Batal</button>
              <button
                onClick={handleSave}
                disabled={saving}
                className="btn-primary flex-1 flex items-center justify-center gap-2 disabled:opacity-60"
              >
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
