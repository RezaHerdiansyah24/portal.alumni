import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../contexts/AuthContext'
import { Mic, Plus, Pencil, Trash2, X, ExternalLink, ArrowLeft, ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import axios from 'axios'
import PackageSelector from '../../components/shared/PackageSelector'
import PaymentStep from '../../components/shared/PaymentStep'
import TransactionBadge from '../../components/shared/TransactionBadge'
import { getThumbnailUrl } from '../../lib/videoUtils'
import { notifyNewPodcast, notifyNewPayment } from '../../lib/notifications'

const API_URL = import.meta.env.VITE_API_URL
const EMPTY = { title: '', description: '', host: '', duration: '', video_url: '', audio_url: '', cover_image_id: '' }

// Step indicator
function StepBar({ step, isFree }) {
  const steps = isFree
    ? ['Pilih Paket', 'Detail Podcast']
    : ['Pilih Paket', 'Detail Podcast', 'Pembayaran']
  return (
    <div className="flex items-center gap-2 mb-6">
      {steps.map((s, i) => (
        <div key={s} className="flex items-center gap-2 flex-1">
          <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0
            ${i + 1 < step ? 'bg-green-500 text-white' : i + 1 === step ? 'bg-primary-500 text-white' : 'bg-gray-200 text-gray-400'}`}>
            {i + 1 < step ? '✓' : i + 1}
          </div>
          <span className={`text-xs font-medium hidden sm:block ${i + 1 === step ? 'text-dark-800' : 'text-gray-400'}`}>{s}</span>
          {i < steps.length - 1 && <div className={`flex-1 h-0.5 ${i + 1 < step ? 'bg-green-500' : 'bg-gray-200'}`} />}
        </div>
      ))}
    </div>
  )
}

export default function AlumniPodcast() {
  const { profile } = useAuth()
  const [podcasts, setPodcasts]     = useState([])
  const [loading, setLoading]       = useState(true)
  const [modal, setModal]           = useState(false)
  const [editing, setEditing]       = useState(null)
  const [step, setStep]             = useState(1)
  const [packages, setPackages]     = useState([])
  const [pkgLoading, setPkgLoading] = useState(false)
  const [selectedPkg, setSelectedPkg] = useState(null)
  const [form, setForm]             = useState(EMPTY)
  const [coverFile, setCoverFile]   = useState(null)
  const [proofUrl, setProofUrl]     = useState(null)
  const [saving, setSaving]         = useState(false)

  useEffect(() => { if (profile) fetchPodcasts() }, [profile])

  const fetchPodcasts = async () => {
    setLoading(true)
    const { data } = await supabase.from('podcasts')
      .select('*, podcast_packages(name, price)')
      .eq('created_by', profile.id)
      .order('created_at', { ascending: false })
    setPodcasts(data || [])
    setLoading(false)
  }

  const fetchPackages = async () => {
    setPkgLoading(true)
    const { data } = await supabase.from('podcast_packages').select('*').eq('is_active', true).order('sort_order')
    setPackages(data || [])
    setPkgLoading(false)
  }

  const openCreate = () => {
    setEditing(null)
    setStep(1)
    setSelectedPkg(null)
    setForm({ ...EMPTY, host: profile?.full_name || '' })
    setCoverFile(null)
    setProofUrl(null)
    fetchPackages()
    setModal(true)
  }

  const openEdit = (item) => {
    setEditing(item)
    setStep(2)
    setSelectedPkg(null)
    setForm({ ...item })
    setCoverFile(null)
    setProofUrl(null)
    setModal(true)
  }

  const isFree = selectedPkg?.price === 0

  const handleSubmit = async () => {
    if (!form.title) { toast.error('Judul wajib diisi'); return }
    if (!form.video_url) { toast.error('URL video wajib diisi'); return }
    if (!isFree && !proofUrl) { toast.error('Upload bukti bayar terlebih dahulu'); return }
    setSaving(true)
    try {
      let coverId = form.cover_image_id
      if (coverFile) {
        const fd = new FormData()
        fd.append('image', coverFile)
        const { data: res } = await axios.post(`${API_URL}/upload`, fd)
        coverId = res.imageId
      }

      if (editing) {
        // Edit hanya update detail
        await supabase.from('podcasts').update({
          title: form.title, description: form.description, host: form.host,
          duration: form.duration, video_url: form.video_url, audio_url: form.audio_url,
          cover_image_id: coverId
        }).eq('id', editing.id)
        toast.success('Podcast berhasil diperbarui!')
      } else {
        // Baru: insert podcast
        const podcastStatus = isFree ? 'pending_review' : 'pending_payment'
        const { data: newPodcast, error: podErr } = await supabase.from('podcasts').insert({
          title: form.title, description: form.description, host: form.host,
          duration: form.duration, video_url: form.video_url, audio_url: form.audio_url,
          cover_image_id: coverId, status: podcastStatus,
          package_id: selectedPkg?.id, created_by: profile.id
        }).select().single()
        if (podErr) throw podErr

        // Insert transaksi jika berbayar
        if (!isFree && selectedPkg) {
          const { data: trx, error: trxErr } = await supabase.from('transactions').insert({
            user_id: profile.id, type: 'podcast', reference_id: newPodcast.id,
            package_id: selectedPkg.id,
            package_snapshot: { name: selectedPkg.name, price: selectedPkg.price },
            amount: selectedPkg.price, payment_method: 'manual_transfer',
            payment_status: 'pending', proof_url: proofUrl
          }).select().single()
          if (trxErr) throw trxErr
          await supabase.from('podcasts').update({ transaction_id: trx.id }).eq('id', newPodcast.id)
          // Notifikasi ke super admin bahwa ada pembayaran masuk
          try {
            await notifyNewPayment({ alumniName: profile.full_name || 'Alumni', amount: selectedPkg.price, type: 'podcast' })
          } catch (_) {}
        }
        // Notifikasi ke admin bahwa ada pengajuan podcast baru
        try {
          await notifyNewPodcast({ alumniName: profile.full_name || 'Alumni', podcastTitle: form.title })
        } catch (_) {}

        toast.success(isFree
          ? 'Pengajuan podcast dikirim! Admin akan mereview segera.'
          : 'Pengajuan dikirim! Admin akan memverifikasi pembayaran Anda.')
      }
      setModal(false)
      fetchPodcasts()
    } catch (err) {
      toast.error(err.message)
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id) => {
    if (!confirm('Hapus podcast ini?')) return
    await supabase.from('podcasts').delete().eq('id', id)
    toast.success('Berhasil dihapus')
    fetchPodcasts()
  }

  const totalSteps = isFree ? 2 : 3

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-dark-800">Podcast Saya</h1>
          <p className="text-gray-500 text-sm mt-1">
            Podcast yang tayang akan muncul di <Link to="/podcast" target="_blank" className="text-primary-500 hover:underline">halaman publik</Link>
          </p>
        </div>
        <div className="flex items-center gap-2 sm:gap-3">
          <Link to="/podcast" target="_blank" className="btn-secondary flex items-center gap-1.5 text-sm py-2 px-3 sm:px-4">
            <ExternalLink className="w-4 h-4" /> <span className="hidden sm:inline">Halaman Publik</span>
          </Link>
          <button onClick={openCreate} className="btn-primary flex items-center gap-1.5 text-sm">
            <Plus className="w-4 h-4" /> Buat Podcast
          </button>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-48">
          <div className="animate-spin rounded-full h-8 w-8 border-4 border-primary-500 border-t-transparent" />
        </div>
      ) : podcasts.length === 0 ? (
        <div className="card p-12 text-center">
          <Mic className="w-14 h-14 text-gray-200 mx-auto mb-4" />
          <h3 className="font-semibold text-dark-800 mb-2">Belum ada podcast</h3>
          <p className="text-gray-400 text-sm mb-5">Bagikan cerita sukses atau insight Anda melalui podcast</p>
          <button onClick={openCreate} className="btn-primary mx-auto flex items-center gap-2">
            <Plus className="w-4 h-4" /> Buat Podcast Pertama
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {podcasts.map(p => {
            const thumb = p.video_url ? getThumbnailUrl(p.video_url) : (p.cover_image_id ? `${API_URL}/uploads/${p.cover_image_id}` : null)
            const canEdit = ['draft', 'rejected', 'pending_review'].includes(p.status)
            return (
              <div key={p.id} className="card p-5">
                <div className="flex gap-4">
                  <div className="w-20 h-14 rounded-xl overflow-hidden bg-gradient-to-br from-purple-400 to-purple-600 flex-shrink-0">
                    {thumb
                      ? <img src={thumb} alt="" className="w-full h-full object-cover" />
                      : <div className="w-full h-full flex items-center justify-center"><Mic className="w-7 h-7 text-white" /></div>
                    }
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-dark-800 text-sm truncate">{p.title}</h3>
                    {p.podcast_packages && (
                      <p className="text-xs text-purple-500 mt-0.5">Paket: {p.podcast_packages.name}</p>
                    )}
                    <div className="mt-1.5">
                      <TransactionBadge status={p.status} size="sm" />
                    </div>
                    {p.rejection_reason && (
                      <p className="text-xs text-red-500 mt-1 bg-red-50 rounded-lg px-2 py-1">
                        Ditolak: {p.rejection_reason}
                      </p>
                    )}
                  </div>
                </div>
                <div className="flex gap-2 mt-4 pt-4 border-t border-gray-50">
                  {canEdit && (
                    <button onClick={() => openEdit(p)} className="btn-secondary flex-1 flex items-center justify-center gap-1.5 text-sm py-2">
                      <Pencil className="w-3.5 h-3.5" /> Edit
                    </button>
                  )}
                  <button onClick={() => handleDelete(p.id)} className={`${canEdit ? '' : 'flex-1'} px-4 py-2 rounded-lg text-red-500 hover:bg-red-50 transition-colors text-sm flex items-center justify-center gap-1.5`}>
                    <Trash2 className="w-3.5 h-3.5" /> Hapus
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Multi-step Modal */}
      {modal && (
        <div style={{ padding: "20px"}} className="fixed inset-0 bg-black/50 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div style={{ scrollbarWidth: "none"}} className="bg-white rounded-t-2xl sm:rounded-2xl shadow-2xl w-full sm:max-w-2xl max-h-[92vh] overflow-y-auto">
            <div style={{ background: "#eeeeee"}} className="flex items-center justify-between p-4 sm:p-6 border-b sticky top-0 bg-white z-10">
              <h2 className="font-bold text-dark-800">
                {editing ? 'Edit Podcast' : 'Buat Podcast Baru'}
              </h2>
              <button onClick={() => setModal(false)} className="p-1.5 rounded-lg hover:bg-gray-100"><X className="w-5 h-5" /></button>
            </div>

            <div className="p-4 sm:p-6">
              {!editing && <StepBar step={step} isFree={isFree} />}

              {/* Step 1: Pilih Paket */}
              {step === 1 && !editing && (
                <div>
                  <h3 className="font-semibold text-dark-800 mb-1">Pilih Paket Podcast</h3>
                  <p className="text-gray-400 text-sm mb-5">Pilih paket yang sesuai kebutuhan Anda</p>
                  <PackageSelector
                    packages={packages}
                    selectedId={selectedPkg?.id}
                    onSelect={setSelectedPkg}
                    loading={pkgLoading}
                    type="podcast"
                  />
                  <div className="flex justify-end mt-6">
                    <button
                      onClick={() => setStep(2)}
                      disabled={!selectedPkg}
                      className="btn-primary flex items-center gap-2 disabled:opacity-50"
                    >
                      Lanjut <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}

              {/* Step 2: Detail Podcast */}
              {(step === 2 || editing) && (
                <div className="space-y-4">
                  {selectedPkg && (
                    <div className="bg-purple-50 border border-purple-100 rounded-xl p-3 flex items-center justify-between">
                      <span className="text-sm text-purple-700 font-medium">Paket: {selectedPkg.name}</span>
                      <span className="text-sm font-bold text-purple-600">
                        {selectedPkg.price === 0 ? 'Gratis' : `Rp ${selectedPkg.price.toLocaleString('id-ID')}`}
                      </span>
                    </div>
                  )}
                  <div>
                    <label className="label">Judul Podcast <span className="text-red-500">*</span></label>
                    <input value={form.title} onChange={e => setForm({...form, title: e.target.value})} className="input-field" placeholder="Judul episode Anda" />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="label">Host</label>
                      <input value={form.host} onChange={e => setForm({...form, host: e.target.value})} className="input-field" />
                    </div>
                    <div>
                      <label className="label">Durasi</label>
                      <input value={form.duration} onChange={e => setForm({...form, duration: e.target.value})} placeholder="45:00" className="input-field" />
                    </div>
                  </div>
                  <div>
                    <label className="label flex items-center gap-1.5">
                      <svg className="w-4 h-4 text-red-500" viewBox="0 0 24 24" fill="currentColor"><path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/></svg>
                      URL Video <span className="text-red-500">*</span>
                    </label>
                    <input value={form.video_url} onChange={e => setForm({...form, video_url: e.target.value})}
                      placeholder="https://youtu.be/... atau https://youtube.com/watch?v=..." className="input-field" />
                    {form.video_url && getThumbnailUrl(form.video_url) && (
                      <div className="mt-2 relative rounded-xl overflow-hidden">
                        <img src={getThumbnailUrl(form.video_url)} alt="Preview thumbnail" className="w-full h-40 object-cover" />
                        <div className="absolute inset-0 bg-black/20 flex items-center justify-center">
                          <div className="w-12 h-12 bg-white/90 rounded-full flex items-center justify-center">
                            <span className="text-purple-600 text-xl">▶</span>
                          </div>
                        </div>
                      </div>
                    )}
                    {form.video_url && !getThumbnailUrl(form.video_url) && (
                      <p className="text-xs text-amber-600 mt-1">URL video non-YouTube — thumbnail tidak tersedia</p>
                    )}
                  </div>
                  <div>
                    <label className="label">Deskripsi</label>
                    <textarea value={form.description} onChange={e => setForm({...form, description: e.target.value})} rows={3} className="input-field resize-none" />
                  </div>
                  <div>
                    <label className="label">Cover Image (opsional)</label>
                    <input type="file" accept="image/*" onChange={e => setCoverFile(e.target.files[0])} className="input-field" />
                  </div>

                  <div className="flex gap-3 pt-2">
                    {!editing && (
                      <button onClick={() => setStep(1)} className="btn-secondary flex items-center gap-2">
                        <ArrowLeft className="w-4 h-4" /> Kembali
                      </button>
                    )}
                    <button
                      onClick={() => {
                        if (!form.title) { toast.error('Judul wajib diisi'); return }
                        if (!form.video_url) { toast.error('URL video wajib diisi'); return }
                        if (editing || isFree) { handleSubmit() } else { setStep(3) }
                      }}
                      disabled={saving}
                      className="btn-primary flex-1 flex items-center justify-center gap-2"
                    >
                      {saving ? 'Menyimpan...' : (editing || isFree) ? (isFree ? 'Kirim Pengajuan' : 'Simpan') : (<>Lanjut ke Pembayaran <ArrowRight className="w-4 h-4" /></>)}
                    </button>
                  </div>
                </div>
              )}

              {/* Step 3: Pembayaran */}
              {step === 3 && !editing && (
                <div>
                  <PaymentStep
                    pkg={selectedPkg}
                    onProofUploaded={setProofUrl}
                    onBack={() => setStep(2)}
                    disabled={saving}
                  />
                  <div className="flex gap-3 mt-6">
                    <button onClick={() => setStep(2)} className="btn-secondary flex items-center gap-2">
                      <ArrowLeft className="w-4 h-4" /> Kembali
                    </button>
                    <button
                      onClick={handleSubmit}
                      disabled={saving || !proofUrl}
                      className="btn-primary flex-1 disabled:opacity-50"
                    >
                      {saving ? 'Mengirim...' : 'Kirim Pengajuan'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
