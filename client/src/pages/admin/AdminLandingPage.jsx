import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabase'
import { Globe, Save, Image, X, Palette, Briefcase, Newspaper, Mic, Users2, MessageCircle, Building2, Images } from 'lucide-react'
import toast from 'react-hot-toast'
import axios from 'axios'

const API_URL = import.meta.env.VITE_API_URL

// Gradient presets untuk halaman publik
const GRADIENT_PRESETS = [
  { value: 'gradient-dark',    label: 'Gelap (Default)',  style: 'linear-gradient(135deg, #0f172a, #1e293b, #312e81)' },
  { value: 'gradient-primary', label: 'Primary Hijau',    style: 'linear-gradient(135deg, #16a34a, #15803d, #166534)' },
  { value: 'gradient-purple',  label: 'Ungu',             style: 'linear-gradient(135deg, #581c87, #6b21a8, #312e81)' },
  { value: 'gradient-blue',    label: 'Biru',             style: 'linear-gradient(135deg, #1e3a8a, #1d4ed8, #0e7490)' },
  { value: 'gradient-emerald', label: 'Emerald',          style: 'linear-gradient(135deg, #064e3b, #065f46, #047857)' },
  { value: 'gradient-rose',    label: 'Merah',            style: 'linear-gradient(135deg, #881337, #9f1239, #7f1d1d)' },
]

// Page header sections config
const PAGE_SECTIONS = [
  { key: 'jobs',      label: 'Halaman Job Vacancy',  icon: Briefcase,     defaultGradient: 'gradient-dark' },
  { key: 'news',      label: 'Halaman Berita',        icon: Newspaper,     defaultGradient: 'gradient-dark' },
  { key: 'podcast',   label: 'Halaman Podcast',       icon: Mic,           defaultGradient: 'gradient-purple' },
  { key: 'mentoring', label: 'Halaman Mentoring',     icon: Users2,        defaultGradient: 'gradient-primary' },
  { key: 'forum',     label: 'Halaman Forum',         icon: MessageCircle, defaultGradient: 'gradient-primary' },
  { key: 'business',  label: 'Halaman Bisnis Alumni', icon: Building2,     defaultGradient: 'gradient-dark' },
  { key: 'gallery',   label: 'Halaman Galeri',        icon: Images,        defaultGradient: 'gradient-primary' },
]

// Upload helper
async function uploadImage(file) {
  const fd = new FormData()
  fd.append('image', file)
  try {
    const { data } = await axios.post(`${API_URL}/upload`, fd)
    return data.imageId
  } catch (err) {
    const serverMsg = err.response?.data?.error || err.message
    throw new Error(`Upload gagal: ${serverMsg}`)
  }
}

// Section image uploader with gradient preview
function SectionImageUploader({ label, hint, currentId, file, onFileChange, onClear, gradientFrom = 'rgba(255,255,255,0.95)', gradientTo = 'rgba(243,244,246,0.9)', gradientDir = '135deg' }) {
  const previewSrc = file
    ? URL.createObjectURL(file)
    : currentId
      ? `${API_URL}/uploads/${currentId}`
      : null

  return (
    <div>
      <label className="label">{label}</label>
      {hint && <p className="text-xs text-gray-400 mb-2">{hint}</p>}

      {/* Preview dengan gradient overlay */}
      {previewSrc && (
        <div className="relative mb-3 rounded-xl overflow-hidden border border-gray-200" style={{ height: 120 }}>
          {/* Raw image */}
          <img src={previewSrc} alt="" className="absolute inset-0 w-full h-full object-cover" />
          {/* Linear gradient overlay — simulasi tampilan di landing */}
          <div className="absolute inset-0"
            style={{ background: `linear-gradient(${gradientDir}, ${gradientFrom} 0%, ${gradientTo} 100%)` }} />
          {/* Label */}
          <div className="absolute bottom-2 left-3 text-xs text-gray-500 font-medium bg-white/80 backdrop-blur-sm px-2 py-0.5 rounded-full">
            Preview dengan gradient overlay
          </div>
          {/* Clear button */}
          <button
            type="button"
            onClick={onClear}
            className="absolute top-2 right-2 w-6 h-6 bg-red-500 rounded-full flex items-center justify-center text-white hover:bg-red-600 transition-colors"
          >
            <X className="w-3 h-3" />
          </button>
        </div>
      )}

      <div className="border-2 border-dashed border-gray-200 hover:border-primary-300 rounded-xl p-3 transition-colors">
        <input
          type="file"
          accept="image/*"
          onChange={onFileChange}
          className="w-full text-sm text-gray-500 file:mr-3 file:py-1 file:px-3 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-primary-50 file:text-primary-600 hover:file:bg-primary-100 cursor-pointer"
        />
        <p className="text-xs text-gray-400 mt-1">PNG, JPG, WEBP maks. 20MB {!previewSrc && '· Gunakan gambar berkualitas tinggi'}</p>
      </div>
    </div>
  )
}

export default function AdminLandingPage() {
  const [form, setForm] = useState({
    site_name: '',
    site_tagline: '',
    hero_title: '',
    hero_title_highlight: '',
    hero_subtitle: '',
    hero_cta: '',
    hero_badge: '',
    hero_image_id: '',
    about_title: '',
    about_description: '',
    about_image_id: '',
    stat_alumni: '',
    stat_jobs: '',
    stat_podcast: '',
    contact_email: '',
    contact_phone: '',
    contact_address: '',
    footer_description: '',
    // Section background images (landing page sections)
    testimonial_bg_image_id: '',
    news_bg_image_id: '',
    jobs_bg_image_id: '',
    podcast_bg_image_id: '',
    business_bg_image_id: '',
    contact_bg_image_id: '',
    // Page header backgrounds
    jobs_page_bg_type: 'color',
    jobs_page_bg_value: 'gradient-dark',
    news_page_bg_type: 'color',
    news_page_bg_value: 'gradient-dark',
    podcast_page_bg_type: 'color',
    podcast_page_bg_value: 'gradient-purple',
    mentoring_page_bg_type: 'color',
    mentoring_page_bg_value: 'gradient-primary',
    forum_page_bg_type: 'color',
    forum_page_bg_value: 'gradient-primary',
    business_page_bg_type: 'color',
    business_page_bg_value: 'gradient-dark',
    gallery_page_bg_type: 'color',
    gallery_page_bg_value: 'gradient-primary',
    nav_items: [
      { label: 'Beranda', href: '#beranda' },
      { label: 'Tentang', href: '#tentang' },
      { label: 'Berita', href: '/berita' },
      { label: 'Job Vacancy', href: '/jobs' },
      { label: 'Podcast', href: '/podcast' },
      { label: 'Bisnis', href: '#bisnis' },
      { label: 'Kontak Kami', href: '#kontak' },
    ],
  })

  // File states — one per image field
  const [files, setFiles] = useState({
    hero: null, about: null,
    testimonial_bg: null, news_bg: null, jobs_bg: null,
    podcast_bg: null, business_bg: null, contact_bg: null,
    // Page header bg images
    jobs_page_bg: null, news_page_bg: null, podcast_page_bg: null,
    mentoring_page_bg: null, forum_page_bg: null, business_page_bg: null,
    gallery_page_bg: null,
  })

  const [loading, setLoading] = useState(false)
  const [loadingData, setLoadingData] = useState(true)

  useEffect(() => { fetchSettings() }, [])

  const fetchSettings = async () => {
    const { data } = await supabase.from('landing_settings').select('*').single()
    if (data) setForm(prev => ({ ...prev, ...data }))
    setLoadingData(false)
  }

  const handleChange = (e) => setForm(prev => ({ ...prev, [e.target.name]: e.target.value }))

  const setFile = (key, file) => setFiles(prev => ({ ...prev, [key]: file }))
  const clearFile = (key, fieldId) => {
    setFiles(prev => ({ ...prev, [key]: null }))
    setForm(prev => ({ ...prev, [fieldId]: '' }))
  }

  const handleSave = async () => {
    setLoading(true)
    try {
      const updates = { ...form }

      // Upload images satu per satu agar error mudah dilacak
      const uploadPairs = [
        ['hero',          'hero_image_id'],
        ['about',         'about_image_id'],
        ['testimonial_bg','testimonial_bg_image_id'],
        ['news_bg',       'news_bg_image_id'],
        ['jobs_bg',       'jobs_bg_image_id'],
        ['podcast_bg',    'podcast_bg_image_id'],
        ['business_bg',   'business_bg_image_id'],
        ['contact_bg',    'contact_bg_image_id'],
        // Page header bg images
        ['jobs_page_bg',      'jobs_page_bg_value'],
        ['news_page_bg',      'news_page_bg_value'],
        ['podcast_page_bg',   'podcast_page_bg_value'],
        ['mentoring_page_bg', 'mentoring_page_bg_value'],
        ['forum_page_bg',     'forum_page_bg_value'],
        ['business_page_bg',  'business_page_bg_value'],
        ['gallery_page_bg',   'gallery_page_bg_value'],
      ]

      for (const [fileKey, formField] of uploadPairs) {
        if (files[fileKey]) {
          updates[formField] = await uploadImage(files[fileKey])
        }
      }

      // Strip kolom yang tidak perlu di-update
      const { id, updated_at, nav_items, ...safeUpdates } = updates

      if (!id) throw new Error('ID landing settings tidak ditemukan')

      const { error } = await supabase
        .from('landing_settings')
        .update(safeUpdates)
        .eq('id', id)

      if (error) throw new Error(error.message)

      toast.success('Pengaturan landing page berhasil disimpan')
      setFiles({
        hero: null, about: null,
        testimonial_bg: null, news_bg: null, jobs_bg: null,
        podcast_bg: null, business_bg: null, contact_bg: null,
        jobs_page_bg: null, news_page_bg: null, podcast_page_bg: null,
        mentoring_page_bg: null, forum_page_bg: null, business_page_bg: null,
        gallery_page_bg: null,
      })
      fetchSettings()
    } catch (err) {
      toast.error('Gagal menyimpan: ' + err.message)
    } finally {
      setLoading(false)
    }
  }

  if (loadingData) return (
    <div className="flex items-center justify-center h-64">
      <div className="animate-spin rounded-full h-10 w-10 border-4 border-primary-500 border-t-transparent" />
    </div>
  )

  return (
    <div className="space-y-6 w-full">
      <div>
        <h1 className="text-2xl font-bold text-dark-800 flex items-center gap-2">
          <Globe className="w-6 h-6 text-primary-500" />
          Pengaturan Landing Page
        </h1>
        <p className="text-gray-500 text-sm mt-1">Kelola konten dan gambar latar setiap section</p>
      </div>

      <div className="space-y-6">

        {/* ── Informasi Situs ── */}
        <div className="card p-6 space-y-4">
          <h2 className="font-semibold text-dark-800 border-b pb-2">Informasi Situs</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="label">Nama Situs</label>
              <input name="site_name" value={form.site_name} onChange={handleChange} className="input-field" placeholder="Portal Alumni" />
            </div>
            <div>
              <label className="label">Tagline</label>
              <input name="site_tagline" value={form.site_tagline} onChange={handleChange} className="input-field" placeholder="Al-Izhar Pondok Labu" />
            </div>
          </div>
        </div>

        {/* ── Hero Section ── */}
        <div className="card p-6 space-y-4">
          <h2 className="font-semibold text-dark-800 border-b pb-2 flex items-center gap-2">
            <Image className="w-4 h-4 text-primary-500" /> Hero Section
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="label">Judul Hero</label>
              <input name="hero_title" value={form.hero_title} onChange={handleChange} className="input-field" placeholder="Selamat Datang di Rumah" />
            </div>
            <div>
              <label className="label">Judul Highlight (warna)</label>
              <input name="hero_title_highlight" value={form.hero_title_highlight} onChange={handleChange} className="input-field" placeholder="Para Alumni" />
            </div>
          </div>
          <div>
            <label className="label">Subtitle</label>
            <textarea name="hero_subtitle" value={form.hero_subtitle} onChange={handleChange} rows={3} className="input-field resize-none" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="label">CTA Button Text</label>
              <input name="hero_cta" value={form.hero_cta} onChange={handleChange} className="input-field" placeholder="Masuk Portal" />
            </div>
            <div>
              <label className="label">Badge Text</label>
              <input name="hero_badge" value={form.hero_badge} onChange={handleChange} className="input-field" placeholder="Portal Resmi Alumni" />
            </div>
          </div>
          <SectionImageUploader
            label="Background Hero Image"
            hint="Gambar ini menjadi latar belakang section hero. Gradient gelap ditambahkan otomatis agar teks tetap terbaca."
            currentId={form.hero_image_id}
            file={files.hero}
            onFileChange={e => setFile('hero', e.target.files[0])}
            onClear={() => clearFile('hero', 'hero_image_id')}
            gradientFrom="rgba(0,0,0,0.6)"
            gradientTo="rgba(0,0,0,0.3)"
            gradientDir="to bottom"
          />
        </div>

        {/* ── Stats ── */}
        <div className="card p-6 space-y-4">
          <h2 className="font-semibold text-dark-800 border-b pb-2">Statistik (Hero)</h2>
          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="label">Alumni Terdaftar</label>
              <input name="stat_alumni" value={form.stat_alumni} onChange={handleChange} className="input-field" placeholder="5,000+" />
            </div>
            <div>
              <label className="label">Lowongan Aktif</label>
              <input name="stat_jobs" value={form.stat_jobs} onChange={handleChange} className="input-field" placeholder="200+" />
            </div>
            <div>
              <label className="label">Podcast Episode</label>
              <input name="stat_podcast" value={form.stat_podcast} onChange={handleChange} className="input-field" placeholder="50+" />
            </div>
          </div>
        </div>

        {/* ── Section About ── */}
        <div className="card p-6 space-y-4">
          <h2 className="font-semibold text-dark-800 border-b pb-2 flex items-center gap-2">
            <Image className="w-4 h-4 text-primary-500" /> Section Tentang
          </h2>
          <div>
            <label className="label">Judul</label>
            <input name="about_title" value={form.about_title} onChange={handleChange} className="input-field" placeholder="Website Alumni Al-Izhar Pondok Labu" />
          </div>
          <div>
            <label className="label">Deskripsi</label>
            <textarea name="about_description" value={form.about_description} onChange={handleChange} rows={4} className="input-field resize-none" />
          </div>
          <SectionImageUploader
            label="Gambar Ilustrasi (samping kiri)"
            hint="Gambar yang tampil di samping teks deskripsi pada section Tentang."
            currentId={form.about_image_id}
            file={files.about}
            onFileChange={e => setFile('about', e.target.files[0])}
            onClear={() => clearFile('about', 'about_image_id')}
            gradientFrom="rgba(249,250,251,0)"
            gradientTo="rgba(249,250,251,0)"
          />
        </div>

        {/* ── Page Header Backgrounds ── */}
        <div className="card p-6 space-y-6">
          <div className="border-b pb-2">
            <h2 className="font-semibold text-dark-800 flex items-center gap-2">
              <Palette className="w-4 h-4 text-primary-500" /> Background Header Halaman Publik
            </h2>
            <p className="text-xs text-gray-400 mt-1">
              Atur latar belakang banner atas tiap halaman. Bisa gunakan warna/gradient atau gambar.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {PAGE_SECTIONS.map(section => {
              const typeKey  = `${section.key}_page_bg_type`
              const valueKey = `${section.key}_page_bg_value`
              const fileKey  = `${section.key}_page_bg`
              const currentType  = form[typeKey] || 'color'
              const currentValue = form[valueKey] || section.defaultGradient
              const currentFile  = files[fileKey]

              // Preview style
              let previewStyle = {}
              if (currentType === 'image') {
                const imgSrc = currentFile
                  ? URL.createObjectURL(currentFile)
                  : currentValue ? `${API_URL}/uploads/${currentValue}` : null
                if (imgSrc) {
                  previewStyle = {
                    backgroundImage: `linear-gradient(135deg, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0.3) 100%), url(${imgSrc})`,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                  }
                }
              } else {
                const preset = GRADIENT_PRESETS.find(p => p.value === currentValue)
                if (preset) previewStyle = { background: preset.style }
                else if (currentValue?.startsWith('#')) previewStyle = { background: `linear-gradient(135deg, ${currentValue}, ${currentValue}cc)` }
              }

              const IconComp = section.icon

              return (
                <div key={section.key} className="space-y-3">
                  <div className="flex items-center gap-2">
                    <IconComp className="w-4 h-4 text-primary-500" />
                    <label className="font-medium text-dark-700 text-sm">{section.label}</label>
                  </div>

                  {/* Preview */}
                  <div className="rounded-xl overflow-hidden border border-gray-200 h-20 relative flex items-end" style={previewStyle}>
                    {!Object.keys(previewStyle).length && (
                      <div className="absolute inset-0 bg-gradient-to-br from-gray-200 to-gray-300 flex items-center justify-center">
                        <span className="text-gray-400 text-xs">Belum dipilih</span>
                      </div>
                    )}
                    <div className="px-3 py-2 w-full">
                      <p className="text-white text-xs font-semibold drop-shadow truncate">{section.label}</p>
                    </div>
                  </div>

                  {/* Type toggle */}
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setForm(prev => ({ ...prev, [typeKey]: 'color' }))}
                      className={`flex-1 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
                        currentType === 'color'
                          ? 'bg-primary-500 text-white border-primary-500'
                          : 'bg-white text-gray-500 border-gray-200 hover:border-primary-300'
                      }`}
                    >
                      <Palette className="w-3 h-3 inline mr-1" />Warna/Gradient
                    </button>
                    <button
                      type="button"
                      onClick={() => setForm(prev => ({ ...prev, [typeKey]: 'image' }))}
                      className={`flex-1 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
                        currentType === 'image'
                          ? 'bg-primary-500 text-white border-primary-500'
                          : 'bg-white text-gray-500 border-gray-200 hover:border-primary-300'
                      }`}
                    >
                      <Image className="w-3 h-3 inline mr-1" />Gambar
                    </button>
                  </div>

                  {/* Color/Gradient picker */}
                  {currentType === 'color' && (
                    <div className="space-y-2">
                      <div className="grid grid-cols-3 gap-2">
                        {GRADIENT_PRESETS.map(preset => (
                          <button
                            key={preset.value}
                            type="button"
                            onClick={() => setForm(prev => ({ ...prev, [valueKey]: preset.value }))}
                            className={`h-10 rounded-lg border-2 transition-all text-white text-xs font-semibold overflow-hidden ${
                              currentValue === preset.value ? 'border-primary-500 ring-2 ring-primary-300' : 'border-transparent hover:border-gray-300'
                            }`}
                            style={{ background: preset.style }}
                            title={preset.label}
                          >
                            {currentValue === preset.value && '✓'}
                          </button>
                        ))}
                      </div>
                      <div className="flex items-center gap-2">
                        <input
                          type="color"
                          value={currentValue?.startsWith('#') ? currentValue : '#1e293b'}
                          onChange={e => setForm(prev => ({ ...prev, [valueKey]: e.target.value }))}
                          className="w-8 h-8 rounded cursor-pointer border border-gray-200 p-0.5"
                          title="Pilih warna custom"
                        />
                        <span className="text-xs text-gray-400">Atau pilih warna solid custom</span>
                      </div>
                    </div>
                  )}

                  {/* Image uploader */}
                  {currentType === 'image' && (
                    <div className="space-y-2">
                      {(currentFile || currentValue) && currentType === 'image' && (
                        <button
                          type="button"
                          onClick={() => {
                            setFiles(prev => ({ ...prev, [fileKey]: null }))
                            setForm(prev => ({ ...prev, [valueKey]: '' }))
                          }}
                          className="text-xs text-red-500 hover:text-red-600 flex items-center gap-1"
                        >
                          <X className="w-3 h-3" /> Hapus gambar
                        </button>
                      )}
                      <div className="border-2 border-dashed border-gray-200 hover:border-primary-300 rounded-xl p-3 transition-colors">
                        <input
                          type="file"
                          accept="image/*"
                          onChange={e => {
                            const f = e.target.files[0]
                            if (f) setFiles(prev => ({ ...prev, [fileKey]: f }))
                          }}
                          className="w-full text-xs text-gray-500 file:mr-2 file:py-1 file:px-2 file:rounded-lg file:border-0 file:text-xs file:font-medium file:bg-primary-50 file:text-primary-600 hover:file:bg-primary-100 cursor-pointer"
                        />
                        <p className="text-xs text-gray-400 mt-1">PNG, JPG maks 20MB</p>
                      </div>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>

        {/* ── Section Backgrounds ── */}
        <div className="card p-6 space-y-6">
          <h2 className="font-semibold text-dark-800 border-b pb-2 flex items-center gap-2">
            <Image className="w-4 h-4 text-primary-500" /> Gambar Latar Per Section
          </h2>          <p className="text-xs text-gray-400 -mt-2">
            Setiap gambar secara otomatis mendapat <span className="font-semibold text-gray-600">linear gradient overlay</span> agar konten di atasnya tetap terbaca dengan baik.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <SectionImageUploader
              label="Section Testimonial"
              hint="Latar background section testimonial alumni."
              currentId={form.testimonial_bg_image_id}
              file={files.testimonial_bg}
              onFileChange={e => setFile('testimonial_bg', e.target.files[0])}
              onClear={() => clearFile('testimonial_bg', 'testimonial_bg_image_id')}
            />
            <SectionImageUploader
              label="Section Berita"
              hint="Latar background section berita & informasi."
              currentId={form.news_bg_image_id}
              file={files.news_bg}
              onFileChange={e => setFile('news_bg', e.target.files[0])}
              onClear={() => clearFile('news_bg', 'news_bg_image_id')}
              gradientFrom="rgba(255,255,255,0.97)"
              gradientTo="rgba(255,255,255,0.93)"
            />
            <SectionImageUploader
              label="Section Lowongan Kerja"
              hint="Latar background section lowongan kerja."
              currentId={form.jobs_bg_image_id}
              file={files.jobs_bg}
              onFileChange={e => setFile('jobs_bg', e.target.files[0])}
              onClear={() => clearFile('jobs_bg', 'jobs_bg_image_id')}
            />
            <SectionImageUploader
              label="Section Podcast"
              hint="Latar background section podcast."
              currentId={form.podcast_bg_image_id}
              file={files.podcast_bg}
              onFileChange={e => setFile('podcast_bg', e.target.files[0])}
              onClear={() => clearFile('podcast_bg', 'podcast_bg_image_id')}
            />
            <SectionImageUploader
              label="Section Bisnis Alumni"
              hint="Latar background section direktori bisnis."
              currentId={form.business_bg_image_id}
              file={files.business_bg}
              onFileChange={e => setFile('business_bg', e.target.files[0])}
              onClear={() => clearFile('business_bg', 'business_bg_image_id')}
            />
            <SectionImageUploader
              label="Section Kontak"
              hint="Latar background section kontak kami."
              currentId={form.contact_bg_image_id}
              file={files.contact_bg}
              onFileChange={e => setFile('contact_bg', e.target.files[0])}
              onClear={() => clearFile('contact_bg', 'contact_bg_image_id')}
            />
          </div>
        </div>

        {/* ── Kontak ── */}
        <div className="card p-6 space-y-4">
          <h2 className="font-semibold text-dark-800 border-b pb-2">Kontak</h2>
          <div>
            <label className="label">Email</label>
            <input name="contact_email" value={form.contact_email} onChange={handleChange} className="input-field" placeholder="alumni@universitas.ac.id" />
          </div>
          <div>
            <label className="label">Telepon</label>
            <input name="contact_phone" value={form.contact_phone} onChange={handleChange} className="input-field" placeholder="+62 21 1234 5678" />
          </div>
          <div>
            <label className="label">Alamat</label>
            <textarea name="contact_address" value={form.contact_address} onChange={handleChange} rows={2} className="input-field resize-none" />
          </div>
        </div>

        {/* ── Footer ── */}
        <div className="card p-6 space-y-4">
          <h2 className="font-semibold text-dark-800 border-b pb-2">Footer</h2>
          <div>
            <label className="label">Deskripsi Footer</label>
            <textarea name="footer_description" value={form.footer_description} onChange={handleChange} rows={2} className="input-field resize-none" />
          </div>
        </div>

        <button onClick={handleSave} disabled={loading}
          className="btn-primary flex items-center gap-2 disabled:opacity-60">
          {loading ? (
            <><div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />Menyimpan...</>
          ) : (
            <><Save className="w-4 h-4" />Simpan Perubahan</>
          )}
        </button>
      </div>
    </div>
  )
}
