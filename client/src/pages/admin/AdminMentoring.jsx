import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabase'
import {
  Users2, CheckCircle, XCircle, Search, X, Clock,
  Briefcase, BookOpen, Star, Plus, Pencil, Trash2, Eye
} from 'lucide-react'
import toast from 'react-hot-toast'
import { notifyApproval } from '../../lib/notifications'

const API_URL = import.meta.env.VITE_API_URL

const MENTOR_TABS = [
  { id: 'all',      label: 'Semua' },
  { id: 'pending',  label: 'Menunggu' },
  { id: 'approved', label: 'Disetujui' },
  { id: 'rejected', label: 'Ditolak' },
]

const SESSION_TABS = [
  { id: 'all',       label: 'Semua' },
  { id: 'requested', label: 'Menunggu' },
  { id: 'accepted',  label: 'Diterima' },
  { id: 'completed', label: 'Selesai' },
]

export default function AdminMentoring() {
  const [view, setView] = useState('mentors') // 'mentors' | 'sessions'
  const [mentors, setMentors] = useState([])
  const [sessions, setSessions] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [activeTab, setActiveTab] = useState('all')
  const [rejectModal, setRejectModal] = useState(null)
  const [rejectReason, setRejectReason] = useState('')
  const [detailModal, setDetailModal] = useState(null)
  const [saving, setSaving] = useState(false)

  useEffect(() => { fetchAll() }, [])

  const fetchAll = async () => {
    setLoading(true)
    const [mentorsRes, sessionsRes] = await Promise.all([
      supabase.from('mentor_profiles')
        .select('*, profiles(full_name, avatar_url, email, graduation_year, units)')
        .order('created_at', { ascending: false }),
      supabase.from('mentoring_sessions')
        .select('*, mentor_profiles(title, profiles(full_name)), mentee:profiles!mentoring_sessions_mentee_id_fkey(full_name, email)')
        .order('created_at', { ascending: false }),
    ])
    setMentors(mentorsRes.data || [])
    setSessions(sessionsRes.data || [])
    setLoading(false)
  }

  const handleApprove = async (mentor) => {
    setSaving(true)
    try {
      await supabase.from('mentor_profiles').update({ status: 'approved', rejection_reason: null }).eq('id', mentor.id)
      toast.success(`${mentor.profiles?.full_name} disetujui sebagai mentor`)
      // Notifikasi ke mentor
      if (mentor.user_id) {
        await notifyApproval({
          userId: mentor.user_id,
          contentType: 'mentor',
          approved: true,
        })
      }
      fetchAll()
    } catch (err) {
      toast.error(err.message)
    } finally {
      setSaving(false)
    }
  }

  const handleReject = async () => {
    if (!rejectReason.trim()) { toast.error('Masukkan alasan penolakan'); return }
    setSaving(true)
    try {
      await supabase.from('mentor_profiles').update({ status: 'rejected', rejection_reason: rejectReason }).eq('id', rejectModal.id)
      toast.success('Pengajuan mentor ditolak')
      // Notifikasi ke mentor
      if (rejectModal.user_id) {
        await notifyApproval({
          userId: rejectModal.user_id,
          contentType: 'mentor',
          approved: false,
          rejectionReason: rejectReason,
        })
      }
      setRejectModal(null)
      setRejectReason('')
      fetchAll()
    } catch (err) {
      toast.error(err.message)
    } finally {
      setSaving(false)
    }
  }

  const handleDeleteMentor = async (id) => {
    if (!confirm('Hapus mentor ini?')) return
    await supabase.from('mentor_profiles').delete().eq('id', id)
    toast.success('Mentor dihapus')
    fetchAll()
  }

  const handleSessionStatus = async (sessionId, status) => {
    await supabase.from('mentoring_sessions').update({ status }).eq('id', sessionId)
    toast.success('Status sesi diperbarui')
    fetchAll()
  }

  const filteredMentors = mentors.filter(m => {
    const name = m.profiles?.full_name?.toLowerCase() || ''
    const title = m.title?.toLowerCase() || ''
    const matchSearch = !search || name.includes(search.toLowerCase()) || title.includes(search.toLowerCase())
    const matchTab = activeTab === 'all' || m.status === activeTab
    return matchSearch && matchTab
  })

  const filteredSessions = sessions.filter(s => {
    const matchTab = activeTab === 'all' || s.status === activeTab
    return matchTab
  })

  const mentorCounts = MENTOR_TABS.reduce((acc, t) => {
    acc[t.id] = t.id === 'all' ? mentors.length : mentors.filter(m => m.status === t.id).length
    return acc
  }, {})

  const sessionCounts = SESSION_TABS.reduce((acc, t) => {
    acc[t.id] = t.id === 'all' ? sessions.length : sessions.filter(s => s.status === t.id).length
    return acc
  }, {})

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-dark-800">Kelola Mentoring</h1>
          <p className="text-gray-500 text-sm mt-1">{mentors.length} mentor · {sessions.length} sesi</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => { setView('mentors'); setActiveTab('all') }}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${view === 'mentors' ? 'bg-primary-500 text-white' : 'bg-white border border-gray-200 text-gray-600'}`}
          >
            Mentor
          </button>
          <button
            onClick={() => { setView('sessions'); setActiveTab('all') }}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${view === 'sessions' ? 'bg-primary-500 text-white' : 'bg-white border border-gray-200 text-gray-600'}`}
          >
            Sesi
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Total Mentor', value: mentors.length, color: 'text-dark-800' },
          { label: 'Menunggu', value: mentors.filter(m => m.status === 'pending').length, color: 'text-yellow-600' },
          { label: 'Aktif', value: mentors.filter(m => m.status === 'approved').length, color: 'text-green-600' },
          { label: 'Total Sesi', value: sessions.length, color: 'text-primary-600' },
        ].map(s => (
          <div key={s.label} className="card px-4 py-3 text-center">
            <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
            <p className="text-xs text-gray-400 mt-0.5">{s.label}</p>
          </div>
        ))}
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-48">
          <div className="animate-spin rounded-full h-8 w-8 border-4 border-primary-500 border-t-transparent" />
        </div>
      ) : (
        <>
          {/* ── VIEW: MENTOR ── */}
          {view === 'mentors' && (
            <div className="space-y-4">
              {/* Search */}
              <div className="card p-4">
                <div className="relative">
                  <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Cari mentor..." className="input-field pl-10" />
                </div>
              </div>

              {/* Tabs */}
              <div className="flex gap-1 flex-wrap">
                {MENTOR_TABS.map(t => (
                  <button key={t.id} onClick={() => setActiveTab(t.id)}
                    className={`px-4 py-2 rounded-xl text-sm font-medium transition-all flex items-center gap-1.5 ${
                      activeTab === t.id ? 'bg-primary-500 text-white' : 'bg-white border border-gray-200 text-gray-600 hover:border-primary-300'
                    }`}>
                    {t.label}
                    {mentorCounts[t.id] > 0 && (
                      <span className={`px-1.5 py-0.5 rounded-full text-xs font-bold ${activeTab === t.id ? 'bg-white/20 text-white' : 'bg-gray-100 text-gray-500'}`}>
                        {mentorCounts[t.id]}
                      </span>
                    )}
                  </button>
                ))}
              </div>

              <div className="card overflow-hidden">
                {filteredMentors.length === 0 ? (
                  <div className="text-center py-14">
                    <Users2 className="w-12 h-12 text-gray-200 mx-auto mb-3" />
                    <p className="text-gray-400">Tidak ada data mentor</p>
                  </div>
                ) : (
                  <div className="divide-y divide-gray-50">
                    {filteredMentors.map(mentor => (
                      <MentorRow
                        key={mentor.id}
                        mentor={mentor}
                        onApprove={() => handleApprove(mentor)}
                        onReject={() => { setRejectModal(mentor); setRejectReason('') }}
                        onDelete={() => handleDeleteMentor(mentor.id)}
                        onView={() => setDetailModal(mentor)}
                        saving={saving}
                      />
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ── VIEW: SESSIONS ── */}
          {view === 'sessions' && (
            <div className="space-y-4">
              {/* Tabs */}
              <div className="flex gap-1 flex-wrap">
                {SESSION_TABS.map(t => (
                  <button key={t.id} onClick={() => setActiveTab(t.id)}
                    className={`px-4 py-2 rounded-xl text-sm font-medium transition-all flex items-center gap-1.5 ${
                      activeTab === t.id ? 'bg-primary-500 text-white' : 'bg-white border border-gray-200 text-gray-600 hover:border-primary-300'
                    }`}>
                    {t.label}
                    {sessionCounts[t.id] > 0 && (
                      <span className={`px-1.5 py-0.5 rounded-full text-xs font-bold ${activeTab === t.id ? 'bg-white/20 text-white' : 'bg-gray-100 text-gray-500'}`}>
                        {sessionCounts[t.id]}
                      </span>
                    )}
                  </button>
                ))}
              </div>

              <div className="card overflow-hidden">
                {filteredSessions.length === 0 ? (
                  <div className="text-center py-14">
                    <BookOpen className="w-12 h-12 text-gray-200 mx-auto mb-3" />
                    <p className="text-gray-400">Belum ada sesi mentoring</p>
                  </div>
                ) : (
                  <div className="divide-y divide-gray-50">
                    {filteredSessions.map(s => (
                      <SessionRow key={s.id} session={s} onStatusChange={handleSessionStatus} />
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </>
      )}

      {/* Modal Reject */}
      {rejectModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center p-0 sm:p-6">
          <div className="bg-white rounded-t-3xl sm:rounded-2xl shadow-2xl w-full sm:max-w-md">
            <div className="flex items-center justify-between px-5 py-4 border-b">
              <div>
                <h2 className="font-bold text-dark-800">Tolak Pengajuan Mentor</h2>
                <p className="text-xs text-gray-400 mt-0.5">{rejectModal.profiles?.full_name}</p>
              </div>
              <button onClick={() => setRejectModal(null)} className="p-1.5 rounded-lg hover:bg-gray-100">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 space-y-4">
              <p className="text-sm text-gray-600">Berikan alasan penolakan yang jelas agar alumni dapat memperbaiki pengajuannya.</p>
              <div>
                <label className="label">Alasan Penolakan <span className="text-red-500">*</span></label>
                <textarea value={rejectReason} onChange={e => setRejectReason(e.target.value)}
                  rows={3} placeholder="Tuliskan alasan..." className="input-field resize-none" />
              </div>
            </div>
            <div className="flex gap-3 p-5 border-t">
              <button onClick={() => setRejectModal(null)} className="btn-secondary flex-1">Batal</button>
              <button onClick={handleReject} disabled={saving} className="flex-1 bg-red-500 hover:bg-red-600 text-white font-semibold px-4 py-2.5 rounded-xl transition-all flex items-center justify-center gap-2">
                <XCircle className="w-4 h-4" /> Tolak
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Detail Modal */}
      {detailModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center p-0 sm:p-6">
          <div className="bg-white rounded-t-3xl sm:rounded-2xl shadow-2xl w-full sm:max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-5 border-b sticky top-0 bg-white z-10">
              <h2 className="font-bold text-dark-800">Detail Mentor</h2>
              <button onClick={() => setDetailModal(null)} className="p-1.5 rounded-lg hover:bg-gray-100">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-14 h-14 rounded-xl bg-primary-100 flex items-center justify-center overflow-hidden flex-shrink-0">
                  {detailModal.profiles?.avatar_url
                    ? <img src={`${API_URL}/uploads/${detailModal.profiles.avatar_url}`} alt="" className="w-full h-full object-cover" />
                    : <span className="text-primary-600 font-bold text-xl">{detailModal.profiles?.full_name?.charAt(0)}</span>
                  }
                </div>
                <div>
                  <p className="font-semibold text-dark-800">{detailModal.profiles?.full_name}</p>
                  <p className="text-primary-600 text-sm">{detailModal.title}</p>
                  <p className="text-gray-400 text-xs">{detailModal.profiles?.email}</p>
                </div>
              </div>
              {detailModal.generation && <p className="text-sm text-gray-600"><strong>Generasi:</strong> {detailModal.generation}</p>}
              {detailModal.bio && <p className="text-sm text-gray-600 leading-relaxed"><strong>Bio:</strong> {detailModal.bio}</p>}
              {(detailModal.expertise || []).length > 0 && (
                <div>
                  <p className="text-sm font-medium text-gray-600 mb-2">Bidang Keahlian:</p>
                  <div className="flex flex-wrap gap-2">
                    {detailModal.expertise.map(e => (
                      <span key={e} className="px-3 py-1 bg-primary-50 text-primary-600 rounded-lg text-sm">{e}</span>
                    ))}
                  </div>
                </div>
              )}
            </div>
            <div className="flex gap-3 p-5 border-t">
              <button onClick={() => setDetailModal(null)} className="btn-secondary flex-1">Tutup</button>
              {detailModal.status === 'pending' && (
                <>
                  <button onClick={() => { handleApprove(detailModal); setDetailModal(null) }} className="btn-primary flex-1 flex items-center justify-center gap-2">
                    <CheckCircle className="w-4 h-4" /> Setujui
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function MentorRow({ mentor, onApprove, onReject, onDelete, onView, saving }) {
  const p = mentor.profiles || {}
  const statusMap = {
    pending:  { label: 'Menunggu', color: 'bg-yellow-100 text-yellow-700' },
    approved: { label: 'Disetujui', color: 'bg-green-100 text-green-700' },
    rejected: { label: 'Ditolak', color: 'bg-red-100 text-red-700' },
  }
  const s = statusMap[mentor.status] || statusMap.pending

  return (
    <div className="flex flex-col sm:flex-row sm:items-center gap-3 p-4 sm:p-5 hover:bg-gray-50">
      <div className="flex items-center gap-3 flex-1 min-w-0">
        <div className="w-10 h-10 rounded-xl bg-primary-100 overflow-hidden flex-shrink-0 flex items-center justify-center">
          {p.avatar_url
            ? <img src={`${API_URL}/uploads/${p.avatar_url}`} alt="" className="w-full h-full object-cover" />
            : <span className="text-primary-600 font-bold text-sm">{p.full_name?.charAt(0)}</span>
          }
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-medium text-dark-800 text-sm">{p.full_name}</p>
          <p className="text-gray-400 text-xs">{mentor.title}</p>
          {mentor.generation && <p className="text-gray-400 text-xs">{mentor.generation}</p>}
          <div className="flex flex-wrap gap-1 mt-1">
            {(mentor.expertise || []).slice(0, 2).map(e => (
              <span key={e} className="px-1.5 py-0.5 bg-primary-50 text-primary-600 rounded text-xs">{e}</span>
            ))}
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2 flex-wrap">
        <span className={`badge ${s.color}`}>{s.label}</span>
        <div className="flex gap-1">
          <button onClick={onView} className="p-2 rounded-lg text-gray-400 hover:text-blue-500 hover:bg-blue-50">
            <Eye className="w-4 h-4" />
          </button>
          {mentor.status === 'pending' && (
            <>
              <button onClick={onApprove} disabled={saving} className="p-2 rounded-lg text-green-500 hover:bg-green-50">
                <CheckCircle className="w-4 h-4" />
              </button>
              <button onClick={onReject} disabled={saving} className="p-2 rounded-lg text-red-500 hover:bg-red-50">
                <XCircle className="w-4 h-4" />
              </button>
            </>
          )}
          <button onClick={onDelete} className="p-2 rounded-lg text-red-400 hover:bg-red-50">
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  )
}

function SessionRow({ session, onStatusChange }) {
  const mentor = session.mentor_profiles
  const mentee = session.mentee || {}
  const statusMap = {
    requested:  { label: 'Menunggu', color: 'bg-yellow-100 text-yellow-700' },
    accepted:   { label: 'Diterima', color: 'bg-green-100 text-green-700' },
    rejected:   { label: 'Ditolak', color: 'bg-red-100 text-red-700' },
    completed:  { label: 'Selesai', color: 'bg-blue-100 text-blue-700' },
    cancelled:  { label: 'Dibatalkan', color: 'bg-gray-100 text-gray-500' },
  }
  const s = statusMap[session.status] || statusMap.requested

  return (
    <div className="p-4 sm:p-5 hover:bg-gray-50">
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          <p className="font-medium text-dark-800 text-sm">{session.topic}</p>
          <p className="text-xs text-gray-400 mt-0.5">
            Mentee: <span className="text-gray-600">{mentee.full_name}</span>
            {mentor && <> · Mentor: <span className="text-gray-600">{mentor.profiles?.full_name}</span></>}
          </p>
          {session.message && <p className="text-xs text-gray-400 mt-1 line-clamp-1">{session.message}</p>}
          <p className="text-xs text-gray-300 mt-1">
            {new Date(session.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
          </p>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          <span className={`badge ${s.color}`}>{s.label}</span>
          {session.status === 'accepted' && (
            <button onClick={() => onStatusChange(session.id, 'completed')}
              className="px-2.5 py-1.5 bg-blue-50 text-blue-600 hover:bg-blue-100 rounded-lg text-xs font-medium">
              Selesai
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
