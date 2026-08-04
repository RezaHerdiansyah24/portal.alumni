import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../contexts/AuthContext'
import Navbar from '../components/landing/Navbar'
import Footer from '../components/landing/Footer'
import { getPageHeaderBg } from '../lib/pageHeaderBg'
import {
  Search, Users2, Star, Briefcase, BookOpen, GraduationCap,
  ChevronRight, Sparkles, ArrowRight, Filter, X
} from 'lucide-react'

const API_URL = import.meta.env.VITE_API_URL

const EXPERTISE_LIST = [
  'Karir & Profesional', 'Wirausaha', 'Teknologi & IT',
  'Desain & Kreatif', 'Keuangan & Bisnis', 'Hukum',
  'Kesehatan', 'Pendidikan', 'Sosial & NGO', 'Lainnya',
]

export default function MentoringPage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [mentors, setMentors] = useState([])
  const [settings, setSettings] = useState(null)
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [filterExpertise, setFilterExpertise] = useState('')
  const [showFilter, setShowFilter] = useState(false)

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    setLoading(true)
    const [cfg, mentorsData] = await Promise.all([
      supabase.from('landing_settings').select('*').single(),
      supabase
        .from('mentor_profiles')
        .select('*, profiles(full_name, avatar_url, units, graduation_year)')
        .eq('status', 'approved')
        .order('created_at', { ascending: false })
    ])
    if (cfg.data) setSettings(cfg.data)
    setMentors(mentorsData.data || [])
    setLoading(false)
  }

  const fetchMentors = fetchData

  const handleDaftarMentor = () => {
    if (!user) {
      navigate('/login')
    } else {
      navigate('/alumni/mentoring')
    }
  }

  const handleRequestMentor = (mentorId) => {
    if (!user) {
      navigate('/login')
    } else {
      navigate('/alumni/mentoring', { state: { requestMentorId: mentorId } })
    }
  }

  const filtered = mentors.filter(m => {
    const name = m.profiles?.full_name?.toLowerCase() || ''
    const title = m.title?.toLowerCase() || ''
    const expertise = m.expertise || []
    const matchSearch = !search || name.includes(search.toLowerCase()) || title.includes(search.toLowerCase())
    const matchExpertise = !filterExpertise || expertise.includes(filterExpertise)
    return matchSearch && matchExpertise
  })

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      {/* Hero */}
      <section className="relative pt-28 pb-20 overflow-hidden" style={getPageHeaderBg(settings, 'mentoring').style}>
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-0 right-0 w-96 h-96 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/3 blur-3xl" />
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-white/5 rounded-full translate-y-1/2 -translate-x-1/4 blur-2xl" />
        </div>
        <div className="max-w-5xl mx-auto px-4 sm:px-6 text-center relative z-10">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/15 backdrop-blur-sm rounded-full text-white/90 text-sm font-medium mb-6">
            <Sparkles className="w-4 h-4" />
            Program Mentoring Alumni
          </div>
          <h1 className="text-3xl sm:text-5xl font-bold text-white mb-5 leading-tight">
            Bimbingan dari Alumni<br className="hidden sm:block" /> Berpengalaman
          </h1>
          <p className="text-white/80 text-base sm:text-lg max-w-2xl mx-auto mb-8 leading-relaxed">
            Terhubung dengan mentor alumni yang siap berbagi pengalaman, wawasan karir,
            dan membimbing perjalanan Anda.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <button
              onClick={handleDaftarMentor}
              className="inline-flex items-center justify-center gap-2 px-7 py-3.5 bg-white text-primary-600 font-bold rounded-xl hover:bg-primary-50 transition-all shadow-lg hover:shadow-xl active:scale-95"
            >
              <GraduationCap className="w-5 h-5" />
              Daftar Jadi Mentor
            </button>
            <a
              href="#mentors"
              className="inline-flex items-center justify-center gap-2 px-7 py-3.5 bg-white/15 backdrop-blur-sm text-white font-semibold rounded-xl hover:bg-white/25 transition-all border border-white/30"
            >
              Temukan Mentor <ChevronRight className="w-4 h-4" />
            </a>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="bg-white border-b border-gray-100">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 grid grid-cols-3 gap-4 text-center">
          {[
            { label: 'Mentor Aktif', value: mentors.length },
            { label: 'Bidang Keahlian', value: '10+' },
            { label: 'Sesi Mentoring', value: mentors.reduce((a, m) => a + (m.total_sessions || 0), 0) },
          ].map(s => (
            <div key={s.label}>
              <p className="text-2xl sm:text-3xl font-bold text-primary-600">{s.value}</p>
              <p className="text-xs sm:text-sm text-gray-500 mt-0.5">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Mentor List */}
      <section id="mentors" className="max-w-6xl mx-auto px-4 sm:px-6 py-12">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h2 className="text-2xl font-bold text-dark-800">Mentor Tersedia</h2>
            <p className="text-gray-500 text-sm mt-1">{filtered.length} mentor siap membimbing Anda</p>
          </div>
          <button
            onClick={handleDaftarMentor}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-primary-500 text-white font-semibold rounded-xl hover:bg-primary-600 transition-all text-sm self-start sm:self-auto"
          >
            <Users2 className="w-4 h-4" />
            Daftar Jadi Mentor
          </button>
        </div>

        {/* Search & Filter */}
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Cari nama atau jabatan mentor..."
              className="w-full pl-10 pr-4 py-3 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-300 focus:border-transparent"
            />
          </div>
          <div className="relative">
            <button
              onClick={() => setShowFilter(f => !f)}
              className={`flex items-center gap-2 px-4 py-3 rounded-xl border text-sm font-medium transition-all ${filterExpertise ? 'bg-primary-500 text-white border-primary-500' : 'bg-white border-gray-200 text-gray-600 hover:border-primary-300'}`}
            >
              <Filter className="w-4 h-4" />
              {filterExpertise || 'Filter Keahlian'}
              {filterExpertise && (
                <button onClick={e => { e.stopPropagation(); setFilterExpertise('') }}>
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </button>
            {showFilter && (
              <div className="absolute right-0 top-12 z-20 bg-white border border-gray-100 rounded-2xl shadow-xl p-3 w-56">
                {EXPERTISE_LIST.map(e => (
                  <button
                    key={e}
                    onClick={() => { setFilterExpertise(e); setShowFilter(false) }}
                    className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${filterExpertise === e ? 'bg-primary-50 text-primary-600 font-medium' : 'text-gray-600 hover:bg-gray-50'}`}
                  >
                    {e}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center h-48">
            <div className="animate-spin rounded-full h-8 w-8 border-4 border-primary-500 border-t-transparent" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20">
            <Users2 className="w-14 h-14 text-gray-200 mx-auto mb-4" />
            <h3 className="font-semibold text-dark-800 mb-2">Belum ada mentor tersedia</h3>
            <p className="text-gray-400 text-sm mb-6">Jadilah yang pertama mendaftar sebagai mentor!</p>
            <button onClick={handleDaftarMentor} className="inline-flex items-center gap-2 px-6 py-3 bg-primary-500 text-white font-semibold rounded-xl hover:bg-primary-600 transition-all">
              <GraduationCap className="w-4 h-4" /> Daftar Jadi Mentor
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filtered.map(mentor => (
              <MentorCard
                key={mentor.id}
                mentor={mentor}
                onRequest={() => handleRequestMentor(mentor.id)}
              />
            ))}
          </div>
        )}
      </section>

      {/* CTA Section */}
      <section className="bg-gradient-to-r from-primary-500 to-primary-600 py-14">
        <div className="max-w-3xl mx-auto px-4 text-center">
          <h2 className="text-2xl sm:text-3xl font-bold text-white mb-3">Siap Berbagi Pengalaman?</h2>
          <p className="text-white/80 mb-7 text-base">
            Daftarkan diri sebagai mentor dan bantu alumni lain berkembang
          </p>
          <button
            onClick={handleDaftarMentor}
            className="inline-flex items-center gap-2 px-8 py-4 bg-white text-primary-600 font-bold rounded-xl hover:bg-primary-50 transition-all shadow-lg hover:shadow-xl"
          >
            Mulai Sebagai Mentor <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      </section>

      <Footer />
    </div>
  )
}

function MentorCard({ mentor, onRequest }) {
  const profile = mentor.profiles || {}
  const expertise = mentor.expertise || []
  const avatarSrc = profile.avatar_url ? `${API_URL}/uploads/${profile.avatar_url}` : null
  const initials = profile.full_name?.charAt(0)?.toUpperCase() || '?'

  const statusColor = {
    available: 'bg-green-100 text-green-700',
    busy: 'bg-yellow-100 text-yellow-700',
    unavailable: 'bg-gray-100 text-gray-500',
  }[mentor.availability_status] || 'bg-gray-100 text-gray-500'

  const statusLabel = {
    available: 'Tersedia',
    busy: 'Sibuk',
    unavailable: 'Tidak Tersedia',
  }[mentor.availability_status] || '-'

  return (
    <div className="bg-white rounded-2xl border border-gray-100 hover:border-primary-200 hover:shadow-lg transition-all duration-200 overflow-hidden group">
      {/* Header */}
      <div className="bg-gradient-to-br from-primary-50 to-primary-100 p-5 pb-3">
        <div className="flex items-start gap-3">
          <div className="w-14 h-14 rounded-2xl overflow-hidden bg-primary-200 flex items-center justify-center flex-shrink-0 shadow-md">
            {avatarSrc ? (
              <img src={avatarSrc} alt={profile.full_name} className="w-full h-full object-cover" />
            ) : (
              <span className="text-primary-700 font-bold text-xl">{initials}</span>
            )}
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-bold text-dark-800 truncate">{profile.full_name}</h3>
            <p className="text-primary-600 text-sm font-medium truncate">{mentor.title}</p>
            {mentor.generation && (
              <p className="text-gray-400 text-xs mt-0.5 flex items-center gap-1">
                <GraduationCap className="w-3 h-3" /> {mentor.generation}
              </p>
            )}
          </div>
        </div>
      </div>

      <div className="p-5 space-y-4">
        {/* Stats */}
        <div className="flex items-center justify-between">
          <span className={`px-2.5 py-1 rounded-lg text-xs font-semibold ${statusColor}`}>
            {statusLabel}
          </span>
          <div className="flex items-center gap-3 text-xs text-gray-400">
            {mentor.total_sessions > 0 && (
              <span className="flex items-center gap-1">
                <BookOpen className="w-3.5 h-3.5" /> {mentor.total_sessions} sesi
              </span>
            )}
            {mentor.rating_avg > 0 && (
              <span className="flex items-center gap-1 text-yellow-500">
                <Star className="w-3.5 h-3.5 fill-current" /> {mentor.rating_avg.toFixed(1)}
              </span>
            )}
          </div>
        </div>

        {/* Bio */}
        {mentor.bio && (
          <p className="text-gray-500 text-sm line-clamp-2 leading-relaxed">{mentor.bio}</p>
        )}

        {/* Expertise tags */}
        {expertise.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {expertise.slice(0, 3).map(e => (
              <span key={e} className="px-2 py-0.5 bg-primary-50 text-primary-600 rounded-lg text-xs font-medium">
                {e}
              </span>
            ))}
            {expertise.length > 3 && (
              <span className="px-2 py-0.5 bg-gray-100 text-gray-500 rounded-lg text-xs">
                +{expertise.length - 3}
              </span>
            )}
          </div>
        )}

        {/* CTA */}
        <button
          onClick={onRequest}
          disabled={mentor.availability_status === 'unavailable'}
          className="w-full py-2.5 bg-primary-500 hover:bg-primary-600 disabled:bg-gray-100 disabled:text-gray-400 disabled:cursor-not-allowed text-white font-semibold rounded-xl text-sm transition-all flex items-center justify-center gap-2"
        >
          <Briefcase className="w-4 h-4" />
          {mentor.availability_status === 'unavailable' ? 'Tidak Tersedia' : 'Minta Mentoring'}
        </button>
      </div>
    </div>
  )
}
