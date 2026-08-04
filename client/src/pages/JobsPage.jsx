import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import Navbar from '../components/landing/Navbar'
import Footer from '../components/landing/Footer'
import { getPageHeaderBg } from '../lib/pageHeaderBg'
import axios from 'axios'
import toast from 'react-hot-toast'
import {
  Briefcase, MapPin, Clock, Search, ChevronRight,
  Building2, DollarSign, Filter, X, ArrowRight,
  Calendar, Users, TrendingUp, Bookmark,
  Send, FileText, Phone, Mail, Upload, CheckCircle, LogIn
} from 'lucide-react'

const API_URL = import.meta.env.VITE_API_URL

const JOB_TYPES = ['Semua', 'Full-time', 'Part-time', 'Remote', 'Internship']

const TYPE_COLORS = {
  'Full-time':  'bg-blue-100 text-blue-700',
  'Part-time':  'bg-purple-100 text-purple-700',
  'Remote':     'bg-green-100 text-green-700',
  'Internship': 'bg-orange-100 text-orange-700',
}

function timeAgo(dateStr) {
  const diff = Math.floor((Date.now() - new Date(dateStr)) / 86400000)
  if (diff === 0) return 'Hari ini'
  if (diff === 1) return '1 hari lalu'
  if (diff < 30) return `${diff} hari lalu`
  if (diff < 60) return '1 bulan lalu'
  return new Date(dateStr).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })
}

// ── Job Card ──
function JobCard({ job, onClick, featured = false }) {
  if (featured) {
    return (
      <div
        onClick={() => onClick(job)}
        className="group cursor-pointer bg-white rounded-2xl border border-gray-100 hover:shadow-lg hover:border-primary-200 transition-all duration-300 p-6 flex flex-col sm:flex-row gap-5"
      >
        {/* Company icon */}
        <div className="w-16 h-16 bg-gradient-to-br from-primary-100 to-primary-200 rounded-2xl flex items-center justify-center flex-shrink-0">
          <Building2 className="w-8 h-8 text-primary-600" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-start justify-between gap-3 mb-2">
            <div>
              <span className={`badge text-xs font-semibold mb-1 ${TYPE_COLORS[job.type] || 'bg-gray-100 text-gray-600'}`}>
                {job.type}
              </span>
              <h3 className="font-bold text-dark-800 text-lg leading-tight group-hover:text-primary-500 transition-colors">
                {job.title}
              </h3>
              <p className="text-gray-500 text-sm font-medium mt-0.5">{job.company}</p>
            </div>
            <button
              onClick={e => e.stopPropagation()}
              className="p-2 rounded-xl text-gray-300 hover:text-primary-500 hover:bg-primary-50 transition-colors flex-shrink-0"
            >
              <Bookmark className="w-4 h-4" />
            </button>
          </div>
          <div className="flex flex-wrap gap-4 text-sm text-gray-500 mb-4">
            {job.location && (
              <span className="flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-gray-400" />{job.location}
              </span>
            )}
            {job.salary && (
              <span className="flex items-center gap-1.5">
                <DollarSign className="w-3.5 h-3.5 text-gray-400" />{job.salary}
              </span>
            )}
            <span className="flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-gray-400" />{timeAgo(job.created_at)}
            </span>
          </div>
          {job.description && (
            <p className="text-gray-500 text-sm line-clamp-2 mb-4">{job.description}</p>
          )}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            {job.profiles && (
              <div className="flex flex-wrap items-center gap-1 text-xs text-gray-400 min-w-0">
                <Users className="w-3 h-3 flex-shrink-0" />
                <span className="truncate">Dibagikan oleh {job.profiles.full_name}</span>
                {job.profiles.units?.length > 0 && (
                  <span className="px-1.5 py-0.5 bg-primary-100 text-primary-700 rounded text-xs font-semibold flex-shrink-0">
                    {job.profiles.units.slice(0, 2).join('+')}
                  </span>
                )}
              </div>
            )}
            <span className="text-primary-500 text-sm font-semibold flex items-center gap-1 group-hover:gap-2 transition-all flex-shrink-0 whitespace-nowrap">
              Lihat Detail <ArrowRight className="w-4 h-4" />
            </span>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div
      onClick={() => onClick(job)}
      className="group cursor-pointer bg-white rounded-2xl border border-gray-100 hover:shadow-md hover:border-primary-200 transition-all duration-300 p-5 flex flex-col"
    >
      <div className="flex items-start gap-3 mb-3">
        <div className="w-12 h-12 bg-gradient-to-br from-primary-50 to-primary-100 rounded-xl flex items-center justify-center flex-shrink-0">
          <Building2 className="w-6 h-6 text-primary-500" />
        </div>
        <div className="flex-1 min-w-0">
          <span className={`badge text-xs font-semibold mb-1 ${TYPE_COLORS[job.type] || 'bg-gray-100 text-gray-600'}`}>
            {job.type}
          </span>
          <h3 className="font-semibold text-dark-800 text-sm leading-snug group-hover:text-primary-500 transition-colors line-clamp-2">
            {job.title}
          </h3>
          <p className="text-gray-500 text-xs mt-0.5 truncate">{job.company}</p>
        </div>
      </div>
      <div className="space-y-1.5 mb-4 flex-1">
        {job.location && (
          <div className="flex items-center gap-1.5 text-xs text-gray-500">
            <MapPin className="w-3 h-3 text-gray-400 flex-shrink-0" />
            <span className="truncate">{job.location}</span>
          </div>
        )}
        {job.salary && (
          <div className="flex items-center gap-1.5 text-xs text-gray-500">
            <DollarSign className="w-3 h-3 text-gray-400 flex-shrink-0" />{job.salary}
          </div>
        )}
        <div className="flex items-center gap-1.5 text-xs text-gray-400">
          <Clock className="w-3 h-3 flex-shrink-0" />{timeAgo(job.created_at)}
        </div>
      </div>
      <div className="pt-3 border-t border-gray-50 flex items-center justify-between">
        {job.profiles?.units?.length > 0 && (
          <div className="flex gap-1">
            {job.profiles.units.slice(0, 2).map(u => (
              <span key={u} className="px-1.5 py-0.5 bg-primary-50 text-primary-600 rounded text-xs font-semibold">{u}</span>
            ))}
          </div>
        )}
        <span className="text-primary-500 text-xs font-semibold flex items-center gap-1 group-hover:gap-2 transition-all ml-auto">
          Detail <ArrowRight className="w-3 h-3" />
        </span>
      </div>
    </div>
  )
}

// ── Sidebar recent ──
function SidebarJobCard({ job, onClick }) {
  return (
    <div onClick={() => onClick(job)} className="flex gap-3 p-3 rounded-xl hover:bg-gray-50 cursor-pointer group transition-colors">
      <div className="w-10 h-10 bg-primary-50 rounded-xl flex items-center justify-center flex-shrink-0">
        <Building2 className="w-5 h-5 text-primary-500" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-dark-800 line-clamp-1 group-hover:text-primary-500 transition-colors">{job.title}</p>
        <p className="text-xs text-gray-400 truncate">{job.company}</p>
        <p className="text-xs text-gray-400 mt-0.5 flex items-center gap-1">
          <Clock className="w-3 h-3" />{timeAgo(job.created_at)}
        </p>
      </div>
    </div>
  )
}

// ── Apply Modal ──
function ApplyModal({ job, user, profile, onClose, onSuccess }) {
  const navigate = useNavigate()
  const [form, setForm] = useState({
    full_name: profile?.full_name || '',
    email: profile?.email || user?.email || '',
    phone: profile?.phone || '',
    cover_letter: '',
  })
  const [docs, setDocs] = useState([]) // [{ name, file }]
  const [uploading, setUploading] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  const addDoc = (e) => {
    const files = Array.from(e.target.files)
    setDocs(prev => [...prev, ...files.map(f => ({ name: f.name, file: f }))])
    e.target.value = ''
  }

  const removeDoc = (idx) => setDocs(prev => prev.filter((_, i) => i !== idx))

  const handleSubmit = async () => {
    if (!form.full_name || !form.email) {
      toast.error('Nama dan email wajib diisi'); return
    }
    setUploading(true)
    try {
      // Upload dokumen ke endpoint /upload-doc
      const uploadedDocs = []
      for (const doc of docs) {
        const fd = new FormData()
        fd.append('file', doc.file)
        try {
          const { data } = await axios.post(`${API_URL}/upload-doc`, fd)
          uploadedDocs.push({ name: doc.name, file_id: data.fileId, type: doc.file.type })
        } catch (uploadErr) {
          const msg = uploadErr.response?.data?.error || uploadErr.message
          throw new Error(`Gagal upload "${doc.name}": ${msg}`)
        }
      }

      const { error } = await supabase.from('job_applications').insert({
        job_id: job.id,
        applicant_id: user.id,
        full_name: form.full_name,
        email: form.email,
        phone: form.phone,
        cover_letter: form.cover_letter,
        documents: uploadedDocs,
        status: 'pending',
      })

      if (error) {
        if (error.code === '23505') {
          toast.error('Anda sudah melamar ke lowongan ini')
        } else {
          throw new Error(error.message)
        }
        return
      }

      setSubmitted(true)
      onSuccess?.()
    } catch (err) {
      toast.error('Gagal mengirim lamaran: ' + err.message)
    } finally {
      setUploading(false)
    }
  }

  // Belum login
  if (!user) {
    return (
      <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm" onClick={onClose}>
        <div className="bg-white rounded-3xl shadow-2xl w-full max-w-sm p-8 text-center" onClick={e => e.stopPropagation()}>
          <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <LogIn className="w-8 h-8 text-primary-500" />
          </div>
          <h3 className="text-xl font-bold text-dark-800 mb-2">Masuk untuk Melamar</h3>
          <p className="text-gray-500 text-sm mb-6">
            Login atau daftar akun alumni untuk bisa melamar ke lowongan ini.
          </p>
          <div className="flex flex-col gap-3">
            <Link
              to="/login"
              className="w-full py-3 bg-primary-500 hover:bg-primary-600 text-white font-semibold rounded-xl transition-colors flex items-center justify-center gap-2"
            >
              <LogIn className="w-4 h-4" /> Login
            </Link>
            <Link
              to="/register"
              className="w-full py-3 border-2 border-gray-200 text-gray-600 hover:border-primary-300 hover:text-primary-600 font-semibold rounded-xl transition-colors"
            >
              Daftar Akun Baru
            </Link>
            <button onClick={onClose} className="text-gray-400 text-sm hover:text-gray-600 transition-colors">
              Batal
            </button>
          </div>
        </div>
      </div>
    )
  }

  // Sudah berhasil submit
  if (submitted) {
    return (
      <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm" onClick={onClose}>
        <div className="bg-white rounded-3xl shadow-2xl w-full max-w-sm p-8 text-center" onClick={e => e.stopPropagation()}>
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle className="w-8 h-8 text-green-500" />
          </div>
          <h3 className="text-xl font-bold text-dark-800 mb-2">Lamaran Terkirim!</h3>
          <p className="text-gray-500 text-sm mb-6">
            Lamaran Anda ke <strong>{job.title}</strong> di {job.company} sudah diterima. Pembuat loker akan menghubungi Anda.
          </p>
          <button onClick={onClose} className="w-full py-3 bg-primary-500 text-white font-semibold rounded-xl hover:bg-primary-600 transition-colors">
            Selesai
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="fixed inset-0 z-[60] flex items-start justify-center p-4 pt-14 bg-black/60 backdrop-blur-sm overflow-y-auto" onClick={onClose}>
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-lg mb-8" onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div className="bg-gradient-to-r from-primary-500 to-primary-600 rounded-t-3xl p-5 text-white">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-white/70 text-xs font-medium mb-0.5">Melamar ke</p>
              <h3 className="text-lg font-bold leading-tight">{job.title}</h3>
              <p className="text-white/80 text-sm">{job.company}</p>
            </div>
            <button onClick={onClose} className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 transition-colors flex-shrink-0">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Form */}
        <div className="p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="label">Nama Lengkap <span className="text-red-500">*</span></label>
              <input
                value={form.full_name}
                onChange={e => setForm(f => ({ ...f, full_name: e.target.value }))}
                className="input-field"
                placeholder="Nama lengkap Anda"
              />
            </div>
            <div>
              <label className="label">Email <span className="text-red-500">*</span></label>
              <input
                type="email"
                value={form.email}
                onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                className="input-field"
                placeholder="email@example.com"
              />
            </div>
          </div>
          <div>
            <label className="label">Nomor Telepon</label>
            <input
              value={form.phone}
              onChange={e => setForm(f => ({ ...f, phone: e.target.value }))}
              className="input-field"
              placeholder="+62 812 xxxx xxxx"
            />
          </div>
          <div>
            <label className="label">Cover Letter / Pesan Lamaran</label>
            <textarea
              value={form.cover_letter}
              onChange={e => setForm(f => ({ ...f, cover_letter: e.target.value }))}
              rows={4}
              className="input-field resize-none"
              placeholder="Ceritakan mengapa Anda tertarik dengan posisi ini dan apa yang membuat Anda cocok..."
            />
          </div>

          {/* Upload dokumen */}
          <div>
            <label className="label">Dokumen Pendukung</label>
            <p className="text-xs text-gray-400 mb-2">CV, portfolio, sertifikat, atau dokumen lainnya (PDF, DOC, JPG — maks 20MB per file)</p>

            {docs.length > 0 && (
              <div className="space-y-2 mb-3">
                {docs.map((doc, idx) => (
                  <div key={idx} className="flex items-center gap-2 p-2.5 bg-gray-50 rounded-xl border border-gray-100">
                    <FileText className="w-4 h-4 text-primary-500 flex-shrink-0" />
                    <span className="flex-1 text-sm text-dark-700 truncate">{doc.name}</span>
                    <button onClick={() => removeDoc(idx)} className="text-gray-400 hover:text-red-500 transition-colors">
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <label className="flex items-center gap-2 px-4 py-2.5 rounded-xl border-2 border-dashed border-gray-200 hover:border-primary-300 cursor-pointer transition-colors text-sm text-gray-500 hover:text-primary-600">
              <Upload className="w-4 h-4" />
              Tambah Dokumen
              <input type="file" multiple accept=".pdf,.doc,.docx,.jpg,.jpeg,.png" onChange={addDoc} className="hidden" />
            </label>
          </div>

          <div className="flex gap-3 pt-2">
            <button onClick={onClose} className="btn-secondary flex-1">Batal</button>
            <button
              onClick={handleSubmit}
              disabled={uploading}
              className="btn-primary flex-1 flex items-center justify-center gap-2 disabled:opacity-60"
            >
              {uploading ? (
                <><div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> Mengirim...</>
              ) : (
                <><Send className="w-4 h-4" /> Kirim Lamaran</>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

// ── Modal Detail ──
function JobModal({ job, onClose, user, profile, appliedIds, onApplied }) {
  const [showApply, setShowApply] = useState(false)
  if (!job) return null

  const alreadyApplied = appliedIds?.has(job.id)

  return (
    <>
    <div className="fixed inset-0 z-50 flex items-start justify-center p-4 pt-16 bg-black/50 overflow-y-auto" onClick={onClose}>
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl mb-8" onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div className="bg-gradient-to-r from-primary-500 to-primary-600 rounded-t-3xl p-6 text-white">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 bg-white/20 rounded-2xl flex items-center justify-center flex-shrink-0">
                <Building2 className="w-7 h-7 text-white" />
              </div>
              <div>
                <h2 className="text-xl font-bold leading-tight">{job.title}</h2>
                <p className="text-white/80 text-sm mt-0.5">{job.company}</p>
              </div>
            </div>
            <button onClick={onClose} className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 transition-colors flex-shrink-0">
              <X className="w-5 h-5" />
            </button>
          </div>
          {/* Meta */}
          <div className="flex flex-wrap gap-3 mt-4">
            <span className="px-3 py-1 rounded-full text-xs font-semibold bg-white/20">{job.type}</span>
            {job.location && (
              <span className="flex items-center gap-1 text-white/80 text-xs">
                <MapPin className="w-3 h-3" />{job.location}
              </span>
            )}
            {job.salary && (
              <span className="flex items-center gap-1 text-white/80 text-xs">
                <DollarSign className="w-3 h-3" />{job.salary}
              </span>
            )}
            <span className="flex items-center gap-1 text-white/80 text-xs">
              <Calendar className="w-3 h-3" />{timeAgo(job.created_at)}
            </span>
          </div>
        </div>

        {/* Body */}
        <div className="p-6">
          {job.description && (
            <div className="mb-6">
              <h3 className="font-semibold text-dark-800 mb-3 flex items-center gap-2">
                <Briefcase className="w-4 h-4 text-primary-500" />
                Deskripsi Pekerjaan
              </h3>
              <div className="text-gray-600 text-sm leading-relaxed whitespace-pre-line bg-gray-50 rounded-xl p-4">
                {job.description}
              </div>
            </div>
          )}

          {/* Posted by */}
          {job.profiles && (
            <div className="flex items-center gap-3 p-4 bg-primary-50 rounded-xl mb-6">
              <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center flex-shrink-0">
                <span className="text-primary-600 font-bold text-sm">
                  {job.profiles.full_name?.charAt(0)?.toUpperCase()}
                </span>
              </div>
              <div>
                <p className="text-xs text-gray-500">Dibagikan oleh</p>
                <p className="text-sm font-semibold text-dark-800">{job.profiles.full_name}</p>
                {job.profiles.units?.length > 0 && (
                  <div className="flex gap-1 mt-0.5">
                    {job.profiles.units.map(u => (
                      <span key={u} className="px-1.5 py-0.5 bg-primary-100 text-primary-700 rounded text-xs font-semibold">
                        Al-Izhar {u}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Footer actions */}
        <div className="px-6 pb-6 flex flex-col sm:flex-row gap-3">
          <button onClick={onClose} className="btn-secondary text-sm flex-1">
            ← Kembali ke Lowongan
          </button>
          {alreadyApplied ? (
            <div className="flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-green-50 border border-green-200 text-green-700 text-sm font-semibold">
              <CheckCircle className="w-4 h-4" /> Sudah Dilamar
            </div>
          ) : (
            <button
              onClick={() => setShowApply(true)}
              className="btn-primary text-sm flex-1 flex items-center justify-center gap-2"
            >
              <Send className="w-4 h-4" /> Lamar Sekarang
            </button>
          )}
        </div>
      </div>
    </div>

    {showApply && (
      <ApplyModal
        job={job}
        user={user}
        profile={profile}
        onClose={() => setShowApply(false)}
        onSuccess={() => {
          setShowApply(false)
          onApplied?.(job.id)
        }}
      />
    )}
    </>
  )
}

// ── Main Page ──
export default function JobsPage() {
  const { user, profile } = useAuth()
  const [settings, setSettings] = useState(null)
  const [allJobs, setAllJobs] = useState([])
  const [filtered, setFiltered] = useState([])
  const [search, setSearch] = useState('')
  const [activeType, setActiveType] = useState('Semua')
  const [loading, setLoading] = useState(true)
  const [selectedJob, setSelectedJob] = useState(null)
  const [showFilter, setShowFilter] = useState(false)
  const [appliedIds, setAppliedIds] = useState(new Set())

  useEffect(() => {
    const fetchData = async () => {
      const [cfg, jobsData] = await Promise.all([
        supabase.from('landing_settings').select('*').single(),
        supabase.from('job_vacancies')
          .select('*, profiles(full_name, units, current_job, current_company)')
          .eq('status', 'active')
          .order('created_at', { ascending: false })
      ])
      if (cfg.data) setSettings(cfg.data)
      if (jobsData.data) { setAllJobs(jobsData.data); setFiltered(jobsData.data) }
      setLoading(false)
    }
    fetchData()
  }, [])

  // Fetch applied jobs untuk user yang sudah login
  useEffect(() => {
    if (!user) { setAppliedIds(new Set()); return }
    const fetchApplied = async () => {
      const { data } = await supabase
        .from('job_applications')
        .select('job_id')
        .eq('applicant_id', user.id)
      if (data) setAppliedIds(new Set(data.map(a => a.job_id)))
    }
    fetchApplied()
  }, [user])

  useEffect(() => {
    let result = allJobs
    if (activeType !== 'Semua') result = result.filter(j => j.type === activeType)
    if (search.trim()) {
      result = result.filter(j =>
        j.title?.toLowerCase().includes(search.toLowerCase()) ||
        j.company?.toLowerCase().includes(search.toLowerCase()) ||
        j.location?.toLowerCase().includes(search.toLowerCase())
      )
    }
    setFiltered(result)
  }, [activeType, search, allJobs])

  const typeCounts = JOB_TYPES.reduce((acc, t) => {
    acc[t] = t === 'Semua' ? allJobs.length : allJobs.filter(j => j.type === t).length
    return acc
  }, {})

  const featured = filtered[0]
  const rest = filtered.slice(1)
  const recentSidebar = allJobs.slice(0, 5)

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar settings={settings} />

      {/* Page Header */}
      <div className="pt-28 pb-14" style={getPageHeaderBg(settings, 'jobs').style}>
        <div className="w-full px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 text-white/50 text-sm mb-3">
            <Link to="/" className="hover:text-white transition-colors">Beranda</Link>
            <ChevronRight className="w-4 h-4" />
            <span className="text-white">Informasi Pekerjaan</span>
          </div>
          <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">Informasi Pekerjaan</h1>
          <p className="text-white/60 mb-8">Lowongan kerja dari alumni dan mitra Al-Izhar Pondok Labu</p>

          {/* Stats */}
          <div className="flex flex-wrap gap-6">
            {[
              { icon: Briefcase,   label: 'Lowongan Aktif',    value: allJobs.length },
              { icon: Building2,   label: 'Perusahaan',        value: [...new Set(allJobs.map(j => j.company))].length },
              { icon: TrendingUp,  label: 'Dibagikan Alumni',  value: allJobs.filter(j => j.profiles).length },
            ].map(s => (
              <div key={s.label} className="flex items-center gap-3">
                <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center">
                  <s.icon className="w-5 h-5 text-white/70" />
                </div>
                <div>
                  <p className="text-white font-bold text-xl leading-none">{s.value}</p>
                  <p className="text-white/50 text-xs mt-0.5">{s.label}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Main */}
      <div className="w-full px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex flex-col lg:flex-row gap-6 lg:gap-8">

          {/* LEFT — search + results */}
          <div className="flex-1 min-w-0 order-1">
            {/* Search + Filter */}
            <div className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm mb-4">
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                  <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type="text"
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                    placeholder="Cari posisi, perusahaan, atau lokasi..."
                    className="input-field pl-10"
                  />
                </div>
                <div className="flex gap-2 flex-wrap">
                  {JOB_TYPES.map(t => (
                    <button key={t} onClick={() => setActiveType(t)}
                      className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all whitespace-nowrap ${
                        activeType === t ? 'bg-primary-500 text-white shadow-md' : 'bg-gray-100 text-gray-600 hover:bg-primary-50 hover:text-primary-600'
                      }`}>
                      {t}
                      {typeCounts[t] > 0 && (
                        <span className={`ml-1.5 px-1.5 py-0.5 rounded-full text-xs ${activeType === t ? 'bg-white/20' : 'bg-gray-200'}`}>
                          {typeCounts[t]}
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Results */}
            {loading ? (
              <div className="flex items-center justify-center h-64">
                <div className="animate-spin rounded-full h-10 w-10 border-4 border-primary-500 border-t-transparent" />
              </div>
            ) : filtered.length === 0 ? (
              <div className="text-center py-20">
                <Briefcase className="w-14 h-14 text-gray-200 mx-auto mb-4" />
                <p className="text-gray-400 font-medium">Tidak ada lowongan ditemukan</p>
                <button onClick={() => { setSearch(''); setActiveType('Semua') }}
                  className="text-primary-500 text-sm mt-2 hover:text-primary-600">Reset filter</button>
              </div>
            ) : (
              <>
                <p className="text-sm text-gray-400 mb-4">{filtered.length} lowongan ditemukan</p>
                {featured && (
                  <div className="mb-5">
                    <JobCard job={featured} onClick={setSelectedJob} featured />
                  </div>
                )}
                {rest.length > 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                    {rest.map(job => (
                      <JobCard key={job.id} job={job} onClick={setSelectedJob} />
                    ))}
                  </div>
                )}
              </>
            )}

            {/* Sidebar — hanya tampil di mobile, di bawah hasil */}
            <div className="lg:hidden space-y-4 mt-6">
              {/* Tipe Pekerjaan */}
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                <div className="flex items-center gap-2 px-5 py-3 border-b border-gray-100">
                  <Filter className="w-4 h-4 text-primary-500" />
                  <h3 className="font-semibold text-dark-800 text-sm">Tipe Pekerjaan</h3>
                </div>
                <div className="p-3">
                  {JOB_TYPES.filter(t => t !== 'Semua').map(t => (
                    <button key={t} onClick={() => setActiveType(t === activeType ? 'Semua' : t)}
                      className={`w-full flex items-center justify-between px-4 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                        activeType === t ? 'bg-primary-50 text-primary-600' : 'text-gray-600 hover:bg-gray-50 hover:text-primary-500'
                      }`}>
                      <div className="flex items-center gap-2">
                        <ChevronRight className={`w-3.5 h-3.5 transition-transform ${activeType === t ? 'rotate-90 text-primary-500' : ''}`} />
                        {t}
                      </div>
                      <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${activeType === t ? 'bg-primary-500 text-white' : 'bg-gray-100 text-gray-500'}`}>
                        {typeCounts[t] || 0}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
              {/* Lowongan Terbaru */}
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                <div className="flex items-center gap-2 px-5 py-3 border-b border-gray-100">
                  <TrendingUp className="w-4 h-4 text-primary-500" />
                  <h3 className="font-semibold text-dark-800 text-sm">Lowongan Terbaru</h3>
                </div>
                <div className="p-3 divide-y divide-gray-50">
                  {recentSidebar.length === 0
                    ? <p className="text-gray-400 text-sm text-center py-4">Belum ada lowongan</p>
                    : recentSidebar.map(job => (
                        <SidebarJobCard key={job.id} job={job} onClick={setSelectedJob} />
                      ))
                  }
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT Sidebar — hanya tampil di lg+ */}
          <aside className="hidden lg:block w-80 xl:w-96 flex-shrink-0 space-y-6 order-2">
            {/* Post Terbaru */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
              <div className="flex items-center gap-2 px-5 py-4 border-b border-gray-100">
                <TrendingUp className="w-4 h-4 text-primary-500" />
                <h3 className="font-semibold text-dark-800">Lowongan Terbaru</h3>
              </div>
              <div className="p-3 divide-y divide-gray-50">
                {recentSidebar.length === 0
                  ? <p className="text-gray-400 text-sm text-center py-6">Belum ada lowongan</p>
                  : recentSidebar.map(job => (
                      <SidebarJobCard key={job.id} job={job} onClick={setSelectedJob} />
                    ))
                }
              </div>
            </div>

            {/* Tipe Pekerjaan */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
              <div className="flex items-center gap-2 px-5 py-4 border-b border-gray-100">
                <Filter className="w-4 h-4 text-primary-500" />
                <h3 className="font-semibold text-dark-800">Tipe Pekerjaan</h3>
              </div>
              <div className="p-3">
                {JOB_TYPES.filter(t => t !== 'Semua').map(t => (
                  <button key={t} onClick={() => setActiveType(t === activeType ? 'Semua' : t)}
                    className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-medium transition-colors ${
                      activeType === t ? 'bg-primary-50 text-primary-600' : 'text-gray-600 hover:bg-gray-50 hover:text-primary-500'
                    }`}>
                    <div className="flex items-center gap-2">
                      <ChevronRight className={`w-3.5 h-3.5 transition-transform ${activeType === t ? 'rotate-90 text-primary-500' : ''}`} />
                      {t}
                    </div>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${activeType === t ? 'bg-primary-500 text-white' : 'bg-gray-100 text-gray-500'}`}>
                      {typeCounts[t] || 0}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* CTA Banner */}
            <div className="bg-gradient-to-br from-primary-500 to-primary-600 rounded-2xl p-6 text-white">
              <Briefcase className="w-8 h-8 text-white/60 mb-3" />
              <h4 className="font-bold text-lg mb-1">Punya Lowongan?</h4>
              <p className="text-white/80 text-sm mb-4">
                Bagikan informasi pekerjaan ke sesama alumni Al-Izhar. Login dulu untuk mulai posting.
              </p>
              <Link to="/login" className="block text-center bg-white text-primary-600 font-semibold text-sm py-2.5 rounded-xl hover:bg-primary-50 transition-colors">
                Login & Posting Sekarang
              </Link>
            </div>
          </aside>
        </div>
      </div>

      <Footer settings={settings} />

      {selectedJob && <JobModal
        job={selectedJob}
        onClose={() => setSelectedJob(null)}
        user={user}
        profile={profile}
        appliedIds={appliedIds}
        onApplied={(jobId) => setAppliedIds(prev => new Set([...prev, jobId]))}
      />}
    </div>
  )
}
