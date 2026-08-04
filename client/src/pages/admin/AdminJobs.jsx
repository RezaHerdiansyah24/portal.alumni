import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../contexts/AuthContext'
import {
  Plus, Pencil, Trash2, Briefcase, Search, X, MapPin, Building2,
  ExternalLink, CheckCircle, XCircle, Eye, Clock,
  Users, FileText, Download, ChevronDown, ChevronUp, Phone, Mail, ArrowLeft
} from 'lucide-react'
import { Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import { getJobDisplayStatus, formatExpiry } from '../../lib/jobUtils'
import { notifyApproval } from '../../lib/notifications'

const API_URL = import.meta.env.VITE_API_URL

const EMPTY = { title: '', company: '', location: '', type: 'Full-time', salary: '', description: '', status: 'pending_review' }

const TABS = [
  { id: 'all',             label: 'Semua' },
  { id: 'pending_payment', label: 'Menunggu Bayar' },
  { id: 'pending_review',  label: 'Menunggu Review' },
  { id: 'active',          label: 'Aktif' },
  { id: 'expired',         label: 'Kadaluarsa' },
  { id: 'rejected',        label: 'Ditolak' },
]

const APP_STATUS_MAP = {
  pending:  { label: 'Menunggu',  className: 'bg-yellow-100 text-yellow-700' },
  reviewed: { label: 'Direview',  className: 'bg-blue-100 text-blue-700' },
  accepted: { label: 'Diterima',  className: 'bg-green-100 text-green-700' },
  rejected: { label: 'Ditolak',   className: 'bg-red-100 text-red-700' },
}

// ── Applicant Card (reusable) ──
function ApplicantCard({ app, onStatusChange }) {
  const [expanded, setExpanded] = useState(false)
  const [updating, setUpdating] = useState(false)
  const status = APP_STATUS_MAP[app.status] || APP_STATUS_MAP.pending

  const handleStatus = async (newStatus) => {
    setUpdating(true)
    try {
      await supabase.from('job_applications').update({ status: newStatus, updated_at: new Date().toISOString() }).eq('id', app.id)
      toast.success('Status lamaran diperbarui')
      onStatusChange?.()
    } catch {
      toast.error('Gagal memperbarui status')
    } finally {
      setUpdating(false)
    }
  }

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
      <div
        className="flex items-center gap-3 p-4 cursor-pointer hover:bg-gray-50 transition-colors"
        onClick={() => setExpanded(e => !e)}
      >
        <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center flex-shrink-0">
          <span className="text-primary-600 font-bold text-sm">
            {app.full_name?.charAt(0)?.toUpperCase() || '?'}
          </span>
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-semibold text-dark-800 text-sm truncate">{app.full_name}</p>
          <p className="text-gray-400 text-xs flex items-center gap-2 flex-wrap">
            <span className="flex items-center gap-1"><Mail className="w-3 h-3" />{app.email}</span>
            {app.phone && <span className="flex items-center gap-1"><Phone className="w-3 h-3" />{app.phone}</span>}
          </p>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${status.className}`}>
            {status.label}
          </span>
          {expanded ? <ChevronUp className="w-4 h-4 text-gray-400" /> : <ChevronDown className="w-4 h-4 text-gray-400" />}
        </div>
      </div>

      {expanded && (
        <div className="border-t border-gray-100 px-4 pb-4 pt-3 space-y-4">
          {app.cover_letter && (
            <div>
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Cover Letter</p>
              <p className="text-sm text-gray-700 leading-relaxed bg-gray-50 rounded-xl p-3 whitespace-pre-line">{app.cover_letter}</p>
            </div>
          )}
          {app.documents?.length > 0 && (
            <div>
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Dokumen ({app.documents.length})</p>
              <div className="space-y-2">
                {app.documents.map((doc, i) => (
                  <a key={i} href={`${API_URL}/uploads/${doc.file_id}`} target="_blank" rel="noopener noreferrer"
                    className="flex items-center gap-2.5 p-2.5 bg-gray-50 rounded-xl border border-gray-100 hover:border-primary-200 hover:bg-primary-50 transition-all group">
                    <FileText className="w-4 h-4 text-primary-500 flex-shrink-0" />
                    <span className="flex-1 text-sm text-dark-700 truncate">{doc.name}</span>
                    <Download className="w-3.5 h-3.5 text-gray-400 group-hover:text-primary-500 flex-shrink-0" />
                  </a>
                ))}
              </div>
            </div>
          )}
          <div>
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Ubah Status</p>
            <div className="flex gap-2 flex-wrap">
              {[
                { value: 'reviewed', label: 'Direview', icon: Eye,          cls: 'bg-blue-50 text-blue-600 hover:bg-blue-100' },
                { value: 'accepted', label: 'Terima',   icon: CheckCircle,  cls: 'bg-green-50 text-green-600 hover:bg-green-100' },
                { value: 'rejected', label: 'Tolak',    icon: XCircle,      cls: 'bg-red-50 text-red-500 hover:bg-red-100' },
              ].map(s => (
                <button key={s.value} onClick={() => handleStatus(s.value)}
                  disabled={updating || app.status === s.value}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors disabled:opacity-40 ${s.cls}`}>
                  <s.icon className="w-3.5 h-3.5" /> {s.label}
                </button>
              ))}
            </div>
          </div>
          <p className="text-xs text-gray-400">
            Dikirim {new Date(app.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
          </p>
        </div>
      )}
    </div>
  )
}

// ── Applications Panel ──
function ApplicationsPanel({ job, onBack }) {
  const [apps, setApps] = useState([])
  const [loading, setLoading] = useState(true)
  const [filterStatus, setFilterStatus] = useState('all')

  const fetchApps = async () => {
    setLoading(true)
    const { data } = await supabase
      .from('job_applications')
      .select('*')
      .eq('job_id', job.id)
      .order('created_at', { ascending: false })
    setApps(data || [])
    setLoading(false)
  }

  useEffect(() => { fetchApps() }, [job.id])

  const filtered = filterStatus === 'all' ? apps : apps.filter(a => a.status === filterStatus)

  const counts = ['all', 'pending', 'reviewed', 'accepted', 'rejected'].reduce((acc, s) => {
    acc[s] = s === 'all' ? apps.length : apps.filter(a => a.status === s).length
    return acc
  }, {})

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center gap-3">
        <button onClick={onBack} className="p-2 rounded-xl hover:bg-gray-100 transition-colors">
          <ArrowLeft className="w-4 h-4 text-gray-500" />
        </button>
        <div className="flex-1 min-w-0">
          <h2 className="font-bold text-dark-800">Lamaran Masuk</h2>
          <p className="text-gray-500 text-sm truncate">{job.title} · {job.company}</p>
        </div>
        <span className="flex-shrink-0 bg-primary-100 text-primary-700 text-xs font-bold px-2.5 py-1 rounded-full">
          {apps.length} pelamar
        </span>
      </div>

      {/* Filter tabs */}
      {apps.length > 0 && (
        <div className="flex gap-1.5 flex-wrap">
          {[
            { id: 'all',      label: 'Semua' },
            { id: 'pending',  label: 'Menunggu' },
            { id: 'reviewed', label: 'Direview' },
            { id: 'accepted', label: 'Diterima' },
            { id: 'rejected', label: 'Ditolak' },
          ].map(f => (
            <button key={f.id} onClick={() => setFilterStatus(f.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                filterStatus === f.id ? 'bg-primary-500 text-white' : 'bg-white border border-gray-200 text-gray-600 hover:border-primary-300'
              }`}>
              {f.label} {counts[f.id] > 0 && <span className="ml-1 opacity-70">({counts[f.id]})</span>}
            </button>
          ))}
        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-4 border-primary-500 border-t-transparent" />
        </div>
      ) : apps.length === 0 ? (
        <div className="text-center py-16 card">
          <Users className="w-14 h-14 text-gray-200 mx-auto mb-3" />
          <p className="text-gray-400 font-medium">Belum ada pelamar</p>
          <p className="text-gray-400 text-sm mt-1">Lamaran akan muncul di sini setelah ada yang melamar.</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-10">
          <p className="text-gray-400 text-sm">Tidak ada lamaran dengan status ini.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map(app => (
            <ApplicantCard key={app.id} app={app} onStatusChange={fetchApps} />
          ))}
        </div>
      )}
    </div>
  )
}

export default function AdminJobs() {
  const { user } = useAuth()
  const [jobs, setJobs]           = useState([])
  const [search, setSearch]       = useState('')
  const [activeTab, setActiveTab] = useState('all')
  const [loading, setLoading]     = useState(true)
  const [modal, setModal]         = useState(false)
  const [editing, setEditing]     = useState(null)
  const [form, setForm]           = useState(EMPTY)
  const [saving, setSaving]       = useState(false)
  const [rejectModal, setRejectModal]   = useState(null)
  const [rejectReason, setRejectReason] = useState('')
  const [proofModal, setProofModal]     = useState(null)
  const [viewingApps, setViewingApps]   = useState(null)
  const [appCounts, setAppCounts]       = useState({})

  useEffect(() => { fetchJobs() }, [])

  const fetchJobs = async () => {
    setLoading(true)
    const [jobsRes, countsRes] = await Promise.all([
      supabase
        .from('job_vacancies')
        .select('*, profiles(full_name, units), job_packages(name, price, duration_days), transactions(amount, payment_status, proof_url)')
        .order('created_at', { ascending: false }),
      supabase
        .from('job_applications')
        .select('job_id')
    ])
    setJobs(jobsRes.data || [])
    // Hitung jumlah lamaran per job_id
    const cnt = {}
    for (const a of (countsRes.data || [])) {
      cnt[a.job_id] = (cnt[a.job_id] || 0) + 1
    }
    setAppCounts(cnt)
    setLoading(false)
  }

  const openModal = (item = null) => {
    setEditing(item)
    setForm(item ? { ...item } : EMPTY)
    setModal(true)
  }

  const handleSave = async () => {
    if (!form.title || !form.company) { toast.error('Judul dan perusahaan wajib diisi'); return }
    setSaving(true)
    try {
      const payload = { title: form.title, company: form.company, location: form.location, type: form.type, salary: form.salary, description: form.description, status: form.status }
      if (editing) {
        await supabase.from('job_vacancies').update(payload).eq('id', editing.id)
      } else {
        await supabase.from('job_vacancies').insert({ ...payload, created_by: user?.id })
      }
      toast.success('Berhasil disimpan')
      setModal(false)
      fetchJobs()
    } catch (err) {
      toast.error(err.message)
    } finally {
      setSaving(false)
    }
  }

  const handleActivate = async (job) => {
    const durationDays = job.job_packages?.duration_days || 30
    const activatedAt  = new Date()
    const expiresAt    = new Date(activatedAt.getTime() + durationDays * 86400000)
    const { error } = await supabase.from('job_vacancies').update({
      status: 'active',
      activated_at: activatedAt.toISOString(),
      expires_at: expiresAt.toISOString()
    }).eq('id', job.id)
    if (error) { toast.error(error.message); return }
    if (job.transaction_id) {
      await supabase.from('transactions').update({ payment_status: 'paid' }).eq('id', job.transaction_id)
    }
    // Notifikasi ke pemilik loker
    if (job.created_by) {
      await notifyApproval({
        userId: job.created_by,
        contentType: 'job',
        contentTitle: job.title,
        approved: true,
      })
    }
    toast.success(`Loker diaktifkan. Tayang sampai ${expiresAt.toLocaleDateString('id-ID')}`)
    fetchJobs()
  }

  const handleReject = async () => {
    if (!rejectReason.trim()) { toast.error('Masukkan alasan penolakan'); return }
    const { error } = await supabase.from('job_vacancies').update({
      status: 'rejected',
      rejection_reason: rejectReason
    }).eq('id', rejectModal.id)
    if (error) { toast.error(error.message); return }
    // Notifikasi ke pemilik loker
    if (rejectModal.created_by) {
      await notifyApproval({
        userId: rejectModal.created_by,
        contentType: 'job',
        contentTitle: rejectModal.title,
        approved: false,
        rejectionReason: rejectReason,
      })
    }
    toast.success('Loker ditolak')
    setRejectModal(null)
    setRejectReason('')
    fetchJobs()
  }

  const handleDelete = async (id) => {
    if (!confirm('Hapus lowongan ini?')) return
    await supabase.from('job_vacancies').delete().eq('id', id)
    toast.success('Berhasil dihapus')
    fetchJobs()
  }

  const getTabStatus = (job) => {
    // Untuk keperluan tab, expired_hidden juga masuk expired
    if (job.status === 'expired_hidden') return 'expired'
    // Jika active tapi sudah lewat expires_at → expired tab
    if (job.status === 'active' && job.expires_at && new Date(job.expires_at) < new Date()) return 'expired'
    return job.status
  }

  const filtered = jobs.filter(j => {
    const matchSearch = j.title?.toLowerCase().includes(search.toLowerCase()) || j.company?.toLowerCase().includes(search.toLowerCase())
    const matchTab    = activeTab === 'all' || getTabStatus(j) === activeTab
    return matchSearch && matchTab
  })

  const counts = TABS.reduce((acc, t) => {
    acc[t.id] = t.id === 'all' ? jobs.length : jobs.filter(j => getTabStatus(j) === t.id).length
    return acc
  }, {})

  return (
    <div className="space-y-6">
      {/* Tampilkan panel lamaran jika dipilih */}
      {viewingApps && (
        <ApplicationsPanel job={viewingApps} onBack={() => setViewingApps(null)} />
      )}

      {!viewingApps && (<>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-dark-800">Kelola Lowongan Kerja</h1>
          <p className="text-gray-500 text-sm mt-1">{jobs.length} lowongan</p>
        </div>
        <div className="flex items-center gap-2 self-start sm:self-auto">
          <Link to="/jobs" target="_blank" className="btn-secondary flex items-center gap-1.5 text-sm py-2 px-3">
            <ExternalLink className="w-4 h-4" /><span className="hidden sm:inline">Lihat Publik</span>
          </Link>
          <button onClick={() => openModal()} className="btn-primary flex items-center gap-1.5 text-sm">
            <Plus className="w-4 h-4" /> Tambah Lowongan
          </button>
        </div>
      </div>

      {/* Search */}
      <div className="card p-4">
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Cari lowongan..." className="input-field pl-10" />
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
            <Briefcase className="w-12 h-12 text-gray-200 mx-auto mb-3" />
            <p className="text-gray-400">Tidak ada lowongan di kategori ini</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-50">
            {filtered.map(j => {
              const displayStatus = getJobDisplayStatus(j)
              const isPending = j.status === 'pending_payment' || j.status === 'pending_review'
              return (
              <div key={j.id} className="flex flex-col sm:flex-row sm:items-center gap-3 p-4 sm:p-5 hover:bg-gray-50">
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <div className="w-10 h-10 sm:w-12 sm:h-12 bg-green-100 rounded-xl flex items-center justify-center flex-shrink-0">
                      <Building2 className="w-5 h-5 sm:w-6 sm:h-6 text-green-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-dark-800 text-sm truncate">{j.title}</p>
                      <div className="flex items-center gap-2 mt-0.5 text-xs text-gray-400 flex-wrap">
                        <span className="flex items-center gap-1"><Building2 className="w-3 h-3" />{j.company}</span>
                        {j.location && <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{j.location}</span>}
                      </div>
                      {j.job_packages && (
                        <p className="text-xs text-green-600 mt-0.5">
                          Paket: {j.job_packages.name} · {j.job_packages.duration_days} hari
                          {j.job_packages.price > 0 && ` · Rp ${j.job_packages.price.toLocaleString('id-ID')}`}
                        </p>
                      )}
                      {j.expires_at && (
                        <p className={`text-xs mt-0.5 flex items-center gap-1 ${displayStatus?.isExpired ? 'text-red-500' : 'text-gray-400'}`}>
                          <Clock className="w-3 h-3" />
                          {displayStatus?.isExpired
                            ? `Berakhir: ${formatExpiry(j.expires_at)}`
                            : `Aktif s.d. ${formatExpiry(j.expires_at)} (${displayStatus?.daysLeft} hari lagi)`
                          }
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 flex-wrap">
                    {/* Bukti bayar */}
                    {j.transactions?.proof_url && (
                      <button onClick={() => setProofModal(j.transactions.proof_url)}
                        className="flex items-center gap-1 text-xs text-blue-500 hover:text-blue-700">
                        <Eye className="w-3.5 h-3.5" /> Bukti
                      </button>
                    )}

                    {/* Status badge */}
                    {displayStatus && (
                      <span className={`badge ${displayStatus.className}`}>{displayStatus.label}</span>
                    )}

                    {/* Actions */}
                    <div className="flex gap-1.5">
                      {/* Tombol lamaran */}
                      <button
                        onClick={() => setViewingApps(j)}
                        className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-primary-50 text-primary-600 hover:bg-primary-100 text-xs font-medium"
                        title="Lihat lamaran masuk"
                      >
                        <Users className="w-3.5 h-3.5" />
                        {appCounts[j.id] > 0 && (
                          <span className="bg-primary-500 text-white rounded-full px-1.5 py-0.5 text-xs font-bold leading-none">
                            {appCounts[j.id]}
                          </span>
                        )}
                      </button>
                      {isPending && (
                        <>
                          <button onClick={() => handleActivate(j)}
                            className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-green-50 text-green-600 hover:bg-green-100 text-xs font-medium">
                            <CheckCircle className="w-3.5 h-3.5" /> Aktifkan
                          </button>
                          <button onClick={() => { setRejectModal(j); setRejectReason('') }}
                            className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-red-50 text-red-500 hover:bg-red-100 text-xs font-medium">
                            <XCircle className="w-3.5 h-3.5" /> Tolak
                          </button>
                        </>
                      )}
                      <button onClick={() => openModal(j)} className="p-2 rounded-lg text-blue-500 hover:bg-blue-50">
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button onClick={() => handleDelete(j.id)} className="p-2 rounded-lg text-red-500 hover:bg-red-50">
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

      {/* Modal Edit/Tambah */}
      {modal && (
        <div style={{ padding: "20px"}} className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center p-0 sm:p-6">
          <div style={{ scrollbarWidth: "none"}} className="bg-white rounded-t-3xl sm:rounded-2xl shadow-2xl w-full sm:max-w-lg max-h-[94vh] sm:max-h-[88vh] overflow-y-auto flex flex-col">
            {/* Header */}
            <div style={{ background: "#eeeeee"}} className="flex items-center justify-between px-5 py-4 sm:px-7 sm:py-5 border-b border-gray-100 sticky top-0 bg-white/95 backdrop-blur-sm z-10 rounded-t-3xl sm:rounded-t-2xl">
              <div>
                <h2 className="text-base sm:text-lg font-bold text-gray-900">{editing ? 'Edit Lowongan' : 'Tambah Lowongan'}</h2>
                <p className="text-xs text-gray-400 mt-0.5">{editing ? 'Perbarui detail lowongan' : 'Isi detail lowongan baru'}</p>
              </div>
              <button onClick={() => setModal(false)} className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-colors">
                <X className="w-4 h-4 text-gray-500" />
              </button>
            </div>

            {/* Body */}
            <div className="px-5 py-5 sm:px-7 sm:py-6 space-y-5 flex-1">
              <div>
                <label className="label">Posisi <span className="text-red-500">*</span></label>
                <input value={form.title} onChange={e => setForm({...form, title: e.target.value})} className="input-field" placeholder="Nama posisi pekerjaan..." />
              </div>
              <div>
                <label className="label">Perusahaan <span className="text-red-500">*</span></label>
                <input value={form.company} onChange={e => setForm({...form, company: e.target.value})} className="input-field" placeholder="Nama perusahaan..." />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="label">Lokasi</label>
                  <input value={form.location} onChange={e => setForm({...form, location: e.target.value})} className="input-field" placeholder="Jakarta, Remote..." />
                </div>
                <div>
                  <label className="label">Tipe</label>
                  <select value={form.type} onChange={e => setForm({...form, type: e.target.value})} className="input-field">
                    <option>Full-time</option><option>Part-time</option><option>Remote</option><option>Internship</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="label">Gaji</label>
                  <input value={form.salary} onChange={e => setForm({...form, salary: e.target.value})} placeholder="Rp 5jt - 10jt" className="input-field" />
                </div>
                <div>
                  <label className="label">Status</label>
                  <select value={form.status} onChange={e => setForm({...form, status: e.target.value})} className="input-field">
                    <option value="active">Aktif</option>
                    <option value="pending_review">Menunggu Review</option>
                    <option value="pending_payment">Menunggu Pembayaran</option>
                    <option value="rejected">Ditolak</option>
                    <option value="closed">Tutup</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="label">Deskripsi</label>
                <textarea value={form.description} onChange={e => setForm({...form, description: e.target.value})} rows={4} className="input-field resize-none" placeholder="Deskripsi lengkap lowongan..." />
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
                  <h2 className="text-base font-bold text-gray-900">Tolak Lowongan</h2>
                  <p className="text-xs text-gray-400 mt-0.5 max-w-[200px] truncate">{rejectModal.title}</p>
                </div>
              </div>
              <button onClick={() => setRejectModal(null)} className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-colors">
                <X className="w-4 h-4 text-gray-500" />
              </button>
            </div>

            {/* Body */}
            <div className="px-5 py-5 sm:px-7 sm:py-6 space-y-4">
              <p className="text-sm text-gray-600">Tindakan ini akan menolak pengajuan lowongan ini. Alumni akan menerima notifikasi beserta alasan penolakan.</p>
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
                <XCircle className="w-4 h-4" /> Tolak Lowongan
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Bukti Bayar */}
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
      </>)}
    </div>
  )
}
