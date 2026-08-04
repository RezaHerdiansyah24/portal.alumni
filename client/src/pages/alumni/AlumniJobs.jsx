import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../contexts/AuthContext'
import {
  Briefcase, Plus, Pencil, Trash2, X, MapPin, Building2, ArrowLeft, ArrowRight,
  RefreshCw, Clock, AlertCircle, Users, FileText, Download, Eye, CheckCircle,
  XCircle, ChevronDown, ChevronUp, Phone, Mail
} from 'lucide-react'
import { Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import PackageSelector from '../../components/shared/PackageSelector'
import PaymentStep from '../../components/shared/PaymentStep'
import { notifyNewJob, notifyNewPayment } from '../../lib/notifications'
import { getJobDisplayStatus, formatExpiry, getDaysLeft } from '../../lib/jobUtils'

const API_URL = import.meta.env.VITE_API_URL

const EMPTY = { title: '', company: '', location: '', type: 'Full-time', salary: '', description: '' }

const APP_STATUS_MAP = {
  pending:  { label: 'Menunggu',  className: 'bg-yellow-100 text-yellow-700' },
  reviewed: { label: 'Direview',  className: 'bg-blue-100 text-blue-700' },
  accepted: { label: 'Diterima',  className: 'bg-green-100 text-green-700' },
  rejected: { label: 'Ditolak',   className: 'bg-red-100 text-red-700' },
}

// ── Applicant Card ──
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
        {/* Info — stack vertically so nothing overflows */}
        <div className="flex-1 min-w-0">
          <p className="font-semibold text-dark-800 text-sm truncate">{app.full_name}</p>
          <p className="text-gray-400 text-xs truncate flex items-center gap-1">
            <Mail className="w-3 h-3 flex-shrink-0" />
            <span className="truncate">{app.email}</span>
          </p>
          {app.phone && (
            <p className="text-gray-400 text-xs flex items-center gap-1">
              <Phone className="w-3 h-3 flex-shrink-0" />
              <span>{app.phone}</span>
            </p>
          )}
        </div>
        {/* Status + chevron — fixed width, no shrink */}
        <div className="flex items-center gap-1.5 flex-shrink-0">
          <span className={`text-xs font-semibold px-2 py-0.5 rounded-full whitespace-nowrap ${status.className}`}>
            {status.label}
          </span>
          {expanded ? <ChevronUp className="w-4 h-4 text-gray-400" /> : <ChevronDown className="w-4 h-4 text-gray-400" />}
        </div>
      </div>

      {expanded && (
        <div className="border-t border-gray-100 px-4 pb-4 pt-3 space-y-4">
          {/* Cover letter */}
          {app.cover_letter && (
            <div>
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Cover Letter</p>
              <p className="text-sm text-gray-700 leading-relaxed bg-gray-50 rounded-xl p-3 whitespace-pre-line">
                {app.cover_letter}
              </p>
            </div>
          )}

          {/* Dokumen */}
          {app.documents?.length > 0 && (
            <div>
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Dokumen</p>
              <div className="space-y-2">
                {app.documents.map((doc, i) => (
                  <a
                    key={i}
                    href={`${API_URL}/uploads/${doc.file_id}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2.5 p-2.5 bg-gray-50 rounded-xl border border-gray-100 hover:border-primary-200 hover:bg-primary-50 transition-all group"
                  >
                    <FileText className="w-4 h-4 text-primary-500 flex-shrink-0" />
                    <span className="flex-1 text-sm text-dark-700 truncate">{doc.name}</span>
                    <Download className="w-3.5 h-3.5 text-gray-400 group-hover:text-primary-500 transition-colors flex-shrink-0" />
                  </a>
                ))}
              </div>
            </div>
          )}

          {/* Ubah status */}
          <div>
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Ubah Status</p>
            <div className="flex gap-2 flex-wrap">
              {[
                { value: 'reviewed', label: 'Direview', icon: Eye,          cls: 'bg-blue-50 text-blue-600 hover:bg-blue-100' },
                { value: 'accepted', label: 'Terima',   icon: CheckCircle,  cls: 'bg-green-50 text-green-600 hover:bg-green-100' },
                { value: 'rejected', label: 'Tolak',    icon: XCircle,      cls: 'bg-red-50 text-red-500 hover:bg-red-100' },
              ].map(s => (
                <button
                  key={s.value}
                  onClick={() => handleStatus(s.value)}
                  disabled={updating || app.status === s.value}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors disabled:opacity-40 ${s.cls}`}
                >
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

// ── Applicants Panel (per loker) ──
function ApplicationsPanel({ job, onBack }) {
  const [apps, setApps] = useState([])
  const [loading, setLoading] = useState(true)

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

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <button onClick={onBack} className="p-2 rounded-xl hover:bg-gray-100 transition-colors">
          <ArrowLeft className="w-4 h-4 text-gray-500" />
        </button>
        <div>
          <h2 className="font-bold text-dark-800">Lamaran Masuk</h2>
          <p className="text-gray-500 text-sm">{job.title} · {job.company}</p>
        </div>
        <span className="ml-auto bg-primary-100 text-primary-700 text-xs font-bold px-2.5 py-1 rounded-full">
          {apps.length} pelamar
        </span>
      </div>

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
      ) : (
        <div className="space-y-3">
          {apps.map(app => (
            <ApplicantCard key={app.id} app={app} onStatusChange={fetchApps} />
          ))}
        </div>
      )}
    </div>
  )
}

function StepBar({ step, isFree }) {
  const steps = isFree ? ['Pilih Paket', 'Detail Loker'] : ['Pilih Paket', 'Detail Loker', 'Pembayaran']
  return (
    <div className="flex items-center gap-2 mb-6">
      {steps.map((s, i) => (
        <div key={s} className="flex items-center gap-2 flex-1">
          <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0
            ${i + 1 < step ? 'bg-green-500 text-white' : i + 1 === step ? 'bg-primary-500 text-white' : 'bg-gray-200 text-gray-400'}`}>
            {i + 1 < step ? '✓' : i + 1}
          </div>
          <span className={`text-xs font-medium hidden sm:block ${i + 1 === step ? 'text-dark-800' : 'text-gray-400'}`}>{s}</span>
          {i < steps.length - 1 && <div className={`flex-1 h-0.5 ${i + 1 < step ? 'bg-green-500' : 'bg-gray-200'}`} />}
        </div>
      ))}
    </div>
  )
}

export default function AlumniJobs() {
  const { profile } = useAuth()
  const [jobs, setJobs]             = useState([])
  const [loading, setLoading]       = useState(true)
  const [modal, setModal]           = useState(false)
  const [isRenew, setIsRenew]       = useState(false)
  const [renewJob, setRenewJob]     = useState(null)
  const [editing, setEditing]       = useState(null)
  const [step, setStep]             = useState(1)
  const [packages, setPackages]     = useState([])
  const [pkgLoading, setPkgLoading] = useState(false)
  const [selectedPkg, setSelectedPkg] = useState(null)
  const [form, setForm]             = useState(EMPTY)
  const [proofUrl, setProofUrl]     = useState(null)
  const [saving, setSaving]         = useState(false)
  const [viewingApps, setViewingApps] = useState(null) // job yang sedang dilihat lamarannya

  useEffect(() => { if (profile) fetchJobs() }, [profile])

  const fetchJobs = async () => {
    setLoading(true)
    const { data } = await supabase.from('job_vacancies')
      .select('*, job_packages(name, price, duration_days)')
      .eq('created_by', profile.id)
      .order('created_at', { ascending: false })
    setJobs(data || [])
    setLoading(false)
  }
  const fetchPackages = async () => {
    setPkgLoading(true)
    const { data } = await supabase.from('job_packages').select('*').eq('is_active', true).order('sort_order')
    setPackages(data || [])
    setPkgLoading(false)
  }

  const openCreate = () => {
    setEditing(null); setIsRenew(false); setRenewJob(null)
    setStep(1); setSelectedPkg(null)
    setForm(EMPTY); setProofUrl(null)
    fetchPackages(); setModal(true)
  }

  const openEdit = (item) => {
    setEditing(item); setIsRenew(false); setRenewJob(null)
    setStep(2); setSelectedPkg(null)
    setForm({ ...item }); setProofUrl(null)
    setModal(true)
  }

  const openRenew = (item) => {
    setRenewJob(item); setIsRenew(true); setEditing(null)
    setStep(1); setSelectedPkg(null); setProofUrl(null)
    fetchPackages(); setModal(true)
  }

  const isFree = selectedPkg?.price === 0

  const handleSubmit = async () => {
    if (!isRenew && !editing && (!form.title || !form.company)) {
      toast.error('Posisi dan perusahaan wajib diisi'); return
    }
    if (!isFree && !proofUrl) { toast.error('Upload bukti bayar terlebih dahulu'); return }
    setSaving(true)
    try {
      if (isRenew && renewJob) {
        // Perpanjang: buat transaksi baru, reset status ke pending
        const newStatus = isFree ? 'pending_review' : 'pending_payment'
        const { error } = await supabase.from('job_vacancies').update({
          status: newStatus, package_id: selectedPkg?.id,
          expires_at: null, activated_at: null
        }).eq('id', renewJob.id)
        if (error) throw error
        if (!isFree && selectedPkg) {
          await supabase.from('transactions').insert({
            user_id: profile.id, type: 'job', reference_id: renewJob.id,
            package_id: selectedPkg.id,
            package_snapshot: { name: selectedPkg.name, price: selectedPkg.price, duration_days: selectedPkg.duration_days },
            amount: selectedPkg.price, payment_method: 'manual_transfer',
            payment_status: 'pending', proof_url: proofUrl
          })
          // Notifikasi ke super admin: pembayaran masuk
          try { await notifyNewPayment({ alumniName: profile.full_name || 'Alumni', amount: selectedPkg.price, type: 'job' }) } catch (_) {}
        }
        // Notifikasi ke admin: ada perpanjangan loker
        try { await notifyNewJob({ alumniName: profile.full_name || 'Alumni', jobTitle: renewJob.title }) } catch (_) {}
        toast.success(isFree ? 'Pengajuan perpanjangan dikirim!' : 'Perpanjangan diajukan! Menunggu verifikasi pembayaran.')
      } else if (editing) {
        await supabase.from('job_vacancies').update({
          title: form.title, company: form.company, location: form.location,
          type: form.type, salary: form.salary, description: form.description
        }).eq('id', editing.id)
        toast.success('Lowongan berhasil diperbarui!')
      } else {
        const newStatus = isFree ? 'pending_review' : 'pending_payment'
        const { data: newJob, error: jobErr } = await supabase.from('job_vacancies').insert({
          title: form.title, company: form.company, location: form.location,
          type: form.type, salary: form.salary, description: form.description,
          status: newStatus, package_id: selectedPkg?.id, created_by: profile.id
        }).select().single()
        if (jobErr) throw jobErr
        if (!isFree && selectedPkg) {
          const { data: trx, error: trxErr } = await supabase.from('transactions').insert({
            user_id: profile.id, type: 'job', reference_id: newJob.id,
            package_id: selectedPkg.id,
            package_snapshot: { name: selectedPkg.name, price: selectedPkg.price, duration_days: selectedPkg.duration_days },
            amount: selectedPkg.price, payment_method: 'manual_transfer',
            payment_status: 'pending', proof_url: proofUrl
          }).select().single()
          if (trxErr) throw trxErr
          await supabase.from('job_vacancies').update({ transaction_id: trx.id }).eq('id', newJob.id)
          // Notifikasi ke super admin: pembayaran masuk
          try { await notifyNewPayment({ alumniName: profile.full_name || 'Alumni', amount: selectedPkg.price, type: 'job' }) } catch (_) {}
        }
        // Notifikasi ke admin: ada loker baru
        try { await notifyNewJob({ alumniName: profile.full_name || 'Alumni', jobTitle: form.title }) } catch (_) {}
        toast.success(isFree ? 'Lowongan dikirim untuk direview!' : 'Pengajuan dikirim! Admin akan memverifikasi pembayaran.')
      }
      setModal(false)
      fetchJobs()
    } catch (err) {
      toast.error(err.message)
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id) => {
    if (!confirm('Hapus lowongan ini?')) return
    await supabase.from('job_vacancies').delete().eq('id', id)
    toast.success('Berhasil dihapus')
    fetchJobs()
  }

  const modalTitle = isRenew ? 'Perpanjang Masa Loker' : editing ? 'Edit Lowongan' : 'Posting Lowongan Baru'

  // Tampilkan panel lamaran masuk
  if (viewingApps) {
    return <ApplicationsPanel job={viewingApps} onBack={() => setViewingApps(null)} />
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-dark-800">Lowongan Kerja Saya</h1>
          <p className="text-gray-500 text-sm mt-1">
            Lowongan aktif tampil di <Link to="/jobs" className="text-primary-500 hover:underline" target="_blank">halaman publik</Link>
          </p>
        </div>
        <button onClick={openCreate} className="btn-primary flex items-center gap-1.5 text-sm self-start sm:self-auto">
          <Plus className="w-4 h-4" /> Posting Lowongan
        </button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-48">
          <div className="animate-spin rounded-full h-8 w-8 border-4 border-primary-500 border-t-transparent" />
        </div>
      ) : jobs.length === 0 ? (
        <div className="card p-12 text-center">
          <Briefcase className="w-14 h-14 text-gray-200 mx-auto mb-4" />
          <h3 className="font-semibold text-dark-800 mb-2">Belum ada lowongan</h3>
          <p className="text-gray-400 text-sm mb-5">Bantu sesama alumni dengan berbagi informasi lowongan kerja</p>
          <button onClick={openCreate} className="btn-primary mx-auto flex items-center gap-2">
            <Plus className="w-4 h-4" /> Posting Lowongan Pertama
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {jobs.map(j => {
            const displayStatus = getJobDisplayStatus(j)
            const canEdit = ['draft', 'rejected', 'pending_review'].includes(j.status)
            const canRenew = ['expired', 'active'].includes(j.status) || (j.status === 'active' && displayStatus?.isExpired)
            const daysLeft = getDaysLeft(j.expires_at)
            return (
              <div key={j.id} className="card p-4">
                {/* Top row: icon + title + status badge */}
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 bg-green-100 rounded-xl flex items-center justify-center flex-shrink-0">
                    <Building2 className="w-5 h-5 text-green-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-semibold text-dark-800 leading-tight">{j.title}</h3>
                      {displayStatus && (
                        <span className={`badge flex-shrink-0 text-xs ${displayStatus.className}`}>{displayStatus.label}</span>
                      )}
                    </div>
                    {/* Company + location in one line */}
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 mt-1 text-xs text-gray-500">
                      <span className="flex items-center gap-1 truncate"><Building2 className="w-3 h-3 flex-shrink-0" />{j.company}</span>
                      {j.location && <span className="flex items-center gap-1"><MapPin className="w-3 h-3 flex-shrink-0" />{j.location}</span>}
                    </div>
                    {/* Package + expiry in one line */}
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 mt-1">
                      {j.job_packages && (
                        <span className="text-xs text-green-600">
                          {j.job_packages.name} · {j.job_packages.duration_days} hari
                        </span>
                      )}
                      {j.expires_at && (
                        <span className={`text-xs flex items-center gap-1 ${displayStatus?.isExpired ? 'text-red-500' : daysLeft <= 7 ? 'text-orange-500' : 'text-gray-400'}`}>
                          <Clock className="w-3 h-3 flex-shrink-0" />
                          {displayStatus?.isExpired
                            ? `Berakhir ${formatExpiry(j.expires_at)}`
                            : `s.d. ${formatExpiry(j.expires_at)} · ${daysLeft}h lagi`
                          }
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Alerts */}
                {j.rejection_reason && (
                  <div className="mt-3 flex items-start gap-2 p-2.5 bg-red-50 rounded-xl">
                    <AlertCircle className="w-3.5 h-3.5 text-red-500 flex-shrink-0 mt-0.5" />
                    <p className="text-xs text-red-600">{j.rejection_reason}</p>
                  </div>
                )}
                {!displayStatus?.isExpired && daysLeft !== null && daysLeft <= 7 && daysLeft > 0 && (
                  <div className="mt-2 flex items-center gap-2 p-2.5 bg-orange-50 rounded-xl">
                    <AlertCircle className="w-3.5 h-3.5 text-orange-500 flex-shrink-0" />
                    <p className="text-xs text-orange-600">Loker berakhir dalam {daysLeft} hari. Perpanjang sekarang!</p>
                  </div>
                )}

                {/* Action buttons — 2 columns on mobile */}
                <div className="grid grid-cols-2 gap-2 mt-3 pt-3 border-t border-gray-50">
                  {j.status === 'active' && (
                    <button
                      onClick={() => setViewingApps(j)}
                      className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-primary-50 text-primary-600 hover:bg-primary-100 transition-colors text-xs font-semibold"
                    >
                      <Users className="w-3.5 h-3.5" /> Lihat Lamaran
                    </button>
                  )}
                  {canEdit && (
                    <button
                      onClick={() => openEdit(j)}
                      className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-gray-100 text-gray-600 hover:bg-gray-200 transition-colors text-xs font-semibold"
                    >
                      <Pencil className="w-3.5 h-3.5" /> Edit
                    </button>
                  )}
                  {canRenew && (
                    <button
                      onClick={() => openRenew(j)}
                      className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-green-50 text-green-600 hover:bg-green-100 transition-colors text-xs font-semibold"
                    >
                      <RefreshCw className="w-3.5 h-3.5" /> Perpanjang
                    </button>
                  )}
                  <button
                    onClick={() => handleDelete(j.id)}
                    className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-red-500 hover:bg-red-50 transition-colors text-xs font-semibold"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Hapus
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Multi-step Modal */}
      {modal && (
        <div style={{ padding: "20px"}} className="fixed inset-0 bg-black/50 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div style={{ scrollbarWidth: "none"}} className="bg-white rounded-t-2xl sm:rounded-2xl shadow-2xl w-full sm:max-w-2xl max-h-[92vh] overflow-y-auto">
            <div style={{ background: "#eeeeee"}} className="flex items-center justify-between p-4 sm:p-6 border-b sticky top-0 bg-white z-10">
              <h2 className="font-bold text-dark-800">{modalTitle}</h2>
              <button onClick={() => setModal(false)} className="p-1.5 rounded-lg hover:bg-gray-100"><X className="w-5 h-5" /></button>
            </div>
            <div className="p-4 sm:p-6">
              {!editing && <StepBar step={step} isFree={isFree} />}

              {/* Step 1: Pilih Paket */}
              {step === 1 && !editing && (
                <div>
                  <h3 className="font-semibold text-dark-800 mb-1">
                    {isRenew ? 'Pilih Paket Perpanjangan' : 'Pilih Paket Loker'}
                  </h3>
                  {isRenew && renewJob && (
                    <div className="mb-4 p-3 bg-green-50 border border-green-100 rounded-xl">
                      <p className="text-sm text-green-700">Perpanjang: <strong>{renewJob.title}</strong> di {renewJob.company}</p>
                    </div>
                  )}
                  <p className="text-gray-400 text-sm mb-5">Pilih durasi tayang yang sesuai</p>
                  <PackageSelector
                    packages={packages}
                    selectedId={selectedPkg?.id}
                    onSelect={setSelectedPkg}
                    loading={pkgLoading}
                    type="job"
                  />
                  <div className="flex justify-end mt-6">
                    <button onClick={() => isRenew ? (isFree ? handleSubmit() : setStep(3)) : setStep(2)}
                      disabled={!selectedPkg || saving}
                      className="btn-primary flex items-center gap-2 disabled:opacity-50">
                      {isRenew
                        ? (isFree ? (saving ? 'Mengirim...' : 'Kirim Pengajuan') : (<>Lanjut ke Pembayaran <ArrowRight className="w-4 h-4" /></>))
                        : (<>Lanjut <ArrowRight className="w-4 h-4" /></>)
                      }
                    </button>
                  </div>
                </div>
              )}

              {/* Step 2: Form Loker */}
              {(step === 2 || editing) && !isRenew && (
                <div className="space-y-4">
                  {selectedPkg && (
                    <div className="bg-green-50 border border-green-100 rounded-xl p-3 flex items-center justify-between">
                      <span className="text-sm text-green-700 font-medium">Paket: {selectedPkg.name} · {selectedPkg.duration_days} hari</span>
                      <span className="text-sm font-bold text-green-600">
                        {selectedPkg.price === 0 ? 'Gratis' : `Rp ${selectedPkg.price.toLocaleString('id-ID')}`}
                      </span>
                    </div>
                  )}
                  <div>
                    <label className="label">Posisi <span className="text-red-500">*</span></label>
                    <input value={form.title} onChange={e => setForm({...form, title: e.target.value})} placeholder="Software Engineer" className="input-field" />
                  </div>
                  <div>
                    <label className="label">Perusahaan <span className="text-red-500">*</span></label>
                    <input value={form.company} onChange={e => setForm({...form, company: e.target.value})} placeholder="PT. ABC" className="input-field" />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="label">Lokasi</label>
                      <input value={form.location} onChange={e => setForm({...form, location: e.target.value})} placeholder="Jakarta" className="input-field" />
                    </div>
                    <div>
                      <label className="label">Tipe</label>
                      <select value={form.type} onChange={e => setForm({...form, type: e.target.value})} className="input-field">
                        <option>Full-time</option><option>Part-time</option><option>Remote</option><option>Internship</option>
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="label">Gaji</label>
                    <input value={form.salary} onChange={e => setForm({...form, salary: e.target.value})} placeholder="Rp 5jt - 10jt" className="input-field" />
                  </div>
                  <div>
                    <label className="label">Deskripsi Pekerjaan</label>
                    <textarea value={form.description} onChange={e => setForm({...form, description: e.target.value})} rows={4} className="input-field resize-none" placeholder="Tulis deskripsi lengkap, kualifikasi, dll." />
                  </div>
                  <div className="flex gap-3 pt-2">
                    {!editing && (
                      <button onClick={() => setStep(1)} className="btn-secondary flex items-center gap-2">
                        <ArrowLeft className="w-4 h-4" /> Kembali
                      </button>
                    )}
                    <button
                      onClick={() => {
                        if (!form.title || !form.company) { toast.error('Posisi dan perusahaan wajib diisi'); return }
                        if (editing || isFree) { handleSubmit() } else { setStep(3) }
                      }}
                      disabled={saving}
                      className="btn-primary flex-1 flex items-center justify-center gap-2"
                    >
                      {saving ? 'Menyimpan...' : (editing || isFree) ? 'Simpan' : (<>Lanjut ke Pembayaran <ArrowRight className="w-4 h-4" /></>)}
                    </button>
                  </div>
                </div>
              )}

              {/* Step 3: Pembayaran */}
              {step === 3 && !editing && (
                <div>
                  <PaymentStep pkg={selectedPkg} onProofUploaded={setProofUrl} onBack={() => setStep(isRenew ? 1 : 2)} disabled={saving} />
                  <div className="flex gap-3 mt-6">
                    <button onClick={() => setStep(isRenew ? 1 : 2)} className="btn-secondary flex items-center gap-2">
                      <ArrowLeft className="w-4 h-4" /> Kembali
                    </button>
                    <button onClick={handleSubmit} disabled={saving || !proofUrl} className="btn-primary flex-1 disabled:opacity-50">
                      {saving ? 'Mengirim...' : 'Kirim Pengajuan'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
