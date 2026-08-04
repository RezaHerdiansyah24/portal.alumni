import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabase'
import { Search, Users, GraduationCap, Mail, Phone, Calendar } from 'lucide-react'

const API_URL = import.meta.env.VITE_API_URL

const UNIT_COLORS = {
  KB:  'bg-pink-100 text-pink-700',
  TK:  'bg-purple-100 text-purple-700',
  SD:  'bg-blue-100 text-blue-700',
  SMP: 'bg-green-100 text-green-700',
  SMA: 'bg-primary-100 text-primary-700',
}

export default function AdminAlumni() {
  const [alumni, setAlumni] = useState([])
  const [search, setSearch] = useState('')
  const [filterUnit, setFilterUnit] = useState('all')
  const [loading, setLoading] = useState(true)
  const [total, setTotal] = useState(0)

  useEffect(() => { fetchAlumni() }, [])

  const fetchAlumni = async () => {
    setLoading(true)
    const { data, count } = await supabase
      .from('profiles')
      .select('*', { count: 'exact' })
      .eq('role', 'alumni')
      .order('created_at', { ascending: false })
    setAlumni(data || [])
    setTotal(count || 0)
    setLoading(false)
  }

  const filtered = alumni.filter(a => {
    const matchSearch =
      a.full_name?.toLowerCase().includes(search.toLowerCase()) ||
      a.email?.toLowerCase().includes(search.toLowerCase()) ||
      a.major?.toLowerCase().includes(search.toLowerCase())
    const matchUnit = filterUnit === 'all' || a.units?.includes(filterUnit)
    return matchSearch && matchUnit
  })

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-dark-800">Data Alumni</h1>
          <p className="text-gray-500 text-sm mt-1">{total} alumni terdaftar</p>
        </div>
      </div>

      {/* Filter bar */}
      <div className="card p-4 space-y-3">
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Cari nama, email, atau program studi..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input-field pl-10"
          />
        </div>
        {/* Unit filter */}
        <div className="flex gap-2 flex-wrap items-center">
          {['all', 'KB', 'TK', 'SD', 'SMP', 'SMA'].map(u => (
            <button
              key={u}
              onClick={() => setFilterUnit(u)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
                filterUnit === u
                  ? 'bg-primary-500 border-primary-500 text-white'
                  : 'bg-white border-gray-200 text-gray-600 hover:border-primary-300'
              }`}
            >
              {u === 'all' ? 'Semua Unit' : `Unit ${u}`}
            </button>
          ))}
          <span className="text-xs text-gray-400">
            {filtered.length} data
          </span>
        </div>
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-8 w-8 border-4 border-primary-500 border-t-transparent" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16">
            <Users className="w-12 h-12 text-gray-200 mx-auto mb-3" />
            <p className="text-gray-400 font-medium">Tidak ada data alumni</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  <th className="text-left px-4 sm:px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Alumni</th>
                  <th className="text-left px-4 sm:px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider hidden md:table-cell">Kontak</th>
                  <th className="text-left px-4 sm:px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Unit</th>
                  <th className="text-left px-4 sm:px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider hidden sm:table-cell">Program Studi</th>
                  <th className="text-left px-4 sm:px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider hidden sm:table-cell">Tahun Lulus</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filtered.map((a) => (
                  <tr key={a.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 sm:px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 bg-primary-100 rounded-full flex items-center justify-center flex-shrink-0 overflow-hidden">
                          {a.avatar_url ? (
                            <img
                              src={`${API_URL}/uploads/${a.avatar_url}`}
                              alt={a.full_name}
                              className="w-full h-full object-cover"
                              onError={(e) => { e.target.style.display = 'none'; e.target.nextSibling.style.display = 'flex' }}
                            />
                          ) : null}
                          <span
                            className="text-primary-600 font-bold text-sm"
                            style={{ display: a.avatar_url ? 'none' : 'flex' }}
                          >
                            {a.full_name?.charAt(0)?.toUpperCase()}
                          </span>
                        </div>
                        <div className="min-w-0">
                          <p className="font-medium text-dark-800 text-sm truncate">{a.full_name}</p>
                          <p className="text-gray-400 text-xs truncate">{a.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 sm:px-6 py-4 hidden md:table-cell">
                      <div className="space-y-1">
                        <div className="flex items-center gap-1.5 text-xs text-gray-500">
                          <Mail className="w-3 h-3 flex-shrink-0" /><span className="truncate max-w-[140px]">{a.email}</span>
                        </div>
                        {a.phone && (
                          <div className="flex items-center gap-1.5 text-xs text-gray-500">
                            <Phone className="w-3 h-3" />{a.phone}
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="px-4 sm:px-6 py-4">
                      <div className="flex flex-wrap gap-1">
                        {a.units?.length > 0
                          ? a.units.map(u => (
                              <span key={u} className={`px-1.5 py-0.5 rounded-full text-xs font-semibold ${UNIT_COLORS[u] || 'bg-gray-100 text-gray-600'}`}>
                                {u}
                              </span>
                            ))
                          : <span className="text-gray-300 text-xs">—</span>
                        }
                      </div>
                    </td>
                    <td className="px-4 sm:px-6 py-4 hidden sm:table-cell">
                      <div className="flex items-center gap-1.5 text-sm text-gray-600">
                        <GraduationCap className="w-4 h-4 text-gray-400 flex-shrink-0" />
                        <span className="truncate max-w-[120px]">{a.major || '—'}</span>
                      </div>
                    </td>
                    <td className="px-4 sm:px-6 py-4 hidden sm:table-cell">
                      <div className="flex items-center gap-1.5 text-sm text-gray-600">
                        <Calendar className="w-4 h-4 text-gray-400" />
                        {a.graduation_year || '—'}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
