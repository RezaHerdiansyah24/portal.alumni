import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabase'
import { Plus, Pencil, Trash2, X, Check, Package, ToggleLeft, ToggleRight } from 'lucide-react'
import toast from 'react-hot-toast'

const EMPTY_PODCAST = { name: '', price: 0, description: '', features: '', is_active: true, sort_order: 0 }
const EMPTY_JOB     = { name: '', price: 0, duration_days: 30, description: '', features: '', is_active: true, sort_order: 0 }

function PackageForm({ type, initial, onSave, onCancel, saving }) {
  const [form, setForm] = useState(initial)
  const isJob = type === 'job'

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!form.name) { toast.error('Nama paket wajib diisi'); return }
    // Konversi features string → array
    const features = form.features
      ? (typeof form.features === 'string'
          ? form.features.split('\n').map(f => f.trim()).filter(Boolean)
          : form.features)
      : []
    onSave({ ...form, price: Number(form.price), duration_days: isJob ? Number(form.duration_days) : undefined, features })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="col-span-2">
          <label className="label">Nama Paket <span className="text-red-500">*</span></label>
          <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })}
            placeholder="misal: Basic, Premium" className="input-field" />
        </div>
        <div>
          <label className="label">Harga (Rp)</label>
          <input type="number" min={0} value={form.price}
            onChange={e => setForm({ ...form, price: e.target.value })}
            placeholder="0 = Gratis" className="input-field" />
        </div>
        {isJob && (
          <div>
            <label className="label">Masa Tayang (hari)</label>
            <input type="number" min={1} value={form.duration_days}
              onChange={e => setForm({ ...form, duration_days: e.target.value })}
              className="input-field" />
          </div>
        )}
        <div>
          <label className="label">Urutan Tampil</label>
          <input type="number" min={0} value={form.sort_order}
            onChange={e => setForm({ ...form, sort_order: e.target.value })}
            className="input-field" />
        </div>
      </div>
      <div>
        <label className="label">Deskripsi Singkat</label>
        <input value={form.description} onChange={e => setForm({ ...form, description: e.target.value })}
          placeholder="Deskripsi paket..." className="input-field" />
      </div>
      <div>
        <label className="label">Fitur (satu per baris)</label>
        <textarea
          value={typeof form.features === 'string' ? form.features : (form.features || []).join('\n')}
          onChange={e => setForm({ ...form, features: e.target.value })}
          rows={4} placeholder={"1 episode tayang\nDurasi bebas\nReview admin"} className="input-field resize-none" />
      </div>
      <div className="flex items-center gap-3">
        <label className="label mb-0">Status Paket</label>
        <button type="button" onClick={() => setForm({ ...form, is_active: !form.is_active })}
          className={`flex items-center gap-1.5 text-sm font-medium transition-colors ${form.is_active ? 'text-green-600' : 'text-gray-400'}`}>
          {form.is_active ? <ToggleRight className="w-6 h-6" /> : <ToggleLeft className="w-6 h-6" />}
          {form.is_active ? 'Aktif' : 'Nonaktif'}
        </button>
      </div>
      <div className="flex gap-3 pt-2">
        <button type="button" onClick={onCancel} className="btn-secondary flex-1">Batal</button>
        <button type="submit" disabled={saving} className="btn-primary flex-1">
          {saving ? 'Menyimpan...' : 'Simpan Paket'}
        </button>
      </div>
    </form>
  )
}

function PackageTable({ packages, onEdit, onDelete, onToggle, loading }) {
  if (loading) return (
    <div className="space-y-3">
      {[1,2,3].map(i => <div key={i} className="h-16 bg-gray-100 rounded-xl animate-pulse" />)}
    </div>
  )
  if (!packages.length) return (
    <p className="text-center text-gray-400 text-sm py-8">Belum ada paket. Tambah paket baru.</p>
  )
  return (
    <div className="divide-y divide-gray-50">
      {packages.map(pkg => (
        <div key={pkg.id} className="flex items-center gap-4 py-4">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-semibold text-dark-800 text-sm">{pkg.name}</span>
              {pkg.price === 0
                ? <span className="badge bg-emerald-100 text-emerald-700">Gratis</span>
                : <span className="badge bg-primary-100 text-primary-700">Rp {pkg.price.toLocaleString('id-ID')}</span>
              }
              {pkg.duration_days && (
                <span className="badge bg-blue-100 text-blue-700">{pkg.duration_days} hari</span>
              )}
              <span className={`badge ${pkg.is_active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                {pkg.is_active ? 'Aktif' : 'Nonaktif'}
              </span>
            </div>
            {pkg.description && <p className="text-xs text-gray-400 mt-0.5 truncate">{pkg.description}</p>}
          </div>
          <div className="flex items-center gap-1 flex-shrink-0">
            <button onClick={() => onToggle(pkg)}
              className={`p-2 rounded-lg transition-colors ${pkg.is_active ? 'text-green-500 hover:bg-green-50' : 'text-gray-400 hover:bg-gray-100'}`}
              title={pkg.is_active ? 'Nonaktifkan' : 'Aktifkan'}>
              {pkg.is_active ? <ToggleRight className="w-5 h-5" /> : <ToggleLeft className="w-5 h-5" />}
            </button>
            <button onClick={() => onEdit(pkg)} className="p-2 rounded-lg text-blue-500 hover:bg-blue-50">
              <Pencil className="w-4 h-4" />
            </button>
            <button onClick={() => onDelete(pkg.id)} className="p-2 rounded-lg text-red-500 hover:bg-red-50">
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      ))}
    </div>
  )
}

function PackageSection({ type, title, icon: Icon, accentColor }) {
  const table = type === 'podcast' ? 'podcast_packages' : 'job_packages'
  const emptyForm = type === 'podcast' ? EMPTY_PODCAST : EMPTY_JOB
  const [packages, setPackages]   = useState([])
  const [loading, setLoading]     = useState(true)
  const [showForm, setShowForm]   = useState(false)
  const [editing, setEditing]     = useState(null)
  const [saving, setSaving]       = useState(false)

  useEffect(() => { fetchPackages() }, [])

  const fetchPackages = async () => {
    setLoading(true)
    const { data } = await supabase.from(table).select('*').order('sort_order').order('created_at')
    setPackages(data || [])
    setLoading(false)
  }

  const handleSave = async (payload) => {
    setSaving(true)
    try {
      if (editing) {
        const { error } = await supabase.from(table).update(payload).eq('id', editing.id)
        if (error) throw error
        toast.success('Paket berhasil diperbarui')
      } else {
        const { error } = await supabase.from(table).insert(payload)
        if (error) throw error
        toast.success('Paket berhasil ditambahkan')
      }
      setShowForm(false)
      setEditing(null)
      fetchPackages()
    } catch (err) {
      toast.error(err.message)
    } finally {
      setSaving(false)
    }
  }

  const handleEdit = (pkg) => {
    setEditing(pkg)
    setShowForm(true)
  }

  const handleDelete = async (id) => {
    if (!confirm('Hapus paket ini? Paket yang sudah digunakan tidak dapat dihapus.')) return
    const { error } = await supabase.from(table).delete().eq('id', id)
    if (error) { toast.error(error.message); return }
    toast.success('Paket dihapus')
    fetchPackages()
  }

  const handleToggle = async (pkg) => {
    const { error } = await supabase.from(table).update({ is_active: !pkg.is_active }).eq('id', pkg.id)
    if (error) { toast.error(error.message); return }
    toast.success(pkg.is_active ? 'Paket dinonaktifkan' : 'Paket diaktifkan')
    fetchPackages()
  }

  const handleCancel = () => { setShowForm(false); setEditing(null) }

  return (
    <div className="card p-6">
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 ${accentColor} rounded-xl flex items-center justify-center`}>
            <Icon className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="font-bold text-dark-800">{title}</h3>
            <p className="text-xs text-gray-400">{packages.length} paket terdaftar</p>
          </div>
        </div>
        {!showForm && (
          <button onClick={() => { setEditing(null); setShowForm(true) }}
            className="btn-primary flex items-center gap-1.5 text-sm py-2 px-4">
            <Plus className="w-4 h-4" /> Tambah
          </button>
        )}
      </div>

      {showForm ? (
        <div className="bg-gray-50 rounded-xl p-5 border border-gray-200">
          <h4 className="font-semibold text-dark-800 mb-4">
            {editing ? 'Edit Paket' : 'Paket Baru'}
          </h4>
          <PackageForm
            type={type}
            initial={editing ? {
              ...editing,
              features: Array.isArray(editing.features) ? editing.features.join('\n') : (editing.features || '')
            } : emptyForm}
            onSave={handleSave}
            onCancel={handleCancel}
            saving={saving}
          />
        </div>
      ) : (
        <PackageTable
          packages={packages}
          onEdit={handleEdit}
          onDelete={handleDelete}
          onToggle={handleToggle}
          loading={loading}
        />
      )}
    </div>
  )
}

export default function AdminPackageSettings({ initialTab = 'podcast' }) {
  return (
    <div className="space-y-6">
      {initialTab === 'podcast' && (
        <PackageSection
          type="podcast"
          title="Paket Podcast"
          icon={Package}
          accentColor="bg-purple-500"
        />
      )}
      {initialTab === 'job' && (
        <PackageSection
          type="job"
          title="Paket Lowongan Kerja"
          icon={Package}
          accentColor="bg-green-500"
        />
      )}
    </div>
  )
}
