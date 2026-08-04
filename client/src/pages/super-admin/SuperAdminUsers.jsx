import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../contexts/AuthContext'
import { Users, Search, Shield, UserX, UserCheck, AlertTriangle, X, ChevronDown } from 'lucide-react'
import toast from 'react-hot-toast'

const TABS = [
  { id: 'all',     label: 'Semua' },
  { id: 'alumni',  label: 'Alumni' },
  { id: 'admin',   label: 'Admin' },
  { id: 'blocked', label: 'Diblokir' },
]

const ROLE_COLORS = {
  super_admin: 'bg-violet-100 text-violet-700',
  admin:       'bg-blue-100 text-blue-700',
  alumni:      'bg-green-100 text-green-700',
}

export default function SuperAdminUsers() {
  const { profile: myProfile } = useAuth()
  const [users, setUsers]           = useState([])
  const [blocked, setBlocked]       = useState([])
  const [search, setSearch]         = useState('')
  const [activeTab, setActiveTab]   = useState('all')
  const [loading, setLoading]       = useState(true)
  const [blockModal, setBlockModal] = useState(null)
  const [blockReason, setBlockReason] = useState('')
  const [saving, setSaving]         = useState(false)

  useEffect(() => { fetchAll() }, [])

  const fetchAll = async () => {
    setLoading(true)
    const [usersRes, blockedRes] = await Promise.all([
      supabase.from('profiles').select('*').order('created_at', { ascending: false }),
      supabase.from('blocked_users').select('*'),
    ])
    setUsers(usersRes.data || [])
    setBlocked(blockedRes.data || [])
    setLoading(false)
  }

  const isBlocked = (user) => blocked.some(b => b.user_id === user.id || b.email === user.email)

  const handleChangeRole = async (user, newRole) => {
    if (!confirm(`Ubah role ${user.full_name} menjadi ${newRole}?`)) return
    setSaving(true)
    try {
      await supabase.from('profiles').update({ role: newRole }).eq('id', user.id)
      await supabase.from('audit_logs').insert({
        actor_id: myProfile.id, action: 'change_role',
        target_id: user.id, target_type: 'user',
        old_value: { role: user.role }, new_value: { role: newRole }
      })
      toast.success(`Role ${user.full_name} diubah ke ${newRole}`)
      fetchAll()
    } catch (err) {
      toast.error(err.message)
    } finally {
      setSaving(false)
    }
  }

  const handleBlock = async () => {
    if (!blockModal) return
    setSaving(true)
    try {
      await supabase.from('blocked_users').insert({
        user_id: blockModal.id, email: blockModal.email,
        reason: blockReason, blocked_by: myProfile.id
      })
      await supabase.from('audit_logs').insert({
        actor_id: myProfile.id, action: 'block_user',
        target_id: blockModal.id, target_type: 'user',
        new_value: { reason: blockReason }
      })
      toast.success(`${blockModal.full_name} berhasil diblokir`)
      setBlockModal(null); setBlockReason('')
      fetchAll()
    } catch (err) {
      toast.error(err.message)
    } finally {
      setSaving(false)
    }
  }

  const handleUnblock = async (user) => {
    if (!confirm(`Buka blokir ${user.full_name}?`)) return
    setSaving(true)
    try {
      await supabase.from('blocked_users').delete()
        .or(`user_id.eq.${user.id},email.eq.${user.email}`)
      await supabase.from('audit_logs').insert({
        actor_id: myProfile.id, action: 'unblock_user',
        target_id: user.id, target_type: 'user'
      })
      toast.success(`Blokir ${user.full_name} dibuka`)
      fetchAll()
    } catch (err) {
      toast.error(err.message)
    } finally {
      setSaving(false)
    }
  }

  const filtered = users.filter(u => {
    const matchSearch = u.full_name?.toLowerCase().includes(search.toLowerCase()) ||
                        u.email?.toLowerCase().includes(search.toLowerCase())
    if (activeTab === 'blocked') return matchSearch && isBlocked(u)
    if (activeTab === 'all') return matchSearch
    return matchSearch && u.role === activeTab
  })

  const counts = {
    all: users.length,
    alumni: users.filter(u => u.role === 'alumni').length,
    admin: users.filter(u => u.role === 'admin').length,
    blocked: users.filter(u => isBlocked(u)).length,
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Manajemen User</h1>
        <p className="text-slate-400 text-sm mt-1">Kelola role, blokir, dan pantau semua pengguna</p>
      </div>

      {/* Search */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
          <input value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Cari nama atau email..."
            className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 pl-10 text-white text-sm placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-violet-500" />
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 flex-wrap">
        {TABS.map(tab => (
          <button key={tab.id} onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all flex items-center gap-2 ${
              activeTab === tab.id
                ? 'bg-violet-500 text-white'
                : 'bg-slate-900 text-slate-400 border border-slate-800 hover:border-slate-700'
            }`}>
            {tab.label}
            <span className={`px-1.5 py-0.5 rounded-full text-xs font-bold ${activeTab === tab.id ? 'bg-white/20' : 'bg-slate-800'}`}>
              {counts[tab.id]}
            </span>
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center h-48">
            <div className="animate-spin rounded-full h-8 w-8 border-4 border-violet-500 border-t-transparent" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-14">
            <Users className="w-12 h-12 text-slate-700 mx-auto mb-3" />
            <p className="text-slate-500">Tidak ada user di kategori ini</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-800">
            {filtered.map(u => {
              const uBlocked = isBlocked(u)
              const isSelf = u.id === myProfile?.id
              return (
                <div key={u.id} className={`flex items-start gap-3 px-4 py-4 sm:px-6 sm:py-4 ${uBlocked ? 'opacity-60' : ''}`}>
                  {/* Avatar */}
                  <div className="w-9 h-9 sm:w-10 sm:h-10 bg-slate-800 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 overflow-hidden">
                    {u.avatar_url ? (
                      <img
                        src={`${import.meta.env.VITE_API_URL}/uploads/${u.avatar_url}`}
                        alt={u.full_name}
                        className="w-full h-full object-cover"
                        onError={(e) => { e.target.style.display = 'none'; e.target.nextSibling.style.display = 'flex' }}
                      />
                    ) : null}
                    <span
                      className="text-slate-300 font-bold text-sm"
                      style={{ display: u.avatar_url ? 'none' : 'flex' }}
                    >
                      {u.full_name?.charAt(0)?.toUpperCase()}
                    </span>
                  </div>

                  {/* Info + actions (stacked on mobile, row on sm+) */}
                  <div className="flex-1 min-w-0 flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="font-medium text-white text-sm">{u.full_name}</span>
                        {isSelf && <span className="text-xs text-violet-400">(Anda)</span>}
                        <span className={`badge text-xs ${ROLE_COLORS[u.role] || 'bg-gray-100 text-gray-600'}`}>
                          {u.role}
                        </span>
                        {uBlocked && <span className="badge bg-red-500/10 text-red-400 text-xs">Diblokir</span>}
                      </div>
                      <p className="text-slate-500 text-xs mt-0.5 truncate">{u.email}</p>
                      <p className="text-slate-600 text-xs">Bergabung: {new Date(u.created_at).toLocaleDateString('id-ID')}</p>
                    </div>

                    {/* Action buttons */}
                    {!isSelf && u.role !== 'super_admin' && (
                      <div className="flex items-center gap-2 flex-shrink-0">
                        {/* Ubah role */}
                        {!uBlocked && (
                          <div className="relative group">
                            <button className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-800 text-slate-300 hover:bg-slate-700 text-xs font-medium whitespace-nowrap">
                              Ubah Role <ChevronDown className="w-3 h-3" />
                            </button>
                            <div className="absolute left-0 sm:right-0 sm:left-auto top-8 bg-slate-800 border border-slate-700 rounded-xl shadow-xl overflow-hidden z-10 hidden group-hover:block min-w-[120px]">
                              {u.role !== 'alumni' && (
                                <button onClick={() => handleChangeRole(u, 'alumni')}
                                  className="w-full text-left px-4 py-2.5 text-sm text-slate-300 hover:bg-slate-700 hover:text-white">
                                  → Alumni
                                </button>
                              )}
                              {u.role !== 'admin' && (
                                <button onClick={() => handleChangeRole(u, 'admin')}
                                  className="w-full text-left px-4 py-2.5 text-sm text-slate-300 hover:bg-slate-700 hover:text-white">
                                  → Admin
                                </button>
                              )}
                            </div>
                          </div>
                        )}
                        {/* Blokir / Buka */}
                        {uBlocked ? (
                          <button onClick={() => handleUnblock(u)} disabled={saving}
                            className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-green-500/10 text-green-400 hover:bg-green-500/20 text-xs font-medium whitespace-nowrap">
                            <UserCheck className="w-3.5 h-3.5" /> Buka Blokir
                          </button>
                        ) : (
                          <button onClick={() => { setBlockModal(u); setBlockReason('') }} disabled={saving}
                            className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20 text-xs font-medium whitespace-nowrap">
                            <UserX className="w-3.5 h-3.5" /> Blokir
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* Modal Blokir */}
      {blockModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center p-0 sm:p-6">
          <div className="bg-slate-900 border border-slate-800 rounded-t-3xl sm:rounded-2xl shadow-2xl w-full sm:max-w-md flex flex-col">
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-4 sm:px-7 sm:py-5 border-b border-slate-800 rounded-t-3xl sm:rounded-t-2xl">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-red-500/10 rounded-full flex items-center justify-center">
                  <AlertTriangle className="w-4 h-4 text-red-400" />
                </div>
                <div>
                  <h2 className="font-bold text-white text-base">Blokir Akun</h2>
                  <p className="text-slate-500 text-xs mt-0.5 max-w-[200px] truncate">{blockModal.full_name}</p>
                </div>
              </div>
              <button onClick={() => setBlockModal(null)} className="w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 flex items-center justify-center text-slate-400 transition-colors">
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Body */}
            <div className="px-5 py-5 sm:px-7 sm:py-6 space-y-4">
              <p className="text-sm text-slate-300">
                Blokir akun <strong className="text-white">{blockModal.full_name}</strong>
                <span className="text-slate-500"> ({blockModal.email})</span>?
                User tidak akan bisa login atau mendaftar ulang.
              </p>
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-1.5">Alasan Pemblokiran</label>
                <textarea value={blockReason} onChange={e => setBlockReason(e.target.value)}
                  rows={3} placeholder="Tuliskan alasan pemblokiran..."
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white text-sm placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-red-500 resize-none" />
              </div>
            </div>

            {/* Footer */}
            <div className="flex gap-3 px-5 py-4 sm:px-7 sm:py-5 border-t border-slate-800 bg-slate-950/30 rounded-b-3xl sm:rounded-b-2xl">
              <button onClick={() => setBlockModal(null)} className="flex-1 px-4 py-2.5 rounded-xl bg-slate-800 text-slate-300 hover:bg-slate-700 font-medium text-sm">
                Batal
              </button>
              <button onClick={handleBlock} disabled={saving}
                className="flex-1 px-4 py-2.5 rounded-xl bg-red-500 hover:bg-red-600 text-white font-semibold text-sm disabled:opacity-60 flex items-center justify-center gap-2">
                {saving && <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />}
                {saving ? 'Memblokir...' : 'Blokir Akun'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
