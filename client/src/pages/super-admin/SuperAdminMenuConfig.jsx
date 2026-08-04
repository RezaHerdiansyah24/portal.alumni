import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../contexts/AuthContext'
import { Menu, ToggleLeft, ToggleRight, Shield, Users, MessageCircle } from 'lucide-react'
import toast from 'react-hot-toast'

function MenuSection({ role, label, icon: Icon, color, menus, onToggle, saving }) {
  const filtered = menus.filter(m => m.role === role).sort((a, b) => a.sort_order - b.sort_order)
  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
      {/* Header */}
      <div className={`px-5 py-4 border-b border-slate-800 flex items-center gap-2`}>
        <div className={`w-8 h-8 ${color} rounded-lg flex items-center justify-center`}>
          <Icon className="w-4 h-4 text-white" />
        </div>
        <div>
          <h2 className="font-semibold text-white text-sm">{label}</h2>
          <p className="text-xs text-slate-500">{filtered.length} menu</p>
        </div>
        <div className="ml-auto text-xs text-slate-500">
          {filtered.filter(m => m.is_visible).length} aktif
        </div>
      </div>

      {/* Menu list */}
      <div className="p-4 space-y-2">
        {filtered.length === 0 ? (
          <p className="text-slate-600 text-sm text-center py-4">Tidak ada menu</p>
        ) : filtered.map(menu => (
          <div key={menu.id}
            className={`flex items-center gap-3 p-3 rounded-xl transition-colors ${
              menu.is_visible ? 'bg-slate-800' : 'bg-slate-800/30'
            }`}>
            <div className="flex-1 min-w-0">
              <p className={`text-sm font-medium truncate ${menu.is_visible ? 'text-white' : 'text-slate-500'}`}>
                {menu.label}
              </p>
              <p className="text-xs text-slate-600 truncate mt-0.5">{menu.path}</p>
            </div>
            {menu.always_visible ? (
              <span className="text-xs text-slate-500 px-2 py-1 bg-slate-700 rounded-lg flex-shrink-0">
                Wajib
              </span>
            ) : (
              <button
                onClick={() => onToggle(menu)}
                disabled={saving}
                className="flex items-center gap-1.5 flex-shrink-0 transition-all disabled:opacity-50"
              >
                {menu.is_visible ? (
                  <>
                    <ToggleRight className="w-6 h-6 text-green-400" />
                    <span className="text-xs text-green-400 w-10">Aktif</span>
                  </>
                ) : (
                  <>
                    <ToggleLeft className="w-6 h-6 text-slate-600" />
                    <span className="text-xs text-slate-600 w-10">Off</span>
                  </>
                )}
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}

export default function SuperAdminMenuConfig() {
  const { profile } = useAuth()
  const [menus, setMenus]     = useState([])
  const [saving, setSaving]   = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    supabase.from('menu_config').select('*').order('sort_order').then(({ data }) => {
      setMenus(data || [])
      setLoading(false)
    })
  }, [])

  const handleToggle = async (menu) => {
    if (menu.always_visible) return
    setSaving(true)
    try {
      const newVal = !menu.is_visible
      await supabase.from('menu_config').update({ is_visible: newVal }).eq('id', menu.id)
      await supabase.from('audit_logs').insert({
        actor_id: profile.id, action: 'toggle_menu',
        target_id: menu.id, target_type: 'menu',
        old_value: { is_visible: menu.is_visible, menu_key: menu.menu_key, role: menu.role },
        new_value: { is_visible: newVal }
      })
      setMenus(prev => prev.map(m => m.id === menu.id ? { ...m, is_visible: newVal } : m))
      toast.success(`Menu "${menu.label}" ${newVal ? 'diaktifkan' : 'dinonaktifkan'}`)
    } catch (err) {
      toast.error(err.message)
    } finally {
      setSaving(false)
    }
  }

  // Stats
  const adminMenus  = menus.filter(m => m.role === 'admin')
  const alumniMenus = menus.filter(m => m.role === 'alumni')
  const totalActive = menus.filter(m => m.is_visible).length

  if (loading) return (
    <div className="flex items-center justify-center h-48">
      <div className="animate-spin rounded-full h-8 w-8 border-4 border-violet-500 border-t-transparent" />
    </div>
  )

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-white">Konfigurasi Menu</h1>
        <p className="text-slate-400 text-sm mt-1">Atur visibilitas menu per dashboard secara real-time</p>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Total Menu', value: menus.length, color: 'text-slate-300' },
          { label: 'Menu Aktif', value: totalActive, color: 'text-green-400' },
          { label: 'Menu Off', value: menus.length - totalActive, color: 'text-slate-500' },
        ].map(s => (
          <div key={s.label} className="bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-center">
            <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
            <p className="text-xs text-slate-500 mt-0.5">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Info banner */}
      <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-4 text-sm text-slate-400 flex items-start gap-3">
        <Menu className="w-4 h-4 text-violet-400 flex-shrink-0 mt-0.5" />
        <span>Toggle berlaku real-time. Menu berlabel <span className="text-slate-300 font-medium">"Wajib"</span> tidak bisa dinonaktifkan.</span>
      </div>

      {/* Grid 2 kolom */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <MenuSection
          role="admin"
          label="Dashboard Admin"
          icon={Shield}
          color="bg-blue-500"
          menus={menus}
          onToggle={handleToggle}
          saving={saving}
        />
        <MenuSection
          role="alumni"
          label="Dashboard Alumni"
          icon={Users}
          color="bg-green-500"
          menus={menus}
          onToggle={handleToggle}
          saving={saving}
        />
      </div>
    </div>
  )
}
