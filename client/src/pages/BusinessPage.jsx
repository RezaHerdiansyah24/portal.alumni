import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { Link } from 'react-router-dom'
import Navbar from '../components/landing/Navbar'
import Footer from '../components/landing/Footer'
import { getPageHeaderBg } from '../lib/pageHeaderBg'
import {
  Building2, MapPin, Globe, MessageCircle, Search, ChevronRight,
  Tag, Users, Star, TrendingUp, X, Package, Trophy,
  ExternalLink, Mail, Calendar
} from 'lucide-react'

const API_URL = import.meta.env.VITE_API_URL

const CATEGORIES = ['Semua','Kuliner','Teknologi','Fashion','Pendidikan','Kesehatan','Properti','Kreatif','Konsultan','Retail','Jasa','Agribisnis','Umum']

const CATEGORY_COLORS = {
  'Kuliner':    'bg-orange-100 text-orange-700',
  'Teknologi':  'bg-blue-100 text-blue-700',
  'Fashion':    'bg-pink-100 text-pink-700',
  'Pendidikan': 'bg-green-100 text-green-700',
  'Kesehatan':  'bg-teal-100 text-teal-700',
  'Properti':   'bg-yellow-100 text-yellow-700',
  'Kreatif':    'bg-purple-100 text-purple-700',
  'Konsultan':  'bg-indigo-100 text-indigo-700',
  'Retail':     'bg-rose-100 text-rose-700',
  'Jasa':       'bg-cyan-100 text-cyan-700',
}

// ── Business Card ──────────────────────────────────────────────────────────
function BusinessCard({ biz, onClick, featured = false }) {
  const catColor = CATEGORY_COLORS[biz.category] || 'bg-gray-100 text-gray-600'
  const coverSrc = biz.cover_image_id ? `${API_URL}/uploads/${biz.cover_image_id}` : null
  const logoSrc  = biz.logo_id        ? `${API_URL}/uploads/${biz.logo_id}`        : null
  const waLink   = biz.whatsapp
    ? `https://wa.me/${biz.whatsapp.replace(/\D/g, '')}`
    : biz.phone ? `https://wa.me/${biz.phone.replace(/\D/g, '')}` : null

  if (featured) {
    return (
      <div onClick={() => onClick(biz)}
        className="group cursor-pointer bg-white rounded-2xl border border-gray-100 hover:shadow-lg hover:border-primary-200 transition-all duration-300 flex flex-col sm:flex-row overflow-hidden">
        <div className="relative sm:w-72 h-52 sm:h-auto bg-gradient-to-br from-primary-100 to-primary-200 flex-shrink-0 overflow-hidden">
          {coverSrc
            ? <img src={coverSrc} alt={biz.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
            : <div className="w-full h-full flex items-center justify-center"><Building2 className="w-16 h-16 text-primary-300" /></div>
          }
          <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent" />
          {logoSrc && (
            <div className="absolute bottom-3 left-3 w-12 h-12 rounded-xl border-2 border-white bg-white overflow-hidden shadow-md z-10">
              <img src={logoSrc} alt="" className="w-full h-full object-contain p-1" />
            </div>
          )}
          {biz.is_featured && (
            <div className="absolute top-3 right-3 flex items-center gap-1 bg-yellow-400 text-yellow-900 text-xs font-bold px-2 py-1 rounded-full shadow z-10">
              <Star className="w-3 h-3" /> Featured
            </div>
          )}
        </div>
        <div className="flex-1 p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-start gap-2 mb-2">
              <span className={`text-xs font-semibold px-2 py-0.5 rounded-full flex-shrink-0 ${catColor}`}>{biz.category}</span>
              {biz.stage && <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-gray-100 text-gray-600 flex-shrink-0">{biz.stage}</span>}
            </div>
            <h3 className="font-bold text-dark-800 text-xl leading-tight mb-1 group-hover:text-primary-500 transition-colors">{biz.name}</h3>
            {biz.tagline && <p className="text-gray-400 text-sm mb-2">{biz.tagline}</p>}
            <div className="flex flex-wrap gap-3 text-sm text-gray-500 mb-3">
              {(biz.city || biz.province) && (
                <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5 text-gray-400" />{[biz.city, biz.province].filter(Boolean).join(', ')}</span>
              )}
              {biz.founder_name && <span className="flex items-center gap-1"><Users className="w-3.5 h-3.5 text-gray-400" />{biz.founder_name}</span>}
              {biz.founded_year && <span className="flex items-center gap-1"><Tag className="w-3.5 h-3.5 text-gray-400" />Est. {biz.founded_year}</span>}
            </div>
            {biz.description && <p className="text-gray-500 text-sm line-clamp-2 leading-relaxed">{biz.description}</p>}
          </div>
          <div className="flex items-center gap-2 mt-4" onClick={e => e.stopPropagation()}>
            {waLink ? (
              <a href={waLink} target="_blank" rel="noopener noreferrer"
                className="flex items-center gap-1.5 bg-green-500 hover:bg-green-600 text-white text-sm font-semibold py-2 px-4 rounded-xl transition-colors">
                <MessageCircle className="w-4 h-4" /> Kontak Alumni
              </a>
            ) : null}
            {biz.website_url && (
              <a href={biz.website_url.startsWith('http') ? biz.website_url : `https://${biz.website_url}`}
                target="_blank" rel="noopener noreferrer"
                className="flex items-center gap-1.5 border border-gray-200 text-gray-600 hover:bg-gray-50 text-sm font-medium py-2 px-3 rounded-xl transition-colors">
                <Globe className="w-4 h-4" /> Website
              </a>
            )}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div onClick={() => onClick(biz)}
      className="group cursor-pointer bg-white rounded-2xl border border-gray-100 hover:shadow-md hover:border-primary-200 transition-all duration-300 overflow-hidden flex flex-col">
      <div className="h-40 bg-gradient-to-br from-primary-100 to-primary-200 relative flex-shrink-0 overflow-hidden">
        {coverSrc
          ? <img src={coverSrc} alt={biz.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
          : <div className="w-full h-full flex items-center justify-center"><Building2 className="w-10 h-10 text-primary-300" /></div>
        }
        <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent" />
        {logoSrc && (
          <div className="absolute bottom-2 left-2 w-9 h-9 rounded-xl border-2 border-white bg-white overflow-hidden shadow z-10">
            <img src={logoSrc} alt="" className="w-full h-full object-contain p-0.5" />
          </div>
        )}
        {biz.is_featured && (
          <div className="absolute top-2 right-2 flex items-center gap-0.5 bg-yellow-400 text-yellow-900 text-xs font-bold px-1.5 py-0.5 rounded-full z-10">
            <Star className="w-3 h-3" />
          </div>
        )}
      </div>
      <div className="p-4 flex flex-col flex-1">
        <div className="flex items-start gap-1.5 mb-1.5">
          <div className="flex-1 min-w-0">
            <h3 className="font-bold text-dark-800 text-sm leading-snug truncate group-hover:text-primary-500 transition-colors">{biz.name}</h3>
            {biz.tagline && <p className="text-gray-400 text-xs mt-0.5 truncate">{biz.tagline}</p>}
          </div>
          <span className={`text-xs font-semibold px-1.5 py-0.5 rounded-full flex-shrink-0 ${catColor}`}>{biz.category}</span>
        </div>
        <div className="flex items-center gap-2 text-xs text-gray-400 mb-2 flex-wrap">
          {(biz.city || biz.province) && (
            <span className="flex items-center gap-0.5"><MapPin className="w-3 h-3" />{[biz.city, biz.province].filter(Boolean).join(', ')}</span>
          )}
          {biz.founded_year && <span>Est. {biz.founded_year}</span>}
        </div>
        {biz.description && <p className="text-gray-500 text-xs leading-relaxed line-clamp-2 flex-1 mb-3">{biz.description}</p>}
        <div className="flex items-center gap-2 mt-auto" onClick={e => e.stopPropagation()}>
          {waLink ? (
            <a href={waLink} target="_blank" rel="noopener noreferrer"
              className="flex-1 flex items-center justify-center gap-1 bg-green-500 hover:bg-green-600 text-white text-xs font-semibold py-1.5 rounded-xl transition-colors">
              <MessageCircle className="w-3.5 h-3.5" /> Kontak
            </a>
          ) : <div className="flex-1" />}
          {biz.website_url && (
            <a href={biz.website_url.startsWith('http') ? biz.website_url : `https://${biz.website_url}`}
              target="_blank" rel="noopener noreferrer"
              className="w-7 h-7 flex items-center justify-center bg-gray-100 hover:bg-primary-100 hover:text-primary-600 text-gray-500 rounded-xl transition-colors">
              <Globe className="w-3.5 h-3.5" />
            </a>
          )}
        </div>
      </div>
    </div>
  )
}

// ── Detail Modal ───────────────────────────────────────────────────────────
function BusinessModal({ biz, onClose }) {
  const coverSrc = biz.cover_image_id ? `${API_URL}/uploads/${biz.cover_image_id}` : null
  const logoSrc  = biz.logo_id        ? `${API_URL}/uploads/${biz.logo_id}`        : null
  const catColor = CATEGORY_COLORS[biz.category] || 'bg-gray-100 text-gray-600'
  const waLink   = biz.whatsapp
    ? `https://wa.me/${biz.whatsapp.replace(/\D/g, '')}`
    : biz.phone ? `https://wa.me/${biz.phone.replace(/\D/g, '')}` : null

  useEffect(() => {
    const h = (e) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [onClose])

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center p-4 pt-16 bg-black/60 backdrop-blur-sm overflow-y-auto" onClick={onClose}>
      <div style={{ scrollbarWidth: 'none' }} className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl mb-8" onClick={e => e.stopPropagation()}>
        {/* Cover */}
        <div className="h-56 relative bg-gradient-to-br from-primary-100 to-primary-200 rounded-t-3xl overflow-hidden">
          {coverSrc ? <img src={coverSrc} alt="" className="w-full h-full object-cover" />
            : <div className="w-full h-full flex items-center justify-center"><Building2 className="w-16 h-16 text-primary-300" /></div>
          }
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />
          <button onClick={onClose} className="absolute top-4 right-4 w-8 h-8 rounded-full bg-black/40 backdrop-blur-sm flex items-center justify-center text-white hover:bg-black/60 transition-colors z-10">
            <X className="w-4 h-4" />
          </button>
          <div className="absolute bottom-4 left-4 right-16 flex items-end gap-3 z-10">
            {logoSrc && (
              <div className="w-14 h-14 rounded-2xl border-2 border-white bg-white overflow-hidden shadow-lg flex-shrink-0">
                <img src={logoSrc} alt="" className="w-full h-full object-contain p-1" />
              </div>
            )}
            <div className="min-w-0">
              <h2 className="text-white font-bold text-xl drop-shadow truncate">{biz.name}</h2>
              {biz.tagline && <p className="text-white/80 text-sm drop-shadow truncate">{biz.tagline}</p>}
            </div>
          </div>
        </div>
        {/* Body */}
        <div className="p-6 space-y-5">
          <div className="flex flex-wrap gap-2">
            <span className={`text-xs font-semibold px-3 py-1 rounded-full ${catColor}`}>{biz.category}</span>
            {biz.stage && <span className="text-xs font-semibold px-3 py-1 rounded-full bg-gray-100 text-gray-600">{biz.stage}</span>}
            {biz.price_range && <span className="text-xs font-semibold px-3 py-1 rounded-full bg-blue-50 text-blue-600">{biz.price_range}</span>}
            {biz.is_featured && <span className="flex items-center gap-1 text-xs font-bold px-3 py-1 rounded-full bg-yellow-100 text-yellow-700"><Star className="w-3 h-3" />Featured</span>}
          </div>
          {biz.description && <p className="text-gray-700 text-sm leading-relaxed">{biz.description}</p>}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {biz.founder_name && <div className="flex items-start gap-3 bg-gray-50 rounded-xl p-3"><Users className="w-4 h-4 text-primary-500 mt-0.5 flex-shrink-0" /><div><p className="text-xs text-gray-400">Founder</p><p className="text-sm font-semibold text-dark-800">{biz.founder_name}</p></div></div>}
            {biz.founded_year && <div className="flex items-start gap-3 bg-gray-50 rounded-xl p-3"><Calendar className="w-4 h-4 text-primary-500 mt-0.5 flex-shrink-0" /><div><p className="text-xs text-gray-400">Tahun Berdiri</p><p className="text-sm font-semibold text-dark-800">{biz.founded_year}</p></div></div>}
            {biz.team_size && <div className="flex items-start gap-3 bg-gray-50 rounded-xl p-3"><Users className="w-4 h-4 text-primary-500 mt-0.5 flex-shrink-0" /><div><p className="text-xs text-gray-400">Ukuran Tim</p><p className="text-sm font-semibold text-dark-800">{biz.team_size} orang</p></div></div>}
            {(biz.city || biz.province) && <div className="flex items-start gap-3 bg-gray-50 rounded-xl p-3"><MapPin className="w-4 h-4 text-primary-500 mt-0.5 flex-shrink-0" /><div><p className="text-xs text-gray-400">Lokasi</p><p className="text-sm font-semibold text-dark-800">{[biz.city, biz.province].filter(Boolean).join(', ')}</p></div></div>}
          </div>
          {biz.full_address && <div className="flex items-start gap-2 text-sm text-gray-500 bg-gray-50 rounded-xl p-3"><MapPin className="w-4 h-4 text-gray-400 mt-0.5 flex-shrink-0" /><span>{biz.full_address}</span></div>}
          {biz.products_summary && <div><div className="flex items-center gap-2 text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5"><Package className="w-4 h-4 text-primary-500" />Produk & Layanan</div><p className="text-gray-700 text-sm leading-relaxed">{biz.products_summary}</p></div>}
          {biz.achievements && <div><div className="flex items-center gap-2 text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5"><Trophy className="w-4 h-4 text-yellow-500" />Pencapaian</div><p className="text-gray-700 text-sm leading-relaxed">{biz.achievements}</p></div>}
          {biz.clients_info && <div><div className="flex items-center gap-2 text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5"><Users className="w-4 h-4 text-blue-500" />Klien & Partner</div><p className="text-gray-700 text-sm leading-relaxed">{biz.clients_info}</p></div>}
          {(biz.instagram_url || biz.linkedin_url || biz.tiktok_url) && (
            <div>
              <p className="text-xs text-gray-400 font-semibold uppercase tracking-wide mb-2">Media Sosial</p>
              <div className="flex gap-2 flex-wrap">
                {biz.instagram_url && <a href={biz.instagram_url.startsWith('http') ? biz.instagram_url : `https://instagram.com/${biz.instagram_url.replace('@','')}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 text-xs bg-pink-50 text-pink-600 hover:bg-pink-100 px-3 py-1.5 rounded-full font-medium"><ExternalLink className="w-3.5 h-3.5" />Instagram</a>}
                {biz.linkedin_url && <a href={biz.linkedin_url.startsWith('http') ? biz.linkedin_url : `https://${biz.linkedin_url}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 text-xs bg-blue-50 text-blue-600 hover:bg-blue-100 px-3 py-1.5 rounded-full font-medium"><ExternalLink className="w-3.5 h-3.5" />LinkedIn</a>}
                {biz.tiktok_url && <a href={biz.tiktok_url.startsWith('http') ? biz.tiktok_url : `https://tiktok.com/${biz.tiktok_url.replace('@','')}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 text-xs bg-gray-100 text-gray-700 hover:bg-gray-200 px-3 py-1.5 rounded-full font-medium"><ExternalLink className="w-3.5 h-3.5" />TikTok</a>}
              </div>
            </div>
          )}
        </div>
        {/* Footer */}
        <div className="flex gap-3 px-6 pb-6 flex-wrap">
          {biz.website_url && <a href={biz.website_url.startsWith('http') ? biz.website_url : `https://${biz.website_url}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-gray-200 text-gray-600 hover:bg-gray-100 text-sm font-medium"><Globe className="w-4 h-4" />Website</a>}
          {biz.email && <a href={`mailto:${biz.email}`} className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-gray-200 text-gray-600 hover:bg-gray-100 text-sm font-medium"><Mail className="w-4 h-4" />Email</a>}
          {waLink
            ? <a href={waLink} target="_blank" rel="noopener noreferrer" className="flex-1 flex items-center justify-center gap-2 bg-green-500 hover:bg-green-600 text-white text-sm font-semibold py-2.5 px-4 rounded-xl transition-colors"><MessageCircle className="w-4 h-4" />Kontak Alumni via WhatsApp</a>
            : <button onClick={onClose} className="flex-1 flex items-center justify-center gap-2 bg-gray-100 text-gray-600 hover:bg-gray-200 text-sm font-semibold py-2.5 px-4 rounded-xl transition-colors">Tutup</button>
          }
        </div>
      </div>
    </div>
  )
}

// ── Main Page ──────────────────────────────────────────────────────────────
export default function BusinessPage() {
  const [settings, setSettings]       = useState(null)
  const [allBiz, setAllBiz]           = useState([])
  const [filtered, setFiltered]       = useState([])
  const [search, setSearch]           = useState('')
  const [activeCategory, setActiveCategory] = useState('Semua')
  const [loading, setLoading]         = useState(true)
  const [selected, setSelected]       = useState(null)

  useEffect(() => {
    const fetchData = async () => {
      const [cfg, data] = await Promise.all([
        supabase.from('landing_settings').select('*').single(),
        supabase.from('businesses')
          .select('*')
          .eq('status', 'approved')
          .order('is_featured', { ascending: false })
          .order('created_at', { ascending: false })
      ])
      if (cfg.data) setSettings(cfg.data)
      if (data.data) { setAllBiz(data.data); setFiltered(data.data) }
      setLoading(false)
    }
    fetchData()
  }, [])

  useEffect(() => {
    let result = allBiz
    if (activeCategory !== 'Semua') result = result.filter(b => b.category === activeCategory)
    if (search.trim()) {
      const q = search.toLowerCase()
      result = result.filter(b =>
        b.name?.toLowerCase().includes(q) ||
        b.founder_name?.toLowerCase().includes(q) ||
        b.city?.toLowerCase().includes(q) ||
        b.description?.toLowerCase().includes(q)
      )
    }
    setFiltered(result)
  }, [activeCategory, search, allBiz])

  const catCounts = CATEGORIES.reduce((acc, c) => {
    acc[c] = c === 'Semua' ? allBiz.length : allBiz.filter(b => b.category === c).length
    return acc
  }, {})

  const featured = filtered[0]
  const rest     = filtered.slice(1)

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar settings={settings} />

      {/* Header */}
      <div className="pt-28 pb-14" style={getPageHeaderBg(settings, 'business').style}>
        <div className="w-full px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 text-white/50 text-sm mb-3">
            <Link to="/" className="hover:text-white transition-colors">Beranda</Link>
            <ChevronRight className="w-4 h-4" />
            <span className="text-white">Direktori Bisnis Alumni</span>
          </div>
          <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">Direktori Bisnis Alumni</h1>
          <p className="text-white/60 mb-8">Temukan produk, layanan, dan peluang dari jaringan bisnis alumni Al-Izhar</p>
          <div className="flex flex-wrap gap-6">
            {[
              { icon: Building2,  label: 'Total Bisnis',    value: allBiz.length },
              { icon: Tag,        label: 'Kategori',        value: [...new Set(allBiz.map(b => b.category))].length },
              { icon: TrendingUp, label: 'Featured',        value: allBiz.filter(b => b.is_featured).length },
            ].map(s => (
              <div key={s.label} className="flex items-center gap-3">
                <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center">
                  <s.icon className="w-5 h-5 text-white/70" />
                </div>
                <div>
                  <p className="text-white font-bold text-xl leading-none">{s.value}</p>
                  <p className="text-white/50 text-xs mt-0.5">{s.label}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Main */}
      <div className="w-full px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex flex-col lg:flex-row gap-8">

          {/* LEFT */}
          <div className="flex-1 min-w-0">
            {/* Search */}
            <div className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm mb-6">
              <div className="relative">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input type="text" value={search} onChange={e => setSearch(e.target.value)}
                  placeholder="Cari nama bisnis, founder, atau lokasi..."
                  className="input-field pl-10" />
                {search && (
                  <button onClick={() => setSearch('')} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>

            {loading ? (
              <div className="flex items-center justify-center h-64">
                <div className="animate-spin rounded-full h-10 w-10 border-4 border-primary-500 border-t-transparent" />
              </div>
            ) : filtered.length === 0 ? (
              <div className="text-center py-20">
                <Building2 className="w-14 h-14 text-gray-200 mx-auto mb-4" />
                <p className="text-gray-400 font-medium">Tidak ada bisnis ditemukan</p>
                <button onClick={() => { setSearch(''); setActiveCategory('Semua') }}
                  className="text-primary-500 text-sm mt-2 hover:text-primary-600">Reset filter</button>
              </div>
            ) : (
              <>
                <p className="text-sm text-gray-400 mb-4">{filtered.length} bisnis ditemukan</p>
                {featured && (
                  <div className="mb-5">
                    <BusinessCard biz={featured} onClick={setSelected} featured />
                  </div>
                )}
                {rest.length > 0 && (
                  <div className={`grid gap-5 ${
                    rest.length === 1 ? 'grid-cols-1 max-w-sm' :
                    rest.length === 2 ? 'grid-cols-1 sm:grid-cols-2 max-w-xl' :
                    'grid-cols-1 sm:grid-cols-2 xl:grid-cols-3'
                  }`}>
                    {rest.map(biz => <BusinessCard key={biz.id} biz={biz} onClick={setSelected} />)}
                  </div>
                )}
              </>
            )}
          </div>

          {/* RIGHT Sidebar */}
          <aside className="w-full lg:w-80 xl:w-96 flex-shrink-0 space-y-6">
            {/* Filter Kategori */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
              <div className="flex items-center gap-2 px-5 py-4 border-b border-gray-100">
                <Tag className="w-4 h-4 text-primary-500" />
                <h3 className="font-semibold text-dark-800">Kategori</h3>
              </div>
              <div className="p-3 max-h-80 overflow-y-auto">
                {CATEGORIES.filter(c => catCounts[c] > 0 || c === 'Semua').map(c => (
                  <button key={c} onClick={() => setActiveCategory(c === activeCategory ? 'Semua' : c)}
                    className={`w-full flex items-center justify-between px-4 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                      activeCategory === c ? 'bg-primary-50 text-primary-600' : 'text-gray-600 hover:bg-gray-50 hover:text-primary-500'
                    }`}>
                    <div className="flex items-center gap-2">
                      <ChevronRight className={`w-3.5 h-3.5 transition-transform ${activeCategory === c ? 'rotate-90 text-primary-500' : ''}`} />
                      {c}
                    </div>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${activeCategory === c ? 'bg-primary-500 text-white' : 'bg-gray-100 text-gray-500'}`}>
                      {catCounts[c] || 0}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* CTA */}
            <div className="bg-gradient-to-br from-primary-500 to-primary-600 rounded-2xl p-6 text-white">
              <Building2 className="w-8 h-8 text-white/60 mb-3" />
              <h4 className="font-bold text-lg mb-1">Punya Bisnis?</h4>
              <p className="text-white/80 text-sm mb-4">
                Daftarkan bisnis Anda dan jangkau sesama alumni Al-Izhar. Login dulu untuk mulai.
              </p>
              <Link to="/login" className="block text-center bg-white text-primary-600 font-semibold text-sm py-2.5 rounded-xl hover:bg-primary-50 transition-colors">
                Login & Daftarkan Bisnis
              </Link>
            </div>
          </aside>
        </div>
      </div>

      <Footer settings={settings} />
      {selected && <BusinessModal biz={selected} onClose={() => setSelected(null)} />}
    </div>
  )
}
