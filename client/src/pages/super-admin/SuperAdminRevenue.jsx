import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabase'
import { TrendingUp, Mic, Briefcase, DollarSign, Filter } from 'lucide-react'

const MONTHS = ['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Ags','Sep','Okt','Nov','Des']

export default function SuperAdminRevenue() {
  const [transactions, setTransactions] = useState([])
  const [loading, setLoading]  = useState(true)
  const [filterType, setFilterType] = useState('all')
  const [filterYear, setFilterYear] = useState(new Date().getFullYear())
  const [filterMonth, setFilterMonth] = useState(0) // 0 = semua bulan

  useEffect(() => { fetchTransactions() }, [filterType, filterYear, filterMonth])

  const fetchTransactions = async () => {
    setLoading(true)
    let query = supabase
      .from('transactions')
      .select('*, profiles(full_name, email)')
      .eq('payment_status', 'paid')
      .order('created_at', { ascending: false })

    if (filterType !== 'all') query = query.eq('type', filterType)

    const { data } = await query
    let result = data || []

    // Filter tahun/bulan di client (Supabase tidak support date functions di free tier)
    result = result.filter(t => {
      const d = new Date(t.created_at)
      const matchYear  = d.getFullYear() === filterYear
      const matchMonth = filterMonth === 0 || d.getMonth() + 1 === filterMonth
      return matchYear && matchMonth
    })

    setTransactions(result)
    setLoading(false)
  }

  // Hitung stats
  const totalRevenue    = transactions.reduce((s, t) => s + (t.amount || 0), 0)
  const podcastRevenue  = transactions.filter(t => t.type === 'podcast').reduce((s, t) => s + (t.amount || 0), 0)
  const jobRevenue      = transactions.filter(t => t.type === 'job').reduce((s, t) => s + (t.amount || 0), 0)

  // Hitung per bulan untuk bar chart
  const monthlyData = MONTHS.map((_, i) => {
    const monthTrx = transactions.filter(t => new Date(t.created_at).getMonth() === i)
    return monthTrx.reduce((s, t) => s + (t.amount || 0), 0)
  })
  const maxMonthly = Math.max(...monthlyData, 1)

  const years = Array.from({ length: 5 }, (_, i) => new Date().getFullYear() - i)

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Laporan Pemasukan</h1>
        <p className="text-slate-400 text-sm mt-1">Rekap transaksi podcast dan loker yang sudah dibayar</p>
      </div>

      {/* Filter */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-wrap gap-3 items-center">
        <Filter className="w-4 h-4 text-slate-500" />
        {/* Tahun */}
        <select value={filterYear} onChange={e => setFilterYear(Number(e.target.value))}
          className="bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:ring-2 focus:ring-violet-500">
          {years.map(y => <option key={y} value={y}>{y}</option>)}
        </select>
        {/* Bulan */}
        <select value={filterMonth} onChange={e => setFilterMonth(Number(e.target.value))}
          className="bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:ring-2 focus:ring-violet-500">
          <option value={0}>Semua Bulan</option>
          {MONTHS.map((m, i) => <option key={m} value={i+1}>{m}</option>)}
        </select>
        {/* Tipe */}
        {['all','podcast','job'].map(t => (
          <button key={t} onClick={() => setFilterType(t)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
              filterType === t ? 'bg-violet-500 text-white' : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
            }`}>
            {t === 'all' ? 'Semua' : t === 'podcast' ? 'Podcast' : 'Loker'}
          </button>
        ))}
      </div>

      {/* Stats — 2 kolom di mobile, 3 di sm+ */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-5">
        {[
          { label: 'Total Pemasukan',    value: `Rp ${totalRevenue.toLocaleString('id-ID')}`,   icon: DollarSign, color: 'from-emerald-500 to-green-600' },
          { label: 'Pemasukan Podcast',  value: `Rp ${podcastRevenue.toLocaleString('id-ID')}`, icon: Mic,        color: 'from-purple-500 to-purple-600' },
          { label: 'Pemasukan Loker',    value: `Rp ${jobRevenue.toLocaleString('id-ID')}`,     icon: Briefcase,  color: 'from-blue-500 to-blue-600' },
        ].map(s => (
          <div key={s.label} className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5">
            {/* Icon + angka sejajar */}
            <div className="flex items-center gap-2.5 mb-1.5">
              <div className={`w-9 h-9 sm:w-10 sm:h-10 bg-gradient-to-br ${s.color} rounded-xl flex items-center justify-center flex-shrink-0`}>
                <s.icon className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
              </div>
              <p className="text-base sm:text-xl font-bold text-white leading-tight">
                {loading ? '...' : s.value}
              </p>
            </div>
            {/* Label di bawah */}
            <p className="text-slate-400 text-xs sm:text-sm">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Bar Chart per Bulan */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
        <h2 className="font-semibold text-white mb-5 flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-violet-400" /> Pemasukan per Bulan ({filterYear})
        </h2>
        <div className="flex items-end gap-1 sm:gap-2 h-36 sm:h-40">
          {monthlyData.map((val, i) => (
            <div key={i} className="flex-1 flex flex-col items-center gap-1">
              <span className="text-[10px] sm:text-xs text-slate-500 hidden sm:block">{val > 0 ? `${(val/1000).toFixed(0)}k` : ''}</span>
              <div className="w-full rounded-t-lg transition-all duration-500"
                style={{ height: `${(val / maxMonthly) * 100}%`, minHeight: val > 0 ? 4 : 0, background: val > 0 ? '#a855f7' : '#1e293b' }} />
              <span className="text-[10px] sm:text-xs text-slate-500">{MONTHS[i]}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Tabel Transaksi */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
        <div className="px-4 sm:px-6 py-4 border-b border-slate-800 flex items-center justify-between">
          <h2 className="font-semibold text-white">Detail Transaksi</h2>
          <span className="text-slate-400 text-sm">{transactions.length} transaksi</span>
        </div>
        {loading ? (
          <div className="flex items-center justify-center h-32">
            <div className="animate-spin rounded-full h-8 w-8 border-4 border-violet-500 border-t-transparent" />
          </div>
        ) : transactions.length === 0 ? (
          <p className="text-slate-500 text-sm text-center py-10">Belum ada transaksi</p>
        ) : (
        <div className="divide-y divide-slate-800">
            {transactions.map(t => (
              <div key={t.id} className="flex items-start gap-3 px-4 py-4 sm:px-6">
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5 ${t.type === 'podcast' ? 'bg-purple-500/10' : 'bg-blue-500/10'}`}>
                  {t.type === 'podcast' ? <Mic className="w-4 h-4 text-purple-400" /> : <Briefcase className="w-4 h-4 text-blue-400" />}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 sm:gap-4">
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-white truncate">{t.profiles?.full_name || '-'}</p>
                      <p className="text-xs text-slate-500 truncate">{t.profiles?.email}</p>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <span className={`badge text-xs ${t.type === 'podcast' ? 'bg-purple-500/10 text-purple-400' : 'bg-blue-500/10 text-blue-400'}`}>
                        {t.type === 'podcast' ? 'Podcast' : 'Loker'}
                      </span>
                      <div className="text-right">
                        <p className="text-sm font-semibold text-emerald-400">Rp {t.amount?.toLocaleString('id-ID')}</p>
                        <p className="text-xs text-slate-500">{new Date(t.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
                      </div>
                    </div>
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
