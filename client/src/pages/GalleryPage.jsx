import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { Link } from 'react-router-dom'
import Navbar from '../components/landing/Navbar'
import Footer from '../components/landing/Footer'
import { getPageHeaderBg } from '../lib/pageHeaderBg'
import {
  Images, ChevronRight, X, ChevronLeft, ZoomIn,
  Filter, Search
} from 'lucide-react'

const API_URL = import.meta.env.VITE_API_URL

const UNITS = ['Semua', 'KB', 'TK', 'SD', 'SMP', 'SMA', 'Umum']

const UNIT_COLORS = {
  KB:    'bg-pink-100 text-pink-700 border-pink-200',
  TK:    'bg-purple-100 text-purple-700 border-purple-200',
  SD:    'bg-blue-100 text-blue-700 border-blue-200',
  SMP:   'bg-green-100 text-green-700 border-green-200',
  SMA:   'bg-primary-100 text-primary-700 border-primary-200',
  Umum:  'bg-gray-100 text-gray-700 border-gray-200',
}

const UNIT_DOT = {
  KB:    'bg-pink-500',
  TK:    'bg-purple-500',
  SD:    'bg-blue-500',
  SMP:   'bg-green-500',
  SMA:   'bg-primary-500',
  Umum:  'bg-gray-400',
}

// ── Lightbox ──
function Lightbox({ items, startIndex, onClose }) {
  const [idx, setIdx] = useState(startIndex)
  const item = items[idx]

  const prev = () => setIdx(i => (i - 1 + items.length) % items.length)
  const next = () => setIdx(i => (i + 1) % items.length)

  useEffect(() => {
    const handler = (e) => {
      if (e.key === 'ArrowLeft')  prev()
      if (e.key === 'ArrowRight') next()
      if (e.key === 'Escape')     onClose()
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [idx])

  if (!item) return null

  return (
    <div
      className="fixed inset-0 z-50 bg-black/95 backdrop-blur-sm flex items-center justify-center"
      onClick={onClose}
    >
      {/* Close */}
      <button
        onClick={onClose}
        className="absolute top-5 right-5 w-11 h-11 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center text-white transition-all z-20"
      >
        <X className="w-5 h-5" />
      </button>

      {/* Counter */}
      <div className="absolute top-5 left-1/2 -translate-x-1/2 bg-black/50 text-white/70 text-sm px-4 py-1.5 rounded-full z-20">
        {idx + 1} / {items.length}
      </div>

      {/* Prev */}
      <button
        onClick={(e) => { e.stopPropagation(); prev() }}
        className="absolute left-4 top-1/2 -translate-y-1/2 w-12 h-12 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center text-white transition-all z-20 hover:scale-110"
      >
        <ChevronLeft className="w-6 h-6" />
      </button>

      {/* Image */}
      <div
        className="w-full h-full flex flex-col items-center justify-center px-20 py-16 gap-4"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex-1 flex items-center justify-center min-h-0 w-full">
          <img
            key={item.id}
            src={`${API_URL}/uploads/${item.image_id}`}
            alt={item.title}
            className="max-h-full max-w-full object-contain rounded-2xl shadow-2xl"
            style={{ maxHeight: 'calc(100vh - 200px)' }}
          />
        </div>

        {/* Caption */}
        <div className="text-center flex-shrink-0 pb-2">
          <div className="flex items-center justify-center gap-2 mb-1">
            <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${UNIT_COLORS[item.unit] || UNIT_COLORS.Umum}`}>
              {item.unit}
            </span>
          </div>
          <h3 className="text-white font-bold text-lg leading-snug">{item.title}</h3>
          {item.description && <p className="text-white/50 text-sm mt-1 max-w-lg mx-auto">{item.description}</p>}
        </div>
      </div>

      {/* Next */}
      <button
        onClick={(e) => { e.stopPropagation(); next() }}
        className="absolute right-4 top-1/2 -translate-y-1/2 w-12 h-12 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center text-white transition-all z-20 hover:scale-110"
      >
        <ChevronRight className="w-6 h-6" />
      </button>
    </div>
  )
}

// ── Main Page ──
export default function GalleryPage() {
  const [settings, setSettings]     = useState(null)
  const [allItems, setAllItems]      = useState([])
  const [loading, setLoading]        = useState(true)
  const [activeUnit, setActiveUnit]  = useState('Semua')
  const [search, setSearch]          = useState('')
  const [lightbox, setLightbox]      = useState(null) // { items, index }

  useEffect(() => {
    const fetchData = async () => {
      const [cfg, galData] = await Promise.all([
        supabase.from('landing_settings').select('*').single(),
        supabase.from('galleries').select('*').order('sort_order').order('created_at', { ascending: false }),
      ])
      if (cfg.data)  setSettings(cfg.data)
      if (galData.data) setAllItems(galData.data)
      setLoading(false)
    }
    fetchData()
  }, [])

  const filtered = allItems.filter(item => {
    const matchUnit   = activeUnit === 'Semua' || item.unit === activeUnit
    const matchSearch = !search.trim() || item.title?.toLowerCase().includes(search.toLowerCase())
    return matchUnit && matchSearch
  })

  const unitCounts = UNITS.reduce((acc, u) => {
    acc[u] = u === 'Semua' ? allItems.length : allItems.filter(i => i.unit === u).length
    return acc
  }, {})

  const openLightbox = (index) => setLightbox({ items: filtered, index })

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar settings={settings} />

      {/* Page Header */}
      <div className="pt-28 pb-14" style={getPageHeaderBg(settings, 'gallery').style}>
        <div className="w-full px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 text-white/50 text-sm mb-3">
            <Link to="/" className="hover:text-white transition-colors">Beranda</Link>
            <ChevronRight className="w-4 h-4" />
            <span className="text-white">Galeri</span>
          </div>
          <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">Galeri Kegiatan</h1>
          <p className="text-white/60 mb-8">Dokumentasi momen dan kegiatan Al-Izhar Pondok Labu</p>

          {/* Stats */}
          <div className="flex flex-wrap gap-6">
            {[
              { label: 'Total Foto',  value: allItems.length },
              { label: 'Unit',        value: UNITS.filter(u => u !== 'Semua' && unitCounts[u] > 0).length },
              { label: 'Foto Pilihan', value: allItems.filter(i => i.is_featured).length },
            ].map(s => (
              <div key={s.label} className="flex items-center gap-3">
                <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center">
                  <Images className="w-5 h-5 text-white/70" />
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

      {/* Main Content */}
      <div className="w-full px-4 sm:px-6 lg:px-8 py-10">

        {/* Search + Filter */}
        <div className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm mb-6">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Cari foto..."
                className="input-field pl-10"
              />
            </div>
            <div className="flex gap-2 flex-wrap">
              {UNITS.map(u => (
                <button
                  key={u}
                  onClick={() => setActiveUnit(u)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all whitespace-nowrap flex items-center gap-1.5 ${
                    activeUnit === u
                      ? 'bg-primary-500 text-white shadow-md'
                      : 'bg-gray-100 text-gray-600 hover:bg-primary-50 hover:text-primary-600'
                  }`}
                >
                  {u !== 'Semua' && (
                    <span className={`w-2 h-2 rounded-full flex-shrink-0 ${UNIT_DOT[u] || 'bg-gray-400'}`} />
                  )}
                  {u}
                  {unitCounts[u] > 0 && (
                    <span className={`ml-0.5 px-1.5 py-0.5 rounded-full text-xs ${activeUnit === u ? 'bg-white/20' : 'bg-gray-200'}`}>
                      {unitCounts[u]}
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Gallery Grid */}
        {loading ? (
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-10 w-10 border-4 border-primary-500 border-t-transparent" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-24">
            <Images className="w-16 h-16 text-gray-200 mx-auto mb-4" />
            <p className="text-gray-400 font-medium text-lg">Tidak ada foto ditemukan</p>
            {(search || activeUnit !== 'Semua') && (
              <button
                onClick={() => { setSearch(''); setActiveUnit('Semua') }}
                className="text-primary-500 text-sm mt-2 hover:text-primary-600"
              >
                Reset filter
              </button>
            )}
          </div>
        ) : (
          <>
            <p className="text-sm text-gray-400 mb-5">{filtered.length} foto ditemukan</p>

            {/* Featured first (besar) + sisanya masonry */}
            <div className="columns-2 sm:columns-3 lg:columns-4 gap-3 space-y-3">
              {filtered.map((item, i) => (
                <div
                  key={item.id}
                  className="break-inside-avoid group relative overflow-hidden rounded-2xl cursor-pointer bg-gray-100"
                  onClick={() => openLightbox(i)}
                >
                  <img
                    src={`${API_URL}/uploads/${item.image_id}`}
                    alt={item.title}
                    className="w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    loading="lazy"
                  />
                  {/* Overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent opacity-0 group-hover:opacity-100 transition-all duration-300">
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="w-10 h-10 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center transform scale-75 group-hover:scale-100 transition-transform duration-300">
                        <ZoomIn className="w-5 h-5 text-white" />
                      </div>
                    </div>
                    <div className="absolute bottom-0 left-0 right-0 p-3">
                      <p className="text-white font-semibold text-xs line-clamp-1 leading-snug">{item.title}</p>
                      <div className="flex items-center gap-1.5 mt-1">
                        <span className={`w-2 h-2 rounded-full flex-shrink-0 ${UNIT_DOT[item.unit] || 'bg-gray-400'}`} />
                        <span className="text-white/70 text-xs">{item.unit}</span>
                      </div>
                    </div>
                  </div>

                  {/* Featured badge */}
                  {item.is_featured && (
                    <div className="absolute top-2 left-2 px-2 py-0.5 bg-yellow-400 text-yellow-900 text-xs font-bold rounded-full">
                      ★ Pilihan
                    </div>
                  )}
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      <Footer settings={settings} />

      {lightbox && (
        <Lightbox
          items={lightbox.items}
          startIndex={lightbox.index}
          onClose={() => setLightbox(null)}
        />
      )}
    </div>
  )
}
