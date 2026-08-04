import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../contexts/AuthContext'
import { Building2, Plus, Pencil, Trash2, Save, Upload, ToggleLeft, ToggleRight, ImageIcon } from 'lucide-react'
import toast from 'react-hot-toast'
import axios from 'axios'

const API_URL = import.meta.env.VITE_API_URL

export default function SuperAdminBranding() {
  const { profile } = useAuth()
  const [settings, setSettings] = useState(null)
  const [units, setUnits]       = useState([])
  const [form, setForm]         = useState({ institution_name: '', institution_tagline: '' })
  const [logoFile, setLogoFile] = useState(null)
  const [logoPreview, setLogoPreview] = useState(null)
  const [bgFile, setBgFile] = useState(null)
  const [bgPreview, setBgPreview] = useState(null)
  const [saving, setSaving]     = useState(false)
  const [loading, setLoading]   = useState(true)
  const [unitForm, setUnitForm] = useState({ short_name: '', full_name: '', color_class: 'bg-gray-100 text-gray-700', sort_order: 0 })
  const [editingUnit, setEditingUnit] = useState(null)
  const [showUnitForm, setShowUnitForm] = useState(false)

  useEffect(() => { fetchData() }, [])

  const fetchData = async () => {
    setLoading(true)
    const [settingsRes, unitsRes] = await Promise.all([
      supabase.from('portal_settings').select('*').single(),
      supabase.from('units_config').select('*').order('sort_order'),
    ])
    if (settingsRes.data) {
      setSettings(settingsRes.data)
      setForm({ institution_name: settingsRes.data.institution_name, institution_tagline: settingsRes.data.institution_tagline })
    }
    setUnits(unitsRes.data || [])
    setLoading(false)
  }

  const handleSaveBranding = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      let logoId = settings?.institution_logo_id
      if (logoFile) {
        const fd = new FormData()
        fd.append('image', logoFile)
        const { data: res } = await axios.post(`${API_URL}/upload`, fd)
        logoId = res.imageId
      }

      let bgId = settings?.auth_bg_image_id
      if (bgFile) {
        const fd = new FormData()
        fd.append('image', bgFile)
        const { data: res } = await axios.post(`${API_URL}/upload`, fd)
        bgId = res.imageId
      }

      await supabase.from('portal_settings').update({
        institution_name: form.institution_name,
        institution_tagline: form.institution_tagline,
        institution_logo_id: logoId,
        auth_bg_image_id: bgId,
        updated_by: profile.id,
      }).eq('id', settings.id)
      toast.success('Branding berhasil disimpan')
      fetchData()
    } catch (err) {
      toast.error(err.message)
    } finally {
      setSaving(false)
    }
  }

  const handleSaveUnit = async () => {
    if (!unitForm.short_name || !unitForm.full_name) { toast.error('Short name dan nama lengkap wajib diisi'); return }
    setSaving(true)
    try {
      if (editingUnit) {
        await supabase.from('units_config').update(unitForm).eq('id', editingUnit.id)
        toast.success('Unit diperbarui')
      } else {
        await supabase.from('units_config').insert(unitForm)
        toast.success('Unit ditambahkan')
      }
      setShowUnitForm(false); setEditingUnit(null)
      setUnitForm({ short_name: '', full_name: '', color_class: 'bg-gray-100 text-gray-700', sort_order: 0 })
      fetchData()
    } catch (err) {
      toast.error(err.message)
    } finally {
      setSaving(false)
    }
  }

  const handleToggleUnit = async (unit) => {
    await supabase.from('units_config').update({ is_active: !unit.is_active }).eq('id', unit.id)
    fetchData()
  }

  const handleDeleteUnit = async (id) => {
    if (!confirm('Hapus unit ini?')) return
    await supabase.from('units_config').delete().eq('id', id)
    toast.success('Unit dihapus')
    fetchData()
  }

  const COLOR_PRESETS = [
    'bg-pink-100 text-pink-700', 'bg-purple-100 text-purple-700',
    'bg-blue-100 text-blue-700', 'bg-green-100 text-green-700',
    'bg-orange-100 text-orange-700', 'bg-red-100 text-red-700',
    'bg-yellow-100 text-yellow-700', 'bg-teal-100 text-teal-700',
  ]

  if (loading) return <div className="flex items-center justify-center h-48"><div className="animate-spin rounded-full h-8 w-8 border-4 border-violet-500 border-t-transparent" /></div>

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Branding Portal</h1>
        <p className="text-slate-400 text-sm mt-1">Ubah identitas dan unit institusi</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Form Branding */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
          <h2 className="font-semibold text-white mb-5 flex items-center gap-2">
            <Building2 className="w-5 h-5 text-violet-400" /> Identitas Institusi
          </h2>
          <form onSubmit={handleSaveBranding} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-400 mb-1.5">Nama Institusi</label>
              <input value={form.institution_name} onChange={e => setForm({...form, institution_name: e.target.value})}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:ring-2 focus:ring-violet-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-400 mb-1.5">Tagline</label>
              <input value={form.institution_tagline} onChange={e => setForm({...form, institution_tagline: e.target.value})}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:ring-2 focus:ring-violet-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-400 mb-1.5">Logo</label>
              <div className="flex items-center gap-4">
                {(logoPreview || settings?.institution_logo_id) && (
                  <img src={logoPreview || `${API_URL}/uploads/${settings.institution_logo_id}`}
                    alt="logo" className="w-16 h-16 rounded-xl object-cover bg-slate-800" />
                )}
                <label className="flex items-center gap-2 px-4 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-slate-300 hover:bg-slate-700 cursor-pointer text-sm">
                  <Upload className="w-4 h-4" /> Upload Logo
                  <input type="file" accept="image/*" className="hidden" onChange={e => {
                    setLogoFile(e.target.files[0])
                    setLogoPreview(URL.createObjectURL(e.target.files[0]))
                  }} />
                </label>
              </div>
            </div>

            {/* Background Login & Register */}
            <div>
              <label className="block text-sm font-medium text-slate-400 mb-1.5">
                Background Halaman Login &amp; Register
              </label>
              <div className="flex items-start gap-4">
                {(bgPreview || settings?.auth_bg_image_id) ? (
                  <img
                    src={bgPreview || `${API_URL}/uploads/${settings.auth_bg_image_id}`}
                    alt="bg login"
                    className="w-32 h-20 rounded-xl object-cover bg-slate-800 border border-slate-700"
                  />
                ) : (
                  <div className="w-32 h-20 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center">
                    <ImageIcon className="w-6 h-6 text-slate-600" />
                  </div>
                )}
                <div className="space-y-1.5">
                  <label className="flex items-center gap-2 px-4 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-slate-300 hover:bg-slate-700 cursor-pointer text-sm">
                    <Upload className="w-4 h-4" /> Upload Gambar
                    <input type="file" accept="image/*" className="hidden" onChange={e => {
                      setBgFile(e.target.files[0])
                      setBgPreview(URL.createObjectURL(e.target.files[0]))
                    }} />
                  </label>
                  <p className="text-xs text-slate-500">Rekomendasi: landscape, min 1280×720px, maks 5MB</p>
                </div>
              </div>
            </div>
            <button type="submit" disabled={saving}
              className="flex items-center gap-2 px-6 py-2.5 bg-violet-500 hover:bg-violet-600 text-white font-semibold rounded-xl text-sm disabled:opacity-60 transition-colors">
              <Save className="w-4 h-4" /> {saving ? 'Menyimpan...' : 'Simpan Branding'}
            </button>
          </form>
        </div>

        {/* Kelola Unit */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-semibold text-white">Kelola Unit</h2>
            <button onClick={() => { setShowUnitForm(true); setEditingUnit(null); setUnitForm({ short_name: '', full_name: '', color_class: 'bg-gray-100 text-gray-700', sort_order: units.length + 1 }) }}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-violet-500 hover:bg-violet-600 text-white rounded-xl text-sm font-medium">
              <Plus className="w-4 h-4" /> Tambah
            </button>
          </div>

          {showUnitForm && (
            <div className="bg-slate-800 rounded-xl p-4 mb-4 space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Short Name</label>
                  <input value={unitForm.short_name} onChange={e => setUnitForm({...unitForm, short_name: e.target.value})}
                    placeholder="KB" className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:ring-1 focus:ring-violet-500" />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Urutan</label>
                  <input type="number" value={unitForm.sort_order} onChange={e => setUnitForm({...unitForm, sort_order: Number(e.target.value)})}
                    className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:ring-1 focus:ring-violet-500" />
                </div>
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1">Nama Lengkap</label>
                <input value={unitForm.full_name} onChange={e => setUnitForm({...unitForm, full_name: e.target.value})}
                  placeholder="Kelompok Bermain" className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:ring-1 focus:ring-violet-500" />
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1.5">Warna Badge</label>
                <div className="flex flex-wrap gap-2">
                  {COLOR_PRESETS.map(c => (
                    <button key={c} type="button" onClick={() => setUnitForm({...unitForm, color_class: c})}
                      className={`px-2 py-0.5 rounded text-xs font-semibold border-2 ${c} ${unitForm.color_class === c ? 'border-white' : 'border-transparent'}`}>
                      {c.split(' ')[0].replace('bg-', '').replace('-100', '')}
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex gap-2">
                <button onClick={() => setShowUnitForm(false)} className="flex-1 px-3 py-2 bg-slate-700 text-slate-300 rounded-lg text-sm">Batal</button>
                <button onClick={handleSaveUnit} disabled={saving} className="flex-1 px-3 py-2 bg-violet-500 text-white rounded-lg text-sm font-medium disabled:opacity-60">
                  {saving ? 'Simpan...' : 'Simpan Unit'}
                </button>
              </div>
            </div>
          )}

          <div className="space-y-2">
            {units.map(unit => (
              <div key={unit.id} className={`flex items-center gap-3 p-3 rounded-xl ${unit.is_active ? 'bg-slate-800' : 'bg-slate-800/40 opacity-60'}`}>
                <span className={`px-2 py-0.5 rounded text-xs font-bold ${unit.color_class}`}>{unit.short_name}</span>
                <span className="flex-1 text-sm text-white">{unit.full_name}</span>
                <button onClick={() => handleToggleUnit(unit)} className="text-slate-400 hover:text-white">
                  {unit.is_active ? <ToggleRight className="w-5 h-5 text-green-400" /> : <ToggleLeft className="w-5 h-5" />}
                </button>
                <button onClick={() => { setEditingUnit(unit); setUnitForm({ ...unit }); setShowUnitForm(true) }}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-blue-400 hover:bg-blue-500/10">
                  <Pencil className="w-3.5 h-3.5" />
                </button>
                <button onClick={() => handleDeleteUnit(unit.id)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-red-400 hover:bg-red-500/10">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
