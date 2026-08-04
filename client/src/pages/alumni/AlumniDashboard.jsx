import { useEffect, useState } from 'react'
import { useAuth } from '../../contexts/AuthContext'
import { supabase } from '../../lib/supabase'
import { Mic, Briefcase, Newspaper, User, Plus, Quote, Send, CheckCircle, Clock } from 'lucide-react'
import { Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import { notifyNewTestimonial } from '../../lib/notifications'

const API_URL = import.meta.env.VITE_API_URL

export default function AlumniDashboard() {
  const { profile } = useAuth()
  const [myPodcasts, setMyPodcasts] = useState([])
  const [myJobs, setMyJobs] = useState([])
  const [latestNews, setLatestNews] = useState([])
  const [myTestimonial, setMyTestimonial] = useState(null)
  const [testiText, setTestiText] = useState('')
  const [savingTesti, setSavingTesti] = useState(false)
  const [showTestiForm, setShowTestiForm] = useState(false)

  useEffect(() => {
    if (profile?.id) fetchData()
  }, [profile])

  const fetchData = async () => {
    const [p, j, n, t] = await Promise.all([
      supabase.from('podcasts').select('*').eq('created_by', profile.id).order('created_at', { ascending: false }).limit(3),
      supabase.from('job_vacancies').select('*').eq('created_by', profile.id).order('created_at', { ascending: false }).limit(3),
      supabase.from('news').select('*').eq('status', 'published').order('created_at', { ascending: false }).limit(3),
      supabase.from('testimonials').select('*').eq('author_id', profile.id).order('created_at', { ascending: false }).limit(1),
    ])
    setMyPodcasts(p.data || [])
    setMyJobs(j.data || [])
    setLatestNews(n.data || [])
    if (t.data?.length > 0) {
      setMyTestimonial(t.data[0])
      setTestiText(t.data[0].content)
    }
  }

  const handleSaveTestimonial = async () => {
    if (!testiText.trim()) { toast.error('Testimonial tidak boleh kosong'); return }
    setSavingTesti(true)
    try {
      if (myTestimonial) {
        await supabase.from('testimonials')
          .update({ content: testiText, status: 'pending' })
          .eq('id', myTestimonial.id)
        toast.success('Testimonial diperbarui, menunggu persetujuan admin')
      } else {
        await supabase.from('testimonials')
          .insert({ content: testiText, author_id: profile.id, status: 'pending' })
        toast.success('Testimonial terkirim, menunggu persetujuan admin')
        // Notifikasi ke admin
        try { await notifyNewTestimonial({ alumniName: profile.full_name || 'Alumni' }) } catch (_) {}
      }
      setShowTestiForm(false)
      fetchData()
    } catch (err) {
      toast.error('Gagal: ' + err.message)
    } finally {
      setSavingTesti(false)
    }
  }

  const statusInfo = {
    pending:  { label: 'Menunggu Review', icon: Clock, cls: 'bg-yellow-100 text-yellow-700' },
    approved: { label: 'Ditampilkan di Landing Page', icon: CheckCircle, cls: 'bg-green-100 text-green-700' },
    rejected: { label: 'Tidak Ditampilkan', icon: null, cls: 'bg-red-100 text-red-700' },
  }

  return (
    <div className="space-y-6">
      {/* Welcome banner */}
      <div className="bg-gradient-to-r from-primary-500 to-primary-600 rounded-2xl p-4 sm:p-6 text-white">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-white/80 text-xs sm:text-sm mb-1">Selamat datang kembali,</p>
            <h1 className="text-lg sm:text-2xl font-bold truncate">{profile?.full_name} 👋</h1>
            <div className="flex flex-wrap gap-1.5 mt-2">
              {(profile?.units || []).map(u => (
                <span key={u} className="px-2 py-0.5 bg-white/20 text-white rounded-full text-xs font-semibold">
                  Al-Izhar {u}
                </span>
              ))}
              {profile?.graduation_year && (
                <span className="px-2 py-0.5 bg-white/20 text-white rounded-full text-xs">
                  Angkatan {profile.graduation_year}
                </span>
              )}
            </div>
          </div>
          <div className="w-12 h-12 sm:w-16 sm:h-16 bg-white/20 rounded-xl sm:rounded-2xl flex items-center justify-center overflow-hidden flex-shrink-0">
            {profile?.avatar_url
              ? <img src={`${API_URL}/uploads/${profile.avatar_url}`} alt="" className="w-full h-full rounded-xl sm:rounded-2xl object-cover" />
              : <span className="text-xl sm:text-3xl font-bold">{profile?.full_name?.charAt(0)?.toUpperCase()}</span>
            }
          </div>
        </div>
      </div>

      {/* Quick stats */}
      <div className="grid grid-cols-3 gap-3 sm:gap-4">
        {[
          { icon: Mic, label: 'Podcast Saya', value: myPodcasts.length, color: 'bg-purple-100 text-purple-600', path: '/alumni/podcast' },
          { icon: Briefcase, label: 'Lowongan Saya', value: myJobs.length, color: 'bg-green-100 text-green-600', path: '/alumni/jobs' },
          { icon: User, label: 'Profil Lengkap', value: profile?.bio ? '✓' : '—', color: 'bg-blue-100 text-blue-600', path: '/alumni/profile' },
        ].map((s) => (
          <Link key={s.label} to={s.path} className="card p-3 sm:p-5 flex flex-col sm:flex-row items-center sm:items-start gap-2 sm:gap-4 hover:border-primary-200 text-center sm:text-left">
            <div className={`w-10 h-10 sm:w-12 sm:h-12 ${s.color} rounded-xl flex items-center justify-center flex-shrink-0`}>
              <s.icon className="w-5 h-5 sm:w-6 sm:h-6" />
            </div>
            <div>
              <p className="text-xl sm:text-2xl font-bold text-dark-800">{s.value}</p>
              <p className="text-gray-500 text-xs sm:text-sm leading-tight">{s.label}</p>
            </div>
          </Link>
        ))}
      </div>

      {/* Quick actions */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Link to="/alumni/podcast" className="card p-5 border-dashed border-2 border-gray-200 hover:border-primary-300 group transition-all">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-purple-100 rounded-xl flex items-center justify-center group-hover:bg-purple-200 transition-colors">
              <Mic className="w-5 h-5 text-purple-600" />
            </div>
            <div>
              <p className="font-semibold text-dark-800 text-sm">Buat Podcast Baru</p>
              <p className="text-gray-400 text-xs">Bagikan cerita dan insight Anda</p>
            </div>
            <Plus className="w-4 h-4 text-gray-300 group-hover:text-primary-500 ml-auto transition-colors" />
          </div>
        </Link>
        <Link to="/alumni/jobs" className="card p-5 border-dashed border-2 border-gray-200 hover:border-primary-300 group transition-all">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-green-100 rounded-xl flex items-center justify-center group-hover:bg-green-200 transition-colors">
              <Briefcase className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <p className="font-semibold text-dark-800 text-sm">Posting Lowongan</p>
              <p className="text-gray-400 text-xs">Bantu alumni lain menemukan kerja</p>
            </div>
            <Plus className="w-4 h-4 text-gray-300 group-hover:text-primary-500 ml-auto transition-colors" />
          </div>
        </Link>
      </div>

      {/* Testimonial */}
      <div className="card p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Quote className="w-5 h-5 text-primary-500" />
            <h2 className="font-semibold text-dark-800">Testimonial Saya</h2>
            <span className="text-xs text-gray-400">(tampil di landing page)</span>
          </div>
          {!showTestiForm && (
            <button onClick={() => setShowTestiForm(true)} className="text-sm text-primary-500 font-medium hover:text-primary-600">
              {myTestimonial ? 'Edit' : '+ Tulis'}
            </button>
          )}
        </div>

        {showTestiForm ? (
          <div className="space-y-3">
            <textarea
              value={testiText}
              onChange={(e) => setTestiText(e.target.value)}
              rows={4}
              placeholder="Ceritakan pengalaman Anda di Al-Izhar dan setelah lulus..."
              className="input-field resize-none"
            />
            <p className="text-xs text-gray-400">
              Testimonial akan tampil di halaman utama setelah disetujui admin.
            </p>
            <div className="flex gap-3">
              <button onClick={() => setShowTestiForm(false)} className="btn-secondary text-sm py-2">Batal</button>
              <button onClick={handleSaveTestimonial} disabled={savingTesti}
                className="btn-primary text-sm py-2 flex items-center gap-2 disabled:opacity-60">
                {savingTesti
                  ? <><div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />Mengirim...</>
                  : <><Send className="w-3.5 h-3.5" />Kirim</>
                }
              </button>
            </div>
          </div>
        ) : myTestimonial ? (
          <div>
            <p className="text-gray-600 text-sm leading-relaxed mb-3 italic">"{myTestimonial.content}"</p>
            {(() => {
              const s = statusInfo[myTestimonial.status]
              return (
                <span className={`badge ${s.cls} flex items-center gap-1 w-fit`}>
                  {s.icon && <s.icon className="w-3 h-3" />}
                  {s.label}
                </span>
              )
            })()}
          </div>
        ) : (
          <div className="text-center py-6">
            <Quote className="w-10 h-10 mx-auto mb-2 text-gray-200" />
            <p className="text-gray-400 text-sm">Belum ada testimonial</p>
            <button onClick={() => setShowTestiForm(true)} className="text-primary-500 text-sm font-medium mt-1 hover:text-primary-600">
              Tulis sekarang →
            </button>
          </div>
        )}
      </div>

      {/* Latest news */}
      {latestNews.length > 0 && (
        <div className="card p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-dark-800">Berita Terbaru</h2>
            <Link to="/alumni/news" className="text-primary-500 text-sm font-medium">Lihat semua</Link>
          </div>
          <div className="space-y-3">
            {latestNews.map((n) => (
              <div key={n.id} className="flex items-start gap-3 p-3 rounded-xl hover:bg-gray-50">
                <div className="w-8 h-8 bg-primary-100 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5">
                  <Newspaper className="w-4 h-4 text-primary-500" />
                </div>
                <div>
                  <p className="text-sm font-medium text-dark-800">{n.title}</p>
                  <p className="text-xs text-gray-400 mt-0.5">
                    {new Date(n.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'long' })}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
