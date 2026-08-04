import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../contexts/AuthContext'
import { Plus, Pencil, Trash2, Mic, Search, X, ExternalLink, CheckCircle, XCircle, Eye } from 'lucide-react'
import { Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import axios from 'axios'
import TransactionBadge from '../../components/shared/TransactionBadge'
import { getThumbnailUrl } from '../../lib/videoUtils'
import { notifyApproval } from '../../lib/notifications'

const API_URL = import.meta.env.VITE_API_URL
const EMPTY = { title: '', description: '', host: '', duration: '', audio_url: '', video_url: '', status: 'draft', cover_image_id: '' }

const TABS = [
  { id: 'all',             label: 'Semua' },
  { id: 'pending_payment', label: 'Menunggu Bayar' },
  { id: 'pending_review',  label: 'Menunggu Review' },
  { id: 'active',          label: 'Aktif' },
  { id: 'rejected',        label: 'Ditolak' },
]

export default function AdminPodcast() {
  const { user } = useAuth()
  const [podcasts, setPodcasts]   = useState([])
  const [search, setSearch]       = useState('')
  const [activeTab, setActiveTab] = useState('all')
  const [loading, setLoading]     = useState(true)
  const [modal, setModal]         = useState(false)
  const [editing, setEditing]     = useState(null)
  const [form, setForm]           = useState(EMPTY)
  const [coverFile, setCoverFile] = useState(null)
  const [saving, setSaving]       = useState(false)
  const [rejectModal, setRejectModal]   = useState(null)
  const [rejectReason, setRejectReason] = useState('')
  const [proofModal, setProofModal]     = useState(null)

  useEffect(() => { fetchPodcasts() }, [])

  const fetchPodcasts = async () => {
    setLoading(true)
    const { data } = await supabase
      .from('podcasts')
      .select('*, profiles(full_name, units), podcast_packages(name, price), transactions(amount, payment_status, proof_url)')
      .order('created_at', { ascending: false })
    setPodcasts(data || [])
    setLoading(false)
  }

  const openModal = (item = null) => {
    setEditing(item)
    setForm(item ? { ...item } : EMPTY)
    setCoverFile(null)
    setModal(true)
  }

  const handleSave = async () => {
    if (!form.title) { toast.error('Judul wajib diisi'); return }
    setSaving(true)
    try {
      let coverId = form.cover_image_id
      if (coverFile) {
        const fd = new FormData()
        fd.append('image', coverFile)
        const { data: res } = await axios.post(`${API_URL}/upload`, fd)
        coverId = res.imageId
      }
      const payload = {
        title: form.title, description: form.description, host: form.host,
        duration: form.duration, audio_url: form.audio_url, video_url: form.video_url,
        status: form.status, cover_image_id: coverId
      }
      if (editing) {
        await supabase.from('podcasts').update(payload).eq('id', editing.id)
      } else {
        await supabase.from('podcasts').insert({ ...payload, created_by: user?.id })
      }
      toast.success('Berhasil disimpan')
      setModal(false)
      fetchPodcasts()
    } catch (err) {
      toast.error(err.message)
    } finally {
      setSaving(false)
    }
  }

  const handleActivate = async (podcast) => {
    const { error } = await supabase.from('podcasts').update({
      status: 'active',
      activated_at: new Date().toISOString()
    }).eq('id', podcast.id)
    if (error) { toast.error(error.message); return }
    if (podcast.transaction_id) {
      await supabase.from('transactions').update({ payment_status: 'paid' }).eq('id', podcast.transaction_id)
    }
    // Notifikasi ke pemilik podcast
    if (podcast.created_by) {
      await notifyApproval({
        userId: podcast.created_by,
        contentType: 'podcast',
        contentTitle: podcast.title,
        approved: true,
      })
    }
    toast.success('Podcast diaktifkan dan akan tayang')
    fetchPodcasts()
  }

  const handleReject = async () => {
    if (!rejectReason.trim()) { toast.error('Masukkan alasan penolakan'); return }
    const { error } = await supabase.from('podcasts').update({
      status: 'rejected',
      rejection_reason: rejectReason
    }).eq('id', rejectModal.id)
    if (error) { toast.error(error.message); return }
    // Notifikasi ke pemilik podcast
    if (rejectModal.created_by) {
      await notifyApproval({
        userId: rejectModal.created_by,
        contentType: 'podcast',
        contentTitle: rejectModal.title,
        approved: false,
        rejectionReason: rejectReason,
      })
    }
    toast.success('Podcast ditolak')
    setRejectModal(null)
    setRejectReason('')
    fetchPodcasts()
  }

  const handleDelete = async (id) => {
    if (!confirm('Hapus podcast ini?')) return
    await supabase.from('podcasts').delete().eq('id', id)
    toast.success('Berhasil dihapus')
    fetchPodcasts()
  }

  const filtered = podcasts.filter(p => {
    const matchSearch = p.title?.toLowerCase().includes(search.toLowerCase())
    const matchTab    = activeTab === 'all' || p.status === activeTab
    return matchSearch && matchTab
  })

  const counts = TABS.reduce((acc, t) => {
    acc[t.id] = t.id === 'all' ? podcasts.length : podcasts.filter(p => p.status === t.id).length
    return acc
  }, {})

  const ytThumb = (p) => {
    if (p.video_url) return getThumbnailUrl(p.video_url)
    if (p.cover_image_id) return `${API_URL}/uploads/${p.cover_image_id}`
    return null
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-dark-800">Kelola Podcast</h1>
          <p className="text-gray-500 text-sm mt-1">{podcasts.length} episode</p>
        </div>
        <div className="flex items-center gap-2 self-start sm:self-auto">
          <Link to="/podcast" target="_blank" className="btn-secondary flex items-center gap-1.5 text-sm py-2 px-3">
            <ExternalLink className="w-4 h-4" /><span className="hidden sm:inline">Lihat Publik</span>
          </Link>
          <button onClick={() => openModal()} className="btn-primary flex items-center gap-1.5 text-sm">
            <Plus className="w-4 h-4" /> Tambah Episode
          </button>
        </div>
      </div>

      {/* Search */}
      <div className="card p-4">
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Cari podcast..." className="input-field pl-10" />
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 flex-wrap">
        {TABS.map(tab => (
          <button key={tab.id} onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all flex items-center gap-2 ${
              activeTab === tab.id ? 'bg-primary-500 text-white shadow-sm' : 'bg-white text-gray-600 border border-gray-200 hover:border-primary-300'
            }`}>
            {tab.label}
            {counts[tab.id] > 0 && (
              <span className={`px-1.5 py-0.5 rounded-full text-xs font-bold ${
                activeTab === tab.id ? 'bg-white/20 text-white' : 'bg-gray-100 text-gray-500'
              }`}>{counts[tab.id]}</span>
            )}
          </button>
        ))}
      </div>

      {/* List */}
      <div className="card overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center h-48">
            <div className="animate-spin rounded-full h-8 w-8 border-4 border-primary-500 border-t-transparent" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-14">
            <Mic className="w-12 h-12 text-gray-200 mx-auto mb-3" />
            <p className="text-gray-400">Tidak ada podcast di kategori ini</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-50">
            {filtered.map(p => {
              const thumb = ytThumb(p)
              const isPending = p.status === 'pending_payment' || p.status === 'pending_review'
              return (
              <div key={p.id} className="flex flex-col sm:flex-row sm:items-center gap-3 p-4 sm:p-5 hover:bg-gray-50">
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <div className="w-14 h-10 rounded-xl overflow-hidden bg-gradient-to-br from-purple-400 to-purple-600 flex-shrink-0 flex items-center justify-center">
                      {ytThumb(p)
                        ? <img src={ytThumb(p)} alt="" className="w-full h-full object-cover" />
                        : <Mic className="w-5 h-5 text-white" />
                      }
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-dark-800 text-sm truncate">{p.title}</p>
                      <p className="text-xs text-gray-400 mt-0.5">Host: {p.host || '-'} · {p.duration || '-'}</p>
                      {p.profiles && (
                        <div className="flex items-center gap-1.5 mt-0.5 flex-wrap">
                          <span className="text-xs text-gray-400">oleh {p.profiles.full_name}</span>
                          {p.profiles.units?.slice(0,2).map(u => (
                            <span key={u} className="px-1.5 py-0.5 rounded text-xs font-semibold bg-purple-100 text-purple-700">{u}</span>
                          ))}
                        </div>
                      )}
                      {p.podcast_packages && (
                        <p className="text-xs text-primary-500 mt-0.5">
                          Paket: {p.podcast_packages.name}
                          {p.podcast_packages.price > 0 && ` · Rp ${p.podcast_packages.price.toLocaleString('id-ID')}`}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 flex-wrap">
                    {p.transactions?.proof_url && (
                      <button onClick={() => setProofModal(p.transactions.proof_url)}
                        className="flex items-center gap-1 text-xs text-blue-500 hover:text-blue-700">
                        <Eye className="w-3.5 h-3.5" /> Bukti
                      </button>
                    )}
                    <TransactionBadge status={p.status} size="sm" />
                    <div className="flex gap-1.5">
                      {isPending && (
                        <>
                          <button onClick={() => handleActivate(p)}
                            className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-green-50 text-green-600 hover:bg-green-100 text-xs font-medium">
                            <CheckCircle className="w-3.5 h-3.5" /> Aktifkan
                          </button>
                          <button onClick={() => { setRejectModal(p); setRejectReason('') }}
                            className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-red-50 text-red-500 hover:bg-red-100 text-xs font-medium">
                            <XCircle className="w-3.5 h-3.5" /> Tolak
                          </button>
                        </>
                      )}
                      <button onClick={() => openModal(p)} className="p-2 rounded-lg text-blue-500 hover:bg-blue-50">
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button onClick={() => handleDelete(p.id)} className="p-2 rounded-lg text-red-500 hover:bg-red-50">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {modal && (
        <div style={{ padding: "20px"}} className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center p-0 sm:p-6">
          <div style={{ scrollbarWidth: "none"}} className="bg-white rounded-t-3xl sm:rounded-2xl shadow-2xl w-full sm:max-w-lg max-h-[94vh] sm:max-h-[88vh] overflow-y-auto flex flex-col">
            {/* Header */}
            <div style={{ background: "#eeeeee"}} className="flex items-center justify-between px-5 py-4 sm:px-7 sm:py-5 border-b border-gray-100 sticky top-0 bg-white/95 backdrop-blur-sm z-10 rounded-t-3xl sm:rounded-t-2xl">
              <div>
                <h2 className="text-base sm:text-lg font-bold text-gray-900">{editing ? 'Edit Podcast' : 'Tambah Episode'}</h2>
                <p className="text-xs text-gray-400 mt-0.5">{editing ? 'Perbarui detail episode' : 'Isi detail episode baru'}</p>
              </div>
              <button onClick={() => setModal(false)} className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-colors">
                <X className="w-4 h-4 text-gray-500" />
              </button>
            </div>

            {/* Body */}
            <div className="px-5 py-5 sm:px-7 sm:py-6 space-y-5 flex-1">
              <div>
                <label className="label">Judul <span className="text-red-500">*</span></label>
                <input value={form.title} onChange={e => setForm({...form, title: e.target.value})} className="input-field" placeholder="Judul episode..." />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="label">Host</label>
                  <input value={form.host} onChange={e => setForm({...form, host: e.target.value})} className="input-field" placeholder="Nama host..." />
                </div>
                <div>
                  <label className="label">Durasi</label>
                  <input value={form.duration} onChange={e => setForm({...form, duration: e.target.value})} placeholder="45:30" className="input-field" />
                </div>
              </div>
              <div>
                <label className="label flex items-center gap-1.5">
                  <svg className="w-4 h-4 text-red-500" viewBox="0 0 24 24" fill="currentColor"><path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/></svg>
                  URL Video (YouTube/Video)
                </label>
                <input value={form.video_url} onChange={e => setForm({...form, video_url: e.target.value})}
                  placeholder="https://youtu.be/..." className="input-field" />
                {form.video_url && getThumbnailUrl(form.video_url) && (
                  <img src={getThumbnailUrl(form.video_url)} alt="preview" className="mt-2 w-full h-36 object-cover rounded-xl" />
                )}
              </div>
              <div>
                <label className="label">Deskripsi</label>
                <textarea value={form.description} onChange={e => setForm({...form, description: e.target.value})} rows={3} className="input-field resize-none" placeholder="Deskripsi singkat episode..." />
              </div>
              <div>
                <label className="label">Cover Image (opsional)</label>
                <div className="mt-1 border-2 border-dashed border-gray-200 hover:border-primary-300 rounded-xl p-4 transition-colors">
                  <input type="file" accept="image/*" onChange={e => setCoverFile(e.target.files[0])} className="w-full text-sm text-gray-500 file:mr-3 file:py-1.5 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-primary-50 file:text-primary-600 hover:file:bg-primary-100 cursor-pointer" />
                  {!coverFile && <p className="text-xs text-gray-400 mt-1.5">PNG, JPG, WEBP maks. 5MB</p>}
                  {coverFile && <p className="text-xs text-primary-600 mt-1.5 font-medium">✓ {coverFile.name}</p>}
                </div>
              </div>
              <div>
                <label className="label">Status</label>
                <select value={form.status} onChange={e => setForm({...form, status: e.target.value})} className="input-field">
                  <option value="active">Aktif (tayang)</option>
                  <option value="pending_review">Menunggu Review</option>
                  <option value="pending_payment">Menunggu Pembayaran</option>
                  <option value="rejected">Ditolak</option>
                  <option value="draft">Draft</option>
                </select>
              </div>
            </div>

            {/* Footer */}
            <div className="flex gap-3 px-5 py-4 sm:px-7 sm:py-5 border-t border-gray-100 bg-gray-50/50 rounded-b-3xl sm:rounded-b-2xl">
              <button onClick={() => setModal(false)} className="btn-secondary flex-1">Batal</button>
              <button onClick={handleSave} disabled={saving} className="btn-primary flex-1 flex items-center justify-center gap-2">
                {saving && <div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />}
                {saving ? 'Menyimpan...' : 'Simpan'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Tolak */}
      {rejectModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center p-0 sm:p-6">
          <div className="bg-white rounded-t-3xl sm:rounded-2xl shadow-2xl w-full sm:max-w-md flex flex-col">
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-4 sm:px-7 sm:py-5 border-b border-gray-100 rounded-t-3xl sm:rounded-t-2xl">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-red-100 flex items-center justify-center">
                  <XCircle className="w-4 h-4 text-red-500" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-gray-900">Tolak Podcast</h2>
                  <p className="text-xs text-gray-400 mt-0.5 max-w-[200px] truncate">{rejectModal.title}</p>
                </div>
              </div>
              <button onClick={() => setRejectModal(null)} className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-colors">
                <X className="w-4 h-4 text-gray-500" />
              </button>
            </div>

            {/* Body */}
            <div className="px-5 py-5 sm:px-7 sm:py-6 space-y-4">
              <p className="text-sm text-gray-600">Tindakan ini akan menolak pengajuan podcast ini. Alumni akan menerima notifikasi beserta alasan penolakan.</p>
              <div>
                <label className="label">Alasan Penolakan <span className="text-red-500">*</span></label>
                <textarea value={rejectReason} onChange={e => setRejectReason(e.target.value)}
                  rows={3} placeholder="Jelaskan alasan penolakan secara jelas..." className="input-field resize-none" />
              </div>
            </div>

            {/* Footer */}
            <div className="flex gap-3 px-5 py-4 sm:px-7 sm:py-5 border-t border-gray-100 bg-gray-50/50 rounded-b-3xl sm:rounded-b-2xl">
              <button onClick={() => setRejectModal(null)} className="btn-secondary flex-1">Batal</button>
              <button onClick={handleReject} className="flex-1 bg-red-500 hover:bg-red-600 text-white font-semibold px-6 py-2.5 rounded-lg transition-all flex items-center justify-center gap-2">
                <XCircle className="w-4 h-4" /> Tolak Podcast
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Lihat Bukti Bayar */}
      {proofModal && (
        <div className="fixed inset-0 bg-black/85 backdrop-blur-sm z-50 flex items-center justify-center p-5 sm:p-8" onClick={() => setProofModal(null)}>
          <div className="max-w-lg w-full" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-3">
              <span className="text-white/70 text-sm font-medium">Bukti Pembayaran</span>
              <button onClick={() => setProofModal(null)} className="w-8 h-8 bg-white/15 hover:bg-white/25 text-white rounded-full flex items-center justify-center transition-colors">
                <X className="w-4 h-4" />
              </button>
            </div>
            {proofModal.endsWith('.pdf')
              ? <iframe src={proofModal} className="w-full h-96 rounded-2xl" />
              : <img src={proofModal} alt="Bukti bayar" className="w-full rounded-2xl shadow-2xl" />
            }
          </div>
        </div>
      )}
    </div>
  )
}
