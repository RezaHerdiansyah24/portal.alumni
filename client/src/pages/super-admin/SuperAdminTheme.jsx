import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../contexts/AuthContext'
import { usePortalSettings, injectTheme } from '../../contexts/PortalSettingsContext'
import { Palette, Save, Link as LinkIcon } from 'lucide-react'
import toast from 'react-hot-toast'

const PRESETS = [
  { name: 'Orange (Default)', admin: '#f97316', alumni: '#f97316' },
  { name: 'Blue',    admin: '#3b82f6', alumni: '#3b82f6' },
  { name: 'Green',   admin: '#22c55e', alumni: '#22c55e' },
  { name: 'Purple',  admin: '#a855f7', alumni: '#a855f7' },
  { name: 'Red',     admin: '#ef4444', alumni: '#ef4444' },
  { name: 'Teal',    admin: '#14b8a6', alumni: '#14b8a6' },
]

function ColorInput({ label, value, onChange }) {
  return (
    <div>
      <label className="block text-sm font-medium text-slate-400 mb-2">{label}</label>
      <div className="flex items-center gap-3">
        <div className="relative">
          <input type="color" value={value} onChange={e => onChange(e.target.value)}
            className="w-12 h-12 rounded-xl cursor-pointer border-2 border-slate-700 bg-slate-800 p-1" />
        </div>
        <input type="text" value={value} onChange={e => onChange(e.target.value)}
          className="flex-1 bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white text-sm font-mono focus:outline-none focus:ring-2 focus:ring-violet-500" />
        <div className="w-10 h-10 rounded-xl border border-slate-700 flex-shrink-0" style={{ background: value }} />
      </div>
    </div>
  )
}

export default function SuperAdminTheme() {
  const { profile } = useAuth()
  const { refetch } = usePortalSettings()
  const [settingsId, setSettingsId] = useState(null)
  const [adminColor, setAdminColor]   = useState('#f97316')
  const [alumniColor, setAlumniColor] = useState('#f97316')
  const [synced, setSynced]           = useState(true)
  const [saving, setSaving]           = useState(false)
  const [loading, setLoading]         = useState(true)

  useEffect(() => {
    supabase.from('portal_settings').select('*').single().then(({ data }) => {
      if (data) {
        setSettingsId(data.id)
        setAdminColor(data.admin_primary_color || '#f97316')
        setAlumniColor(data.alumni_primary_color || '#f97316')
        setSynced(data.admin_primary_color === data.alumni_primary_color)
      }
      setLoading(false)
    })
  }, [])

  const handleAdminColorChange = (val) => {
    setAdminColor(val)
    if (synced) setAlumniColor(val)
  }

  const handleAlumniColorChange = (val) => {
    setAlumniColor(val)
    if (synced) setAdminColor(val)
  }

  const applyPreset = (preset) => {
    setAdminColor(preset.admin)
    setAlumniColor(preset.alumni)
  }

  const handleSave = async () => {
    if (!settingsId) return
    setSaving(true)
    try {
      await supabase.from('portal_settings').update({
        admin_primary_color: adminColor,
        alumni_primary_color: alumniColor,
        updated_by: profile.id,
      }).eq('id', settingsId)

      // Inject warna admin langsung ke CSS (super_admin pakai admin color sebagai preview)
      injectTheme(adminColor)

      // Refresh context agar semua layout yang pakai usePortalSettings ikut update
      await refetch()

      toast.success('Tema berhasil disimpan')
    } catch (err) {
      toast.error(err.message)
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <div className="flex items-center justify-center h-48"><div className="animate-spin rounded-full h-8 w-8 border-4 border-violet-500 border-t-transparent" /></div>

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Tema & Warna</h1>
        <p className="text-slate-400 text-sm mt-1">Atur warna primary untuk setiap dashboard</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Color Settings */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6">
          <h2 className="font-semibold text-white flex items-center gap-2">
            <Palette className="w-5 h-5 text-violet-400" /> Pengaturan Warna
          </h2>

          {/* Sync toggle */}
          <div className="flex items-center gap-3 p-3 bg-slate-800 rounded-xl">
            <button onClick={() => setSynced(!synced)}
              className={`w-10 h-5 rounded-full transition-colors flex-shrink-0 ${synced ? 'bg-violet-500' : 'bg-slate-600'}`}>
              <div className={`w-4 h-4 bg-white rounded-full shadow transition-transform ${synced ? 'translate-x-5' : 'translate-x-0.5'}`} />
            </button>
            <div className="flex items-center gap-1.5">
              <LinkIcon className="w-4 h-4 text-slate-400" />
              <span className="text-sm text-slate-300">Terapkan ke semua (Admin & Alumni sama)</span>
            </div>
          </div>

          <ColorInput label="Warna Dashboard Admin" value={adminColor} onChange={handleAdminColorChange} />
          <ColorInput label="Warna Dashboard Alumni" value={alumniColor} onChange={handleAlumniColorChange} />

          <button onClick={handleSave} disabled={saving}
            className="flex items-center gap-2 px-6 py-2.5 bg-violet-500 hover:bg-violet-600 text-white font-semibold rounded-xl text-sm disabled:opacity-60">
            <Save className="w-4 h-4" /> {saving ? 'Menyimpan...' : 'Simpan Tema'}
          </button>
        </div>

        {/* Preset & Preview */}
        <div className="space-y-5">
          {/* Preset */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
            <h3 className="font-semibold text-white mb-4">Preset Warna</h3>
            <div className="grid grid-cols-2 gap-3">
              {PRESETS.map(p => (
                <button key={p.name} onClick={() => applyPreset(p)}
                  className="flex items-center gap-3 p-3 bg-slate-800 hover:bg-slate-700 rounded-xl transition-colors text-left">
                  <div className="w-8 h-8 rounded-lg flex-shrink-0" style={{ background: p.admin }} />
                  <span className="text-sm text-slate-300">{p.name}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Preview mini sidebar */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
            <h3 className="font-semibold text-white mb-4">Preview</h3>
            <div className="grid grid-cols-2 gap-4">
              {/* Admin preview */}
              <div>
                <p className="text-xs text-slate-500 mb-2">Dashboard Admin</p>
                <div className="bg-white rounded-xl overflow-hidden shadow-lg">
                  <div className="p-3" style={{ background: adminColor }}>
                    <div className="w-6 h-6 bg-white/20 rounded-lg mb-2" />
                    <div className="h-2 bg-white/30 rounded w-16 mb-1" />
                    <div className="h-1.5 bg-white/20 rounded w-12" />
                  </div>
                  {[1,2,3].map(i => (
                    <div key={i} className="flex items-center gap-2 px-3 py-2">
                      <div className="w-4 h-4 rounded" style={{ background: i === 1 ? adminColor : '#e5e7eb' }} />
                      <div className={`h-2 rounded flex-1`} style={{ background: i === 1 ? adminColor : '#e5e7eb' }} />
                    </div>
                  ))}
                </div>
              </div>
              {/* Alumni preview */}
              <div>
                <p className="text-xs text-slate-500 mb-2">Dashboard Alumni</p>
                <div className="bg-white rounded-xl overflow-hidden shadow-lg">
                  <div className="p-3" style={{ background: alumniColor }}>
                    <div className="w-6 h-6 bg-white/20 rounded-lg mb-2" />
                    <div className="h-2 bg-white/30 rounded w-16 mb-1" />
                    <div className="h-1.5 bg-white/20 rounded w-12" />
                  </div>
                  {[1,2,3].map(i => (
                    <div key={i} className="flex items-center gap-2 px-3 py-2">
                      <div className="w-4 h-4 rounded" style={{ background: i === 1 ? alumniColor : '#e5e7eb' }} />
                      <div className="h-2 rounded flex-1" style={{ background: i === 1 ? alumniColor : '#e5e7eb' }} />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
