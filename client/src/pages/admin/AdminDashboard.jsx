import { useEffect, useState } from 'react'
import { Users, Briefcase, Mic, Newspaper, TrendingUp, Quote } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { Link } from 'react-router-dom'

const UNIT_COLORS = {
  KB:  'bg-pink-100 text-pink-700',
  TK:  'bg-purple-100 text-purple-700',
  SD:  'bg-blue-100 text-blue-700',
  SMP: 'bg-green-100 text-green-700',
  SMA: 'bg-primary-100 text-primary-700',
}

function StatCard({ icon: Icon, label, value, color, sub, to }) {
  const content = (
    <div className="card p-4 sm:p-5 cursor-pointer hover:border-primary-200 transition-all">
      <div className="flex items-start justify-between mb-3">
        <div className={`w-10 h-10 sm:w-11 sm:h-11 ${color} rounded-xl flex items-center justify-center flex-shrink-0`}>
          <Icon className="w-5 h-5 text-white" />
        </div>
        <span className="text-xs text-green-600 font-medium bg-green-50 px-2 py-0.5 rounded-full flex items-center gap-1">
          <TrendingUp className="w-3 h-3" />+{sub || 0}%
        </span>
      </div>
      <p className="text-2xl sm:text-3xl font-bold text-dark-800 mb-0.5">{value}</p>
      <p className="text-gray-500 text-xs sm:text-sm">{label}</p>
    </div>
  )
  return to ? <Link to={to}>{content}</Link> : content
}

export default function AdminDashboard() {
  const [stats, setStats] = useState({ alumni: 0, jobs: 0, podcasts: 0, news: 0, testimonials: 0 })
  const [recentAlumni, setRecentAlumni] = useState([])
  const [recentJobs, setRecentJobs] = useState([])
  const [unitStats, setUnitStats] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => { fetchStats() }, [])

  const fetchStats = async () => {
    const [a, j, p, n, t, ra, rj] = await Promise.all([
      supabase.from('profiles').select('id', { count: 'exact', head: true }).eq('role', 'alumni'),
      supabase.from('job_vacancies').select('id', { count: 'exact', head: true }),
      supabase.from('podcasts').select('id', { count: 'exact', head: true }),
      supabase.from('news').select('id', { count: 'exact', head: true }),
      supabase.from('testimonials').select('id', { count: 'exact', head: true }).eq('status', 'pending'),
      supabase.from('profiles').select('*').eq('role', 'alumni').order('created_at', { ascending: false }).limit(5),
      supabase.from('job_vacancies').select('*, profiles(full_name)').order('created_at', { ascending: false }).limit(4),
    ])

    setStats({
      alumni: a.count || 0,
      jobs: j.count || 0,
      podcasts: p.count || 0,
      news: n.count || 0,
      testimonials: t.count || 0,
    })
    setRecentAlumni(ra.data || [])
    setRecentJobs(rj.data || [])

    // Hitung alumni per unit dari data yang ada
    const allAlumni = ra.data || []
    const units = ['KB', 'TK', 'SD', 'SMP', 'SMA']
    // Ambil semua alumni untuk hitung unit (limit 200 untuk estimasi)
    const { data: allData } = await supabase.from('profiles').select('units').eq('role', 'alumni').limit(200)
    const counts = units.map(u => ({
      unit: u,
      count: (allData || []).filter(d => d.units?.includes(u)).length
    }))
    setUnitStats(counts)
    setLoading(false)
  }

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="animate-spin rounded-full h-10 w-10 border-4 border-primary-500 border-t-transparent" />
    </div>
  )

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-dark-800">Dashboard Admin</h1>
        <p className="text-gray-500 text-sm mt-1">Ringkasan Portal Alumni Al-Izhar Pondok Labu</p>
      </div>

      {/* Stats — 2 kolom di mobile, 4 di desktop */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
        <StatCard icon={Users}     label="Total Alumni"      value={stats.alumni}    color="bg-blue-500"    sub={12} to="/admin/alumni" />
        <StatCard icon={Briefcase} label="Lowongan Aktif"    value={stats.jobs}      color="bg-green-500"   sub={8}  to="/admin/jobs" />
        <StatCard icon={Mic}       label="Episode Podcast"   value={stats.podcasts}  color="bg-purple-500"  sub={5}  to="/admin/podcast" />
        <StatCard icon={Newspaper} label="Berita Published"  value={stats.news}      color="bg-primary-500" sub={15} to="/admin/news" />
      </div>

      {/* Testimonial pending alert */}
      {stats.testimonials > 0 && (
        <Link to="/admin/testimonials" className="flex items-center gap-3 p-4 bg-yellow-50 border border-yellow-200 rounded-xl hover:bg-yellow-100 transition-colors">
          <Quote className="w-5 h-5 text-yellow-600 flex-shrink-0" />
          <p className="text-yellow-800 text-sm font-medium">
            Ada <span className="font-bold">{stats.testimonials}</span> testimonial menunggu persetujuan Anda
          </p>
          <span className="ml-auto text-yellow-600 text-sm font-medium">Review →</span>
        </Link>
      )}

      {/* Alumni per unit */}
      <div className="card p-4 sm:p-6">
        <h2 className="font-semibold text-dark-800 mb-3">Alumni per Unit</h2>
        <div className="grid grid-cols-5 gap-2 sm:gap-3">
          {unitStats.map(({ unit, count }) => (
            <div key={unit} className={`p-2.5 sm:p-4 rounded-xl text-center ${UNIT_COLORS[unit] || 'bg-gray-100 text-gray-600'}`}>
              <p className="text-xl sm:text-2xl font-bold">{count}</p>
              <p className="text-xs font-semibold mt-0.5">{unit}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
        {/* Recent Alumni */}
        <div className="card p-4 sm:p-6">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-semibold text-dark-800">Alumni Terbaru</h2>
            <Link to="/admin/alumni" className="text-primary-500 text-sm font-medium">Semua →</Link>
          </div>
          {recentAlumni.length === 0 ? (
            <p className="text-gray-400 text-sm text-center py-8">Belum ada alumni terdaftar</p>
          ) : (
            <div className="space-y-2">
              {recentAlumni.map((a) => (
                <div key={a.id} className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-gray-50">
                  <div className="w-9 h-9 bg-primary-100 rounded-full flex items-center justify-center flex-shrink-0 overflow-hidden">
                    {a.avatar_url ? (
                      <img
                        src={`${import.meta.env.VITE_API_URL}/uploads/${a.avatar_url}`}
                        alt={a.full_name}
                        className="w-full h-full object-cover"
                        onError={e => { e.target.style.display = 'none'; e.target.nextSibling.style.display = 'flex' }}
                      />
                    ) : null}
                    <span
                      className="text-primary-600 font-bold text-sm"
                      style={{ display: a.avatar_url ? 'none' : 'flex' }}
                    >
                      {a.full_name?.charAt(0)?.toUpperCase()}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-dark-800 truncate">{a.full_name}</p>
                    <p className="text-xs text-gray-400">{a.major || '—'} · {a.graduation_year || '—'}</p>
                  </div>
                  <div className="flex gap-1 flex-shrink-0">
                    {a.units?.slice(0, 2).map(u => (
                      <span key={u} className={`px-1.5 py-0.5 rounded text-xs font-semibold ${UNIT_COLORS[u] || 'bg-gray-100 text-gray-600'}`}>
                        {u}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Jobs */}
        <div className="card p-4 sm:p-6">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-semibold text-dark-800">Lowongan Terbaru</h2>
            <Link to="/admin/jobs" className="text-primary-500 text-sm font-medium">Semua →</Link>
          </div>
          {recentJobs.length === 0 ? (
            <p className="text-gray-400 text-sm text-center py-8">Belum ada lowongan</p>
          ) : (
            <div className="space-y-2">
              {recentJobs.map((j) => (
                <div key={j.id} className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-gray-50">
                  <div className="w-9 h-9 bg-green-100 rounded-xl flex items-center justify-center flex-shrink-0">
                    <Briefcase className="w-4 h-4 text-green-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-dark-800 truncate">{j.title}</p>
                    <p className="text-xs text-gray-400 truncate">{j.company} · {j.location}</p>
                  </div>
                  <span className={`badge text-xs flex-shrink-0 ${j.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                    {j.status === 'active' ? 'Aktif' : 'Tutup'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
