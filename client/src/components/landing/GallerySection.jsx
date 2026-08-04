import { useState, useRef } from 'react'
import { Link } from 'react-router-dom'
import { Images, ArrowRight, X, ChevronLeft, ChevronRight, ZoomIn } from 'lucide-react'

const API_URL = import.meta.env.VITE_API_URL

const UNIT_COLORS = {
  KB:   'bg-pink-100 text-pink-700 border-pink-200',
  TK:   'bg-purple-100 text-purple-700 border-purple-200',
  SD:   'bg-blue-100 text-blue-700 border-blue-200',
  SMP:  'bg-green-100 text-green-700 border-green-200',
  SMA:  'bg-primary-100 text-primary-700 border-primary-200',
  Umum: 'bg-gray-100 text-gray-700 border-gray-200',
}

// ── Lightbox ──────────────────────────────────────────────────────────────
function LightboxModal({ items, startIndex, onClose }) {
  const [idx, setIdx] = useState(startIndex)
  const item = items[idx]

  const prev = () => setIdx(i => (i - 1 + items.length) % items.length)
  const next = () => setIdx(i => (i + 1) % items.length)

  const handleKey = (e) => {
    if (e.key === 'ArrowLeft') prev()
    if (e.key === 'ArrowRight') next()
    if (e.key === 'Escape') onClose()
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose} onKeyDown={handleKey} tabIndex={0}>
      <button onClick={onClose}
        className="absolute top-4 right-4 w-10 h-10 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center text-white transition-colors z-10">
        <X className="w-5 h-5" />
      </button>
      <button onClick={e => { e.stopPropagation(); prev() }}
        className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center text-white transition-colors z-10">
        <ChevronLeft className="w-5 h-5" />
      </button>
      <div className="max-w-4xl w-full mx-12 flex flex-col items-center gap-4" onClick={e => e.stopPropagation()}>
        <div className="relative w-full rounded-2xl overflow-hidden bg-black/50 max-h-[70vh] flex items-center justify-center">
          <img src={`${API_URL}/uploads/${item.image_id}`} alt={item.title}
            className="max-h-[70vh] max-w-full object-contain" />
        </div>
        <div className="text-center">
          <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-semibold border mb-1 ${UNIT_COLORS[item.unit] || UNIT_COLORS.Umum}`}>
            {item.unit}
          </span>
          <h3 className="text-white font-bold text-lg">{item.title}</h3>
          {item.description && <p className="text-white/60 text-sm mt-1">{item.description}</p>}
          <p className="text-white/40 text-xs mt-2">{idx + 1} / {items.length}</p>
        </div>
      </div>
      <button onClick={e => { e.stopPropagation(); next() }}
        className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center text-white transition-colors z-10">
        <ChevronRight className="w-5 h-5" />
      </button>
    </div>
  )
}

// ── Foto card ────────────────────────────────────────────────────────────
function PhotoCard({ item, onOpen }) {
  return (
    <div onClick={onOpen}
      className="group relative overflow-hidden rounded-2xl cursor-pointer bg-gray-100 aspect-square">
      <img src={`${API_URL}/uploads/${item.image_id}`} alt={item.title}
        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" loading="lazy" />
      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/0 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300">
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-9 h-9 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center transform scale-75 group-hover:scale-100 transition-transform duration-300">
            <ZoomIn className="w-4 h-4 text-white" />
          </div>
        </div>
        <div className="absolute bottom-0 left-0 right-0 p-3">
          <p className="text-white font-semibold text-xs line-clamp-1">{item.title}</p>
          <span className={`inline-block mt-0.5 px-1.5 py-0.5 rounded-full text-xs font-semibold border ${UNIT_COLORS[item.unit] || UNIT_COLORS.Umum}`}>
            {item.unit}
          </span>
        </div>
      </div>
      {item.is_featured && (
        <div className="absolute top-2 left-2 px-1.5 py-0.5 bg-yellow-400 text-yellow-900 text-xs font-bold rounded-full">★</div>
      )}
    </div>
  )
}

// ── Mobile swipe carousel ────────────────────────────────────────────────
function MobileCarousel({ items, onOpen }) {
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
          {items.map((item, i) => (
            <div key={item.id} className="w-full flex-shrink-0 px-1">
              <PhotoCard item={item} onOpen={() => onOpen(i)} />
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

// ── Desktop grid carousel (4 kolom × 2 baris = 8 per halaman) ────────────
function DesktopGrid({ items, onOpen }) {
  const perPage = 8
  const pages   = Math.max(1, Math.ceil(items.length / perPage))
  const [page, setPage] = useState(0)
  const visible = items.slice(page * perPage, page * perPage + perPage)

  return (
    <div>
      <div className="grid grid-cols-4 gap-3">
        {visible.map((item, i) => (
          <PhotoCard key={item.id} item={item} onOpen={() => onOpen(page * perPage + i)} />
        ))}
      </div>
      {pages > 1 && (
        <div className="flex items-center justify-center gap-4 mt-8">
          <button onClick={() => setPage(p => Math.max(0, p - 1))} disabled={page === 0}
            className="w-10 h-10 rounded-full border-2 border-gray-200 flex items-center justify-center text-gray-500 hover:border-primary-500 hover:text-primary-500 disabled:opacity-30 transition-all">
            <ChevronLeft className="w-5 h-5" />
          </button>
          <div className="flex gap-2">
            {Array.from({ length: pages }).map((_, i) => (
              <button key={i} onClick={() => setPage(i)}
                className={`h-2.5 rounded-full transition-all duration-300 ${i === page ? 'bg-primary-500 w-6' : 'bg-gray-300 w-2.5'}`} />
            ))}
          </div>
          <button onClick={() => setPage(p => Math.min(pages - 1, p + 1))} disabled={page === pages - 1}
            className="w-10 h-10 rounded-full border-2 border-gray-200 flex items-center justify-center text-gray-500 hover:border-primary-500 hover:text-primary-500 disabled:opacity-30 transition-all">
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      )}
    </div>
  )
}

// ── Main export ────────────────────────────────────────────────────────────
export default function GallerySection({ galleries = [], settings }) {
  const [lightbox, setLightbox] = useState(null)
  if (galleries.length === 0) return null

  return (
    <section id="galeri" className="py-20 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-10">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <div className="w-8 h-8 bg-primary-100 rounded-lg flex items-center justify-center">
                <Images className="w-4 h-4 text-primary-600" />
              </div>
              <span className="badge bg-primary-100 text-primary-700 text-xs font-semibold">Galeri</span>
            </div>
            <h2 className="text-3xl md:text-4xl font-bold text-dark-800 leading-tight">Momen &amp; Kegiatan</h2>
            <p className="text-gray-500 mt-2 text-base">Dokumentasi kegiatan dan kenangan dari seluruh unit Al-Izhar</p>
          </div>
          <Link to="/galeri"
            className="flex items-center gap-2 text-primary-600 font-semibold text-sm hover:text-primary-700 group self-start sm:self-auto whitespace-nowrap">
            Lihat Semua <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        {/* Mobile carousel */}
        <div className="sm:hidden">
          <MobileCarousel items={galleries} onOpen={setLightbox} />
        </div>

        {/* Tablet: 3 kolom */}
        <div className="hidden sm:grid lg:hidden grid-cols-3 gap-3">
          {galleries.slice(0, 6).map((item, i) => (
            <PhotoCard key={item.id} item={item} onOpen={() => setLightbox(i)} />
          ))}
        </div>

        {/* Desktop: 4-kolom carousel */}
        <div className="hidden lg:block">
          <DesktopGrid items={galleries} onOpen={setLightbox} />
        </div>

        <div className="text-center mt-10">
          <Link to="/galeri" className="btn-primary inline-flex items-center gap-2">
            Lihat Semua Foto <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>

      {lightbox !== null && (
        <LightboxModal items={galleries} startIndex={lightbox} onClose={() => setLightbox(null)} />
      )}
    </section>
  )
}
