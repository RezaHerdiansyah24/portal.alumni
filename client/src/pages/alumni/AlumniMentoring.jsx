import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../contexts/AuthContext'
import {
  Users2, Plus, GraduationCap, Briefcase, BookOpen, Star,
  CheckCircle, XCircle, Clock, X, Search, Filter,
  Edit2, Save, ChevronDown, ChevronUp, Sparkles
} from 'lucide-react'
import toast from 'react-hot-toast'
import { notifyNewMentor } from '../../lib/notifications'

const API_URL = import.meta.env.VITE_API_URL

const EXPERTISE_LIST = [
  'Karir & Profesional', 'Wirausaha', 'Teknologi & IT',
  'Desain & Kreatif', 'Keuangan & Bisnis', 'Hukum',
  'Kesehatan', 'Pendidikan', 'Sosial & NGO', 'Lainnya',
]

const TABS = [
  { id: 'find', label: 'Cari Mentor' },
  { id: 'apply', label: 'Daftar Mentor' },
  { id: 'sessions', label: 'Sesi Saya' },
]

export default function AlumniMentoring() {
  const { profile } = useAuth()
  const location = useLocation()
  const [activeTab, setActiveTab] = useState('find')
  const [mentorProfile, setMentorProfile] = useState(null)
  const [mentors, setMentors] = useState([])
  const [sessions, setSessions] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [filterExpertise, setFilterExpertise] = useState('')
  const [requestModal, setRequestModal] = useState(null) // mentor object
  const [requestForm, setRequestForm] = useState({ topic: '', message: '' })
  const [saving, setSaving] = useState(false)

  // Apply form state
  const [applyForm, setApplyForm] = useState({
    title: '', generation: '', bio: '',
    expertise: [], availability_status: 'available',
  })
  const [editMode, setEditMode] = useState(false)

  useEffect(() => {
    if (profile) {
      fetchAll()
    }
  }, [profile])

  // Deep-link: if navigated with requestMentorId state
  useEffect(() => {
    if (location.state?.requestMentorId && mentors.length > 0) {
      const mentor = mentors.find(m => m.id === location.state.requestMentorId)
      if (mentor) { setRequestModal(mentor); setActiveTab('find') }
    }
  }, [location.state, mentors])

  const fetchAll = async () => {
    setLoading(true)
    const [myMentorRes, mentorsRes, sessionsRes] = await Promise.all([
      supabase.from('mentor_profiles').select('*').eq('user_id', profile.id).maybeSingle(),
      supabase.from('mentor_profiles')
        .select('*, profiles(full_name, avatar_url, graduation_year)')
        .eq('status', 'approved')
        .order('created_at', { ascending: false }),
      supabase.from('mentoring_sessions')
        .select('*, mentor_profiles(title, profiles(full_name, avatar_url))')
        .eq('mentee_id', profile.id)
        .order('created_at', { ascending: false }),
    ])
    setMentorProfile(myMentorRes.data || null)
    if (myMentorRes.data) {
      setApplyForm({
        title: myMentorRes.data.title || '',
        generation: myMentorRes.data.generation || '',
        bio: myMentorRes.data.bio || '',
        expertise: myMentorRes.data.expertise || [],
        availability_status: myMentorRes.data.availability_status || 'available',
      })
    }
    setMentors(mentorsRes.data || [])
    setSessions(sessionsRes.data || [])
    setLoading(false)
  }

  const toggleExpertise = (e) => {
    setApplyForm(prev => ({
      ...prev,
      expertise: prev.expertise.includes(e)
        ? prev.expertise.filter(x => x !== e)
        : [...prev.expertise, e],
    }))
  }

  const handleApplySubmit = async () => {
    if (!applyForm.title.trim()) { toast.error('Jabatan/posisi wajib diisi'); return }
    if (applyForm.expertise.length === 0) { toast.error('Pilih minimal satu bidang keahlian'); return }
    setSaving(true)
    try {
      if (mentorProfile) {
        await supabase.from('mentor_profiles').update({ ...applyForm }).eq('id', mentorProfile.id)
        toast.success('Profil mentor diperbarui')
      } else {
        await supabase.from('mentor_profiles').insert({
          user_id: profile.id,
          ...applyForm,
          status: 'pending',
        })
        toast.success('Pengajuan mentor terkirim! Menunggu persetujuan admin.')
        // Notifikasi ke admin
        try { await notifyNewMentor({ alumniName: profile.full_name || 'Alumni' }) } catch (_) {}
      }
      setEditMode(false)
      fetchAll()
    } catch (err) {
      toast.error(err.message)
    } finally {
      setSaving(false)
    }
  }

  const handleRequestMentoring = async () => {
    if (!requestForm.topic.trim()) { toast.error('Topik wajib diisi'); return }
    setSaving(true)
    try {
      await supabase.from('mentoring_sessions').insert({
        mentor_id: requestModal.id,
        mentee_id: profile.id,
        topic: requestForm.topic,
        message: requestForm.message,
        status: 'requested',
      })
      toast.success('Permintaan mentoring berhasil dikirim!')
      setRequestModal(null)
      setRequestForm({ topic: '', message: '' })
      fetchAll()
    } catch (err) {
      toast.error(err.message)
    } finally {
      setSaving(false)
    }
  }

  const filtered = mentors.filter(m => {
    const name = m.profiles?.full_name?.toLowerCase() || ''
    const title = m.title?.toLowerCase() || ''
    const matchSearch = !search || name.includes(search.toLowerCase()) || title.includes(search.toLowerCase())
    const matchExpertise = !filterExpertise || (m.expertise || []).includes(filterExpertise)
    return matchSearch && matchExpertise
  })

  if (loading) return (
    <div className="flex items-center justify-center h-48">
      <div className="animate-spin rounded-full h-8 w-8 border-4 border-primary-500 border-t-transparent" />
    </div>
  )

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-dark-800">Mentoring</h1>
        <p className="text-gray-500 text-sm mt-1">Cari mentor atau daftarkan diri sebagai mentor</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-gray-100 p-1 rounded-xl w-fit">
        {TABS.map(t => (
          <button
            key={t.id}
            onClick={() => setActiveTab(t.id)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              activeTab === t.id ? 'bg-white text-dark-800 shadow-sm' : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            {t.label}
            {t.id === 'sessions' && sessions.length > 0 && (
              <span className="ml-1.5 px-1.5 py-0.5 bg-primary-500 text-white text-xs rounded-full">
                {sessions.length}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* ── TAB: CARI MENTOR ── */}
      {activeTab === 'find' && (
        <div className="space-y-5">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Cari nama atau jabatan..."
                className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-300 bg-white"
              />
            </div>
            <select
              value={filterExpertise}
              onChange={e => setFilterExpertise(e.target.value)}
              className="py-3 px-4 border border-gray-200 rounded-xl text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary-300"
            >
              <option value="">Semua Bidang</option>
              {EXPERTISE_LIST.map(e => <option key={e} value={e}>{e}</option>)}
            </select>
          </div>

          {filtered.length === 0 ? (
            <div className="card p-12 text-center">
              <Users2 className="w-14 h-14 text-gray-200 mx-auto mb-4" />
              <p className="text-gray-400">Belum ada mentor yang cocok</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {filtered.map(mentor => (
                <MentorCard
                  key={mentor.id}
                  mentor={mentor}
                  isSelf={mentor.user_id === profile.id}
                  onRequest={() => { setRequestModal(mentor); setRequestForm({ topic: '', message: '' }) }}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {/* ── TAB: DAFTAR MENTOR ── */}
      {activeTab === 'apply' && (
        <div className="space-y-5">
          {mentorProfile && !editMode ? (
            <MentorStatusCard
              mentorProfile={mentorProfile}
              onEdit={() => setEditMode(true)}
            />
          ) : (
            <div className="card p-6 space-y-5">
              <div className="flex items-center justify-between">
                <h2 className="font-semibold text-dark-800">
                  {mentorProfile ? 'Edit Profil Mentor' : 'Daftar Jadi Mentor'}
                </h2>
                {mentorProfile && (
                  <button onClick={() => setEditMode(false)} className="p-1.5 rounded-lg hover:bg-gray-100">
                    <X className="w-4 h-4 text-gray-500" />
                  </button>
                )}
              </div>

              {!mentorProfile && (
                <div className="bg-primary-50 border border-primary-100 rounded-xl p-4 flex gap-3">
                  <Sparkles className="w-5 h-5 text-primary-500 flex-shrink-0 mt-0.5" />
                  <p className="text-sm text-primary-700">
                    Jadilah mentor dan bantu sesama alumni berkembang. Pengajuan akan ditinjau oleh admin sebelum ditampilkan.
                  </p>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="label">Jabatan / Posisi Saat Ini <span className="text-red-500">*</span></label>
                  <input
                    value={applyForm.title}
                    onChange={e => setApplyForm({ ...applyForm, title: e.target.value })}
                    placeholder="Software Engineer, CEO, Dokter..."
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="label">Generasi / Angkatan</label>
                  <input
                    value={applyForm.generation}
                    onChange={e => setApplyForm({ ...applyForm, generation: e.target.value })}
                    placeholder="Angkatan 2015, Gen 2010..."
                    className="input-field"
                  />
                </div>
              </div>

              <div>
                <label className="label">Bidang Keahlian <span className="text-red-500">*</span></label>
                <div className="flex flex-wrap gap-2 mt-1">
                  {EXPERTISE_LIST.map(e => (
                    <button
                      key={e}
                      type="button"
                      onClick={() => toggleExpertise(e)}
                      className={`px-3 py-1.5 rounded-lg text-sm font-medium border-2 transition-all ${
                        applyForm.expertise.includes(e)
                          ? 'bg-primary-500 border-primary-500 text-white'
                          : 'bg-white border-gray-200 text-gray-600 hover:border-primary-300'
                      }`}
                    >
                      {e}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="label">Ketersediaan</label>
                <select
                  value={applyForm.availability_status}
                  onChange={e => setApplyForm({ ...applyForm, availability_status: e.target.value })}
                  className="input-field"
                >
                  <option value="available">Tersedia</option>
                  <option value="busy">Sedang Sibuk</option>
                  <option value="unavailable">Tidak Tersedia</option>
                </select>
              </div>

              <div>
                <label className="label">Bio / Deskripsi Singkat</label>
                <textarea
                  value={applyForm.bio}
                  onChange={e => setApplyForm({ ...applyForm, bio: e.target.value })}
                  rows={4}
                  placeholder="Ceritakan pengalaman dan hal yang bisa Anda bagikan..."
                  className="input-field resize-none"
                />
              </div>

              <div className="flex gap-3">
                {mentorProfile && (
                  <button onClick={() => setEditMode(false)} className="btn-secondary">Batal</button>
                )}
                <button
                  onClick={handleApplySubmit}
                  disabled={saving}
                  className="btn-primary flex items-center gap-2 disabled:opacity-60 flex-1 justify-center"
                >
                  <Save className="w-4 h-4" />
                  {saving ? 'Menyimpan...' : mentorProfile ? 'Simpan Perubahan' : 'Kirim Pengajuan'}
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ── TAB: SESI SAYA ── */}
      {activeTab === 'sessions' && (
        <div className="space-y-4">
          {sessions.length === 0 ? (
            <div className="card p-12 text-center">
              <BookOpen className="w-14 h-14 text-gray-200 mx-auto mb-4" />
              <h3 className="font-semibold text-dark-800 mb-2">Belum ada sesi</h3>
              <p className="text-gray-400 text-sm mb-5">Mulai dengan mencari mentor dan kirim permintaan</p>
              <button onClick={() => setActiveTab('find')} className="btn-primary mx-auto flex items-center gap-2">
                <Search className="w-4 h-4" /> Cari Mentor
              </button>
            </div>
          ) : sessions.map(s => (
            <SessionCard key={s.id} session={s} />
          ))}
        </div>
      )}

      {/* Modal Request Mentoring */}
      {requestModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-white rounded-t-2xl sm:rounded-2xl shadow-2xl w-full sm:max-w-lg">
            <div className="flex items-center justify-between p-5 border-b">
              <div>
                <h2 className="font-bold text-dark-800">Minta Mentoring</h2>
                <p className="text-sm text-gray-500 mt-0.5">kepada {requestModal.profiles?.full_name}</p>
              </div>
              <button onClick={() => setRequestModal(null)} className="p-1.5 rounded-lg hover:bg-gray-100">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 space-y-4">
              <div>
                <label className="label">Topik yang Ingin Dibahas <span className="text-red-500">*</span></label>
                <input
                  value={requestForm.topic}
                  onChange={e => setRequestForm({ ...requestForm, topic: e.target.value })}
                  placeholder="Contoh: Transisi karir ke tech, tips wirausaha..."
                  className="input-field"
                />
              </div>
              <div>
                <label className="label">Pesan (opsional)</label>
                <textarea
                  value={requestForm.message}
                  onChange={e => setRequestForm({ ...requestForm, message: e.target.value })}
                  rows={3}
                  placeholder="Ceritakan latar belakang Anda dan harapan dari sesi ini..."
                  className="input-field resize-none"
                />
              </div>
            </div>
            <div className="flex gap-3 p-5 border-t">
              <button onClick={() => setRequestModal(null)} className="btn-secondary flex-1">Batal</button>
              <button onClick={handleRequestMentoring} disabled={saving} className="btn-primary flex-1 disabled:opacity-60">
                {saving ? 'Mengirim...' : 'Kirim Permintaan'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function MentorCard({ mentor, isSelf, onRequest }) {
  const p = mentor.profiles || {}
  const expertise = mentor.expertise || []
  const avatarSrc = p.avatar_url ? `${API_URL}/uploads/${p.avatar_url}` : null

  const statusColor = {
    available: 'bg-green-100 text-green-700',
    busy: 'bg-yellow-100 text-yellow-700',
    unavailable: 'bg-gray-100 text-gray-500',
  }[mentor.availability_status] || 'bg-gray-100 text-gray-500'

  const statusLabel = { available: 'Tersedia', busy: 'Sibuk', unavailable: 'Tidak Tersedia' }[mentor.availability_status]

  return (
    <div className="card p-5 space-y-4">
      <div className="flex items-start gap-3">
        <div className="w-12 h-12 rounded-xl overflow-hidden bg-primary-100 flex items-center justify-center flex-shrink-0">
          {avatarSrc
            ? <img src={avatarSrc} alt="" className="w-full h-full object-cover" />
            : <span className="text-primary-600 font-bold">{p.full_name?.charAt(0)?.toUpperCase()}</span>
          }
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-semibold text-dark-800 truncate">
            {p.full_name} {isSelf && <span className="text-xs text-primary-500 font-normal">(Anda)</span>}
          </p>
          <p className="text-primary-600 text-sm truncate">{mentor.title}</p>
          {mentor.generation && <p className="text-gray-400 text-xs">{mentor.generation}</p>}
        </div>
        <span className={`px-2 py-1 rounded-lg text-xs font-medium flex-shrink-0 ${statusColor}`}>{statusLabel}</span>
      </div>

      {mentor.bio && <p className="text-gray-500 text-sm line-clamp-2">{mentor.bio}</p>}

      {expertise.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {expertise.slice(0, 4).map(e => (
            <span key={e} className="px-2 py-0.5 bg-primary-50 text-primary-600 rounded-md text-xs">{e}</span>
          ))}
          {expertise.length > 4 && <span className="text-xs text-gray-400">+{expertise.length - 4}</span>}
        </div>
      )}

      {!isSelf && (
        <button
          onClick={onRequest}
          disabled={mentor.availability_status === 'unavailable'}
          className="w-full py-2.5 bg-primary-500 hover:bg-primary-600 disabled:bg-gray-100 disabled:text-gray-400 disabled:cursor-not-allowed text-white font-semibold rounded-xl text-sm transition-all"
        >
          Minta Mentoring
        </button>
      )}
    </div>
  )
}

function MentorStatusCard({ mentorProfile, onEdit }) {
  const statusMap = {
    pending:  { label: 'Menunggu Review', color: 'bg-yellow-100 text-yellow-700', icon: Clock },
    approved: { label: 'Aktif sebagai Mentor', color: 'bg-green-100 text-green-700', icon: CheckCircle },
    rejected: { label: 'Ditolak', color: 'bg-red-100 text-red-700', icon: XCircle },
  }
  const s = statusMap[mentorProfile.status] || statusMap.pending
  const Icon = s.icon

  return (
    <div className="card p-6 space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="font-semibold text-dark-800">Status Mentor Saya</h2>
        <button onClick={onEdit} className="flex items-center gap-1.5 text-sm text-primary-500 hover:text-primary-600">
          <Edit2 className="w-4 h-4" /> Edit
        </button>
      </div>

      <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl text-sm font-medium ${s.color}`}>
        <Icon className="w-4 h-4" /> {s.label}
      </div>

      {mentorProfile.status === 'rejected' && mentorProfile.rejection_reason && (
        <div className="bg-red-50 border border-red-100 rounded-xl p-3 text-sm text-red-600">
          <strong>Alasan:</strong> {mentorProfile.rejection_reason}
        </div>
      )}

      <div className="grid grid-cols-2 gap-4 pt-2">
        <div>
          <p className="text-xs text-gray-400 mb-1">Jabatan</p>
          <p className="font-medium text-dark-800 text-sm">{mentorProfile.title}</p>
        </div>
        {mentorProfile.generation && (
          <div>
            <p className="text-xs text-gray-400 mb-1">Generasi</p>
            <p className="font-medium text-dark-800 text-sm">{mentorProfile.generation}</p>
          </div>
        )}
        <div>
          <p className="text-xs text-gray-400 mb-1">Total Sesi</p>
          <p className="font-medium text-dark-800 text-sm">{mentorProfile.total_sessions}</p>
        </div>
        <div>
          <p className="text-xs text-gray-400 mb-1">Ketersediaan</p>
          <p className="font-medium text-dark-800 text-sm capitalize">{mentorProfile.availability_status}</p>
        </div>
      </div>

      {(mentorProfile.expertise || []).length > 0 && (
        <div>
          <p className="text-xs text-gray-400 mb-2">Bidang Keahlian</p>
          <div className="flex flex-wrap gap-1.5">
            {mentorProfile.expertise.map(e => (
              <span key={e} className="px-2.5 py-1 bg-primary-50 text-primary-600 rounded-lg text-xs font-medium">{e}</span>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

function SessionCard({ session }) {
  const mentor = session.mentor_profiles?.profiles || {}
  const statusMap = {
    requested:  { label: 'Menunggu Respons', color: 'bg-yellow-100 text-yellow-700' },
    accepted:   { label: 'Diterima', color: 'bg-green-100 text-green-700' },
    rejected:   { label: 'Ditolak', color: 'bg-red-100 text-red-700' },
    completed:  { label: 'Selesai', color: 'bg-blue-100 text-blue-700' },
    cancelled:  { label: 'Dibatalkan', color: 'bg-gray-100 text-gray-500' },
  }
  const s = statusMap[session.status] || statusMap.requested

  return (
    <div className="card p-5">
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          <p className="font-semibold text-dark-800">{session.topic}</p>
          <p className="text-sm text-gray-500 mt-0.5">Mentor: {mentor.full_name}</p>
          {session.message && <p className="text-sm text-gray-400 mt-1 line-clamp-2">{session.message}</p>}
        </div>
        <span className={`px-2.5 py-1 rounded-xl text-xs font-medium flex-shrink-0 ${s.color}`}>{s.label}</span>
      </div>
      <p className="text-xs text-gray-400 mt-3">
        {new Date(session.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
      </p>
    </div>
  )
}
