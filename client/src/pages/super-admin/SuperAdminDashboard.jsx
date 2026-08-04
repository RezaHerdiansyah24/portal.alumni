import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabase'
import { Users, Mic, Briefcase, TrendingUp, ArrowRight, Shield } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function SuperAdminDashboard() {
  const [stats, setStats] = useState({ alumni: 0, admin: 0, revenue: 0, transactions: 0 })
  const [recentTrx, setRecentTrx] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      const [alumniRes, adminRes, trxRes] = await Promise.all([
        supabase.from('profiles').select('id', { count: 'exact' }).eq('role', 'alumni'),
        supabase.from('profiles').select('id', { count: 'exact' }).eq('role', 'admin'),
        supabase.from('transactions').select('*, profiles(full_name)').eq('payment_status', 'paid').order('created_at', { ascending: false }).limit(5),
      ])

      const totalRevenue = trxRes.data?.reduce((sum, t) => sum + (t.amount || 0), 0) || 0
      const { count: totalTrx } = await supabase.from('transactions').select('id', { count: 'exact' }).eq('payment_status', 'paid')

      setStats({
        alumni: alumniRes.count || 0,
        admin: adminRes.count || 0,
        revenue: totalRevenue,
        transactions: totalTrx || 0,
      })
      setRecentTrx(trxRes.data || [])
      setLoading(false)
    }
    fetchData()
  }, [])

  const cards = [
    { label: 'Total Alumni',        value: stats.alumni,       icon: Users,       color: 'from-blue-500 to-blue-600',    link: '/super-admin/users' },
    { label: 'Total Admin',         value: stats.admin,        icon: Shield,      color: 'from-violet-500 to-purple-600', link: '/super-admin/users' },
    { label: 'Pemasukan Bulan Ini', value: `Rp ${stats.revenue.toLocaleString('id-ID')}`, icon: TrendingUp, color: 'from-emerald-500 to-green-600', link: '/super-admin/revenue' },
    { label: 'Total Transaksi',     value: stats.transactions, icon: Mic,         color: 'from-orange-500 to-primary-600', link: '/super-admin/revenue' },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Dashboard Super Admin</h1>
        <p className="text-slate-400 text-sm mt-1">Ringkasan sistem dan pemasukan</p>
      </div>

      {/* Stats — 2 kolom di mobile, 4 di xl */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-5">
        {cards.map(card => (
          <Link key={card.label} to={card.link}
            className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5 hover:border-slate-700 transition-all group">
            {/* Icon + angka sejajar */}
            <div className="flex items-center gap-3 mb-2">
              <div className={`w-10 h-10 sm:w-11 sm:h-11 bg-gradient-to-br ${card.color} rounded-xl flex items-center justify-center flex-shrink-0 shadow-lg`}>
                <card.icon className="w-5 h-5 text-white" />
              </div>
              <p className="text-xl sm:text-2xl font-bold text-white leading-none">
                {loading ? '...' : card.value}
              </p>
            </div>
            {/* Label di bawah */}
            <p className="text-slate-400 text-xs sm:text-sm">{card.label}</p>
          </Link>
        ))}
      </div>

      {/* Quick links */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {[
          { label: 'Manajemen User',     desc: 'Kelola alumni, admin, dan blokir akun', path: '/super-admin/users',    icon: Users },
          { label: 'Branding Portal',    desc: 'Ubah nama, logo, dan unit institusi',   path: '/super-admin/branding', icon: Shield },
          { label: 'Laporan Pemasukan',  desc: 'Detail transaksi podcast dan loker',    path: '/super-admin/revenue',  icon: TrendingUp },
        ].map(item => (
          <Link key={item.path} to={item.path}
            className="bg-slate-900 border border-slate-800 hover:border-violet-500/30 rounded-2xl p-5 flex items-center gap-4 group transition-all">
            <div className="w-10 h-10 bg-violet-500/10 border border-violet-500/20 rounded-xl flex items-center justify-center flex-shrink-0">
              <item.icon className="w-5 h-5 text-violet-400" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-white text-sm">{item.label}</p>
              <p className="text-slate-500 text-xs mt-0.5">{item.desc}</p>
            </div>
            <ArrowRight className="w-4 h-4 text-slate-600 group-hover:text-violet-400 transition-colors flex-shrink-0" />
          </Link>
        ))}
      </div>

      {/* Transaksi terbaru */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
        <div className="flex items-center justify-between px-4 sm:px-6 py-4 border-b border-slate-800">
          <h2 className="font-semibold text-white">Transaksi Terbaru</h2>
          <Link to="/super-admin/revenue" className="text-violet-400 text-sm hover:text-violet-300">Lihat semua →</Link>
        </div>
        {loading ? (
          <div className="flex items-center justify-center h-32">
            <div className="animate-spin rounded-full h-8 w-8 border-4 border-violet-500 border-t-transparent" />
          </div>
        ) : recentTrx.length === 0 ? (
          <p className="text-slate-500 text-sm text-center py-10">Belum ada transaksi</p>
        ) : (
          <div className="divide-y divide-slate-800">
            {recentTrx.map(t => (
              <div key={t.id} className="flex items-start gap-3 px-4 sm:px-6 py-4">
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5 ${t.type === 'podcast' ? 'bg-purple-500/10' : 'bg-green-500/10'}`}>
                  {t.type === 'podcast' ? <Mic className="w-4 h-4 text-purple-400" /> : <Briefcase className="w-4 h-4 text-green-400" />}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-white truncate">{t.profiles?.full_name || '-'}</p>
                      <p className="text-xs text-slate-500">{t.type === 'podcast' ? 'Podcast' : 'Loker'} · {new Date(t.created_at).toLocaleDateString('id-ID')}</p>
                    </div>
                    <span className="text-sm font-semibold text-emerald-400 flex-shrink-0">Rp {t.amount?.toLocaleString('id-ID')}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
