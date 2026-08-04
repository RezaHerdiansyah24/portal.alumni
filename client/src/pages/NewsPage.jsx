import { useEffect, useState, useRef } from 'react'
import { supabase } from '../lib/supabase'
import { Link } from 'react-router-dom'
import Navbar from '../components/landing/Navbar'
import Footer from '../components/landing/Footer'
import { getPageHeaderBg } from '../lib/pageHeaderBg'
import {
  Calendar, ArrowRight, Newspaper, Search,
  ChevronRight, ChevronLeft, Clock, Tag, TrendingUp
} from 'lucide-react'

const API_URL = import.meta.env.VITE_API_URL

const CATEGORIES = ['Semua', 'Berita', 'Kegiatan', 'Pengumuman', 'Prestasi']

function formatDate(dateStr) {
  return new Date(dateStr).toLocaleDateString('id-ID', {
    day: 'numeric', month: 'long', year: 'numeric'
  })
}

function formatDateShort(dateStr) {
  return new Date(dateStr).toLocaleDateString('id-ID', {
    day: 'numeric', month: 'short', year: 'numeric'
  })
}

// ── Hero card (berita utama / featured) ──
function FeaturedCard({ item, onClick }) {
  const imageUrl = item.image_id ? `${API_URL}/uploads/${item.image_id}` : null
  return (
    <div
      onClick={() => onClick(item)}
      className="group cursor-pointer rounded-2xl overflow-hidden shadow-sm border border-gray-100 hover:shadow-lg transition-all duration-300 bg-white flex flex-col md:flex-row"
    >
      {/* Image */}
      <div className="relative md:w-1/2 h-56 md:h-auto bg-gradient-to-br from-gray-100 to-gray-200 flex-shrink-0 overflow-hidden">
        {imageUrl ? (
          <img
            src={imageUrl}
            alt={item.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary-50 to-primary-100">
            <Newspaper className="w-16 h-16 text-primary-200" />
          </div>
        )}
        <div className="absolute top-4 left-4">
          <span className="px-3 py-1 bg-primary-500 text-white text-xs font-semibold rounded-full shadow">
            {item.category || 'Berita'}
          </span>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 p-6 md:p-8 flex flex-col justify-between">
        <div>
          <div className="flex items-center gap-2 text-xs text-gray-400 mb-3">
            <Calendar className="w-3.5 h-3.5" />
            {formatDate(item.created_at)}
          </div>
          <h2 className="text-xl md:text-2xl font-bold text-dark-800 leading-tight mb-3 group-hover:text-primary-500 transition-colors line-clamp-3">
            {item.title}
          </h2>
          <p className="text-gray-500 text-sm leading-relaxed line-clamp-3">
            {item.excerpt || item.content?.substring(0, 180)}
          </p>
        </div>
        <div className="mt-5">
          <span className="inline-flex items-center gap-2 text-primary-500 font-semibold text-sm group-hover:gap-3 transition-all">
            Selengkapnya
            <ArrowRight className="w-4 h-4" />
          </span>
        </div>
      </div>
    </div>
  )
}

// ── Regular news card ──
function NewsCard({ item, onClick }) {
  const imageUrl = item.image_id ? `${API_URL}/uploads/${item.image_id}` : null
  return (
    <div
      onClick={() => onClick(item)}
      className="group cursor-pointer bg-white rounded-2xl overflow-hidden border border-gray-100 hover:shadow-md transition-all duration-300 flex flex-col"
    >
      <div className="relative h-44 bg-gradient-to-br from-gray-100 to-gray-200 overflow-hidden flex-shrink-0">
        {imageUrl ? (
          <img
            src={imageUrl}
            alt={item.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary-50 to-primary-100">
            <Newspaper className="w-10 h-10 text-primary-200" />
          </div>
        )}
        <div className="absolute top-3 left-3">
          <span className="px-2.5 py-1 bg-primary-500 text-white text-xs font-semibold rounded-full">
            {item.category || 'Berita'}
          </span>
        </div>
      </div>
      <div className="p-5 flex flex-col flex-1">
        <div className="flex items-center gap-1.5 text-xs text-gray-400 mb-2">
          <Clock className="w-3 h-3" />
          {formatDateShort(item.created_at)}
        </div>
        <h3 className="font-semibold text-dark-800 text-sm leading-snug mb-2 line-clamp-2 group-hover:text-primary-500 transition-colors flex-1">
          {item.title}
        </h3>
        <p className="text-gray-400 text-xs line-clamp-2 mb-4">
          {item.excerpt}
        </p>
        <span className="text-primary-500 text-xs font-semibold flex items-center gap-1 group-hover:gap-2 transition-all">
          Baca selengkapnya <ArrowRight className="w-3 h-3" />
        </span>
      </div>
    </div>
  )
}

// ── Sidebar: post terbaru ──
function SidebarRecentPost({ item, onClick }) {
  const imageUrl = item.image_id ? `${API_URL}/uploads/${item.image_id}` : null
  return (
    <div
      onClick={() => onClick(item)}
      className="flex gap-3 p-3 rounded-xl hover:bg-gray-50 cursor-pointer group transition-colors"
    >
      <div className="w-16 h-16 rounded-xl overflow-hidden bg-gray-100 flex-shrink-0">
        {imageUrl ? (
          <img src={imageUrl} alt="" className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full bg-primary-50 flex items-center justify-center">
            <Newspaper className="w-6 h-6 text-primary-200" />
          </div>
        )}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-xs text-gray-400 flex items-center gap-1 mb-1">
          <Clock className="w-3 h-3" />
          {formatDateShort(item.created_at)}
        </p>
        <p className="text-sm font-medium text-dark-800 line-clamp-2 group-hover:text-primary-500 transition-colors leading-snug">
          {item.title}
        </p>
      </div>
    </div>
  )
}

// ── Modal detail berita ──
function NewsModal({ item, onClose }) {
  const imageUrl = item?.image_id ? `${API_URL}/uploads/${item.image_id}` : null
  if (!item) return null

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center p-4 pt-16 bg-black/50 overflow-y-auto" onClick={onClose}>
      <div
        className="bg-white rounded-3xl shadow-2xl w-full max-w-3xl mb-8"
        onClick={e => e.stopPropagation()}
      >
        {/* Image */}
        {imageUrl && (
          <div className="h-72 md:h-96 overflow-hidden rounded-t-3xl">
            <img src={imageUrl} alt={item.title} className="w-full h-full object-cover" />
          </div>
        )}
        <div className="p-6 md:p-8">
          <div className="flex items-center gap-3 mb-4">
            <span className="px-3 py-1 bg-primary-100 text-primary-700 text-xs font-semibold rounded-full">
              {item.category || 'Berita'}
            </span>
            <span className="text-xs text-gray-400 flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5" />
              {formatDate(item.created_at)}
            </span>
          </div>
          <h1 className="text-2xl md:text-3xl font-bold text-dark-800 leading-tight mb-4">
            {item.title}
          </h1>
          {item.excerpt && (
            <p className="text-gray-500 text-base leading-relaxed mb-4 font-medium border-l-4 border-primary-400 pl-4 italic">
              {item.excerpt}
            </p>
          )}
          <div className="prose prose-sm max-w-none text-gray-600 leading-relaxed whitespace-pre-line">
            {item.content || item.excerpt || 'Konten belum tersedia.'}
          </div>
          <div className="mt-8 pt-6 border-t border-gray-100">
            <button
              onClick={onClose}
              className="btn-secondary text-sm"
            >
              ← Kembali ke Berita
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

// ── Mobile swipe carousel ──
function MobileNewsCarousel({ items, onClick }) {
  const [cur, setCur] = useState(0)
  const startX = useRef(null)

  const prev = () => setCur(c => Math.max(0, c - 1))
  const next = () => setCur(c => Math.min(items.length - 1, c + 1))

  const onTouchStart = e => { startX.current = e.touches[0].clientX }
  const onTouchEnd   = e => {
    if (startX.current === null) return
    const diff = startX.current - e.changedTouches[0].clientX
    if (Math.abs(diff) > 40) { diff > 0 ? next() : prev() }
    startX.current = null
  }

  return (
    <div>
      <div className="overflow-hidden" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
        <div className="flex transition-transform duration-300 ease-in-out"
          style={{ transform: `translateX(-${cur * 100}%)` }}>
          {items.map(item => (
            <div key={item.id} className="w-full flex-shrink-0 px-1">
              <NewsCard item={item} onClick={onClick} />
            </div>
          ))}
        </div>
      </div>
      {items.length > 1 && (
        <div className="flex items-center justify-center gap-3 mt-5">
          <button onClick={prev} disabled={cur === 0}
            className="w-8 h-8 rounded-full border border-gray-200 flex items-center justify-center text-gray-500 hover:border-primary-400 hover:text-primary-500 disabled:opacity-30 transition-all">
            <ChevronLeft className="w-4 h-4" />
          </button>
          <div className="flex gap-1.5">
            {items.map((_, i) => (
              <button key={i} onClick={() => setCur(i)}
                className={`h-2 rounded-full transition-all duration-300 ${i === cur ? 'bg-primary-500 w-5' : 'bg-gray-300 w-2'}`} />
            ))}
          </div>
          <button onClick={next} disabled={cur === items.length - 1}
            className="w-8 h-8 rounded-full border border-gray-200 flex items-center justify-center text-gray-500 hover:border-primary-400 hover:text-primary-500 disabled:opacity-30 transition-all">
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  )
}

// ── Main Page ──
export default function NewsPage() {
  const [settings, setSettings] = useState(null)
  const [allNews, setAllNews] = useState([])
  const [filtered, setFiltered] = useState([])
  const [search, setSearch] = useState('')
  const [activeCategory, setActiveCategory] = useState('Semua')
  const [loading, setLoading] = useState(true)
  const [selectedNews, setSelectedNews] = useState(null)

  useEffect(() => {
    const fetchData = async () => {
      const [cfg, newsData] = await Promise.all([
        supabase.from('landing_settings').select('*').single(),
        supabase.from('news').select('*').eq('status', 'published').order('created_at', { ascending: false })
      ])
      if (cfg.data) setSettings(cfg.data)
      if (newsData.data) {
        setAllNews(newsData.data)
        setFiltered(newsData.data)
      }
      setLoading(false)
    }
    fetchData()
  }, [])

  // Filter
  useEffect(() => {
    let result = allNews
    if (activeCategory !== 'Semua') {
      result = result.filter(n => n.category === activeCategory)
    }
    if (search.trim()) {
      result = result.filter(n =>
        n.title?.toLowerCase().includes(search.toLowerCase()) ||
        n.excerpt?.toLowerCase().includes(search.toLowerCase())
      )
    }
    setFiltered(result)
  }, [activeCategory, search, allNews])

  const featured = filtered[0]
  const rest = filtered.slice(1)
  const recentSidebar = allNews.slice(0, 5)

  // Count per category
  const categoryCounts = CATEGORIES.reduce((acc, cat) => {
    acc[cat] = cat === 'Semua' ? allNews.length : allNews.filter(n => n.category === cat).length
    return acc
  }, {})

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar settings={settings} />

      {/* Page Header */}
      <div className="pt-28 pb-12" style={getPageHeaderBg(settings, 'news').style}>
        <div className="w-full px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 text-white/50 text-sm mb-3">
            <Link to="/" className="hover:text-white transition-colors">Beranda</Link>
            <ChevronRight className="w-4 h-4" />
            <span className="text-white">Berita & Informasi</span>
          </div>
          <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">Berita & Informasi</h1>
          <p className="text-white/60">Tetap update dengan informasi terbaru dari Al-Izhar Pondok Labu</p>
        </div>
      </div>

      {/* Main Content */}
      <div className="w-full px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex flex-col lg:flex-row gap-8">

          {/* ── LEFT: Main Content ── */}
          <div className="flex-1 min-w-0">

            {/* Search + Category Filter */}
            <div className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm mb-6">
              <div className="flex flex-col sm:flex-row gap-3">
                {/* Search */}
                <div className="relative flex-1">
                  <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type="text"
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                    placeholder="Cari berita..."
                    className="input-field pl-10"
                  />
                </div>
                {/* Category pills */}
                <div className="flex gap-2 flex-wrap">
                  {CATEGORIES.map(cat => (
                    <button
                      key={cat}
                      onClick={() => setActiveCategory(cat)}
                      className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all whitespace-nowrap ${
                        activeCategory === cat
                          ? 'bg-primary-500 text-white shadow-md'
                          : 'bg-gray-100 text-gray-600 hover:bg-primary-50 hover:text-primary-600'
                      }`}
                    >
                      {cat}
                      {categoryCounts[cat] > 0 && (
                        <span className={`ml-1.5 px-1.5 py-0.5 rounded-full text-xs ${
                          activeCategory === cat ? 'bg-white/20' : 'bg-gray-200'
                        }`}>
                          {categoryCounts[cat]}
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {loading ? (
              <div className="flex items-center justify-center h-64">
                <div className="animate-spin rounded-full h-10 w-10 border-4 border-primary-500 border-t-transparent" />
              </div>
            ) : filtered.length === 0 ? (
              <div className="text-center py-20">
                <Newspaper className="w-14 h-14 text-gray-200 mx-auto mb-4" />
                <p className="text-gray-400 font-medium">Tidak ada berita ditemukan</p>
                <button
                  onClick={() => { setSearch(''); setActiveCategory('Semua') }}
                  className="text-primary-500 text-sm mt-2 hover:text-primary-600"
                >
                  Reset filter
                </button>
              </div>
            ) : (
              <>
                {/* Featured */}
                {featured && (
                  <div className="mb-6">
                    <FeaturedCard item={featured} onClick={setSelectedNews} />
                  </div>
                )}

                {/* Grid / Carousel berita lainnya */}
                {rest.length > 0 && (
                  <>
                    {/* Mobile carousel */}
                    <div className="sm:hidden mt-6">
                      <MobileNewsCarousel items={rest} onClick={setSelectedNews} />
                    </div>
                    {/* Desktop grid */}
                    <div className="hidden sm:grid grid-cols-2 xl:grid-cols-3 gap-5 mt-6">
                      {rest.map(item => (
                        <NewsCard key={item.id} item={item} onClick={setSelectedNews} />
                      ))}
                    </div>
                  </>
                )}

                <p className="text-center text-xs text-gray-400 mt-8">
                  Menampilkan {filtered.length} dari {allNews.length} berita
                </p>
              </>
            )}
          </div>

          {/* ── RIGHT: Sidebar ── */}
          <aside className="w-full lg:w-80 xl:w-96 flex-shrink-0 space-y-6">

            {/* Post Terbaru */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
              <div className="flex items-center gap-2 px-5 py-4 border-b border-gray-100">
                <TrendingUp className="w-4 h-4 text-primary-500" />
                <h3 className="font-semibold text-dark-800">Post Terbaru</h3>
              </div>
              <div className="p-3 divide-y divide-gray-50">
                {recentSidebar.length === 0 ? (
                  <p className="text-gray-400 text-sm text-center py-6">Belum ada berita</p>
                ) : (
                  recentSidebar.map(item => (
                    <SidebarRecentPost key={item.id} item={item} onClick={setSelectedNews} />
                  ))
                )}
              </div>
            </div>

            {/* Kategori */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
              <div className="flex items-center gap-2 px-5 py-4 border-b border-gray-100">
                <Tag className="w-4 h-4 text-primary-500" />
                <h3 className="font-semibold text-dark-800">Kategori</h3>
              </div>
              <div className="p-3">
                {CATEGORIES.filter(c => c !== 'Semua').map(cat => (
                  <button
                    key={cat}
                    onClick={() => setActiveCategory(cat === activeCategory ? 'Semua' : cat)}
                    className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-medium transition-colors ${
                      activeCategory === cat
                        ? 'bg-primary-50 text-primary-600'
                        : 'text-gray-600 hover:bg-gray-50 hover:text-primary-500'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <ChevronRight className={`w-3.5 h-3.5 transition-transform ${activeCategory === cat ? 'rotate-90 text-primary-500' : ''}`} />
                      {cat}
                    </div>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${
                      activeCategory === cat ? 'bg-primary-500 text-white' : 'bg-gray-100 text-gray-500'
                    }`}>
                      {categoryCounts[cat] || 0}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Banner CTA */}
            <div className="bg-gradient-to-br from-primary-500 to-primary-600 rounded-2xl p-6 text-white">
              <h4 className="font-bold text-lg mb-2">Gabung Alumni</h4>
              <p className="text-white/80 text-sm mb-4">
                Daftarkan diri Anda sebagai alumni Al-Izhar dan akses semua fitur portal.
              </p>
              <a href="/register" className="block text-center bg-white text-primary-600 font-semibold text-sm py-2.5 rounded-xl hover:bg-primary-50 transition-colors">
                Daftar Sekarang
              </a>
            </div>
          </aside>
        </div>
      </div>

      <Footer settings={settings} />

      {/* Modal */}
      {selectedNews && (
        <NewsModal item={selectedNews} onClose={() => setSelectedNews(null)} />
      )}
    </div>
  )
}
