import { useState, useRef } from 'react'
import { Calendar, ArrowRight, Newspaper, Clock, ChevronLeft, ChevronRight } from 'lucide-react'
import { Link } from 'react-router-dom'

const API_URL = import.meta.env.VITE_API_URL

function timeStr(dateStr) {
  return new Date(dateStr).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })
}

// ── Kartu berita biasa ─────────────────────────────────────────────────────
function NewsCard({ item }) {
  const imageUrl = item.image_id ? `${API_URL}/uploads/${item.image_id}` : null
  return (
    <div className="bg-white rounded-2xl overflow-hidden border border-gray-100 hover:shadow-md transition-all duration-300 group cursor-pointer flex flex-col h-full">
      <div className="relative h-44 bg-gradient-to-br from-gray-100 to-gray-200 overflow-hidden flex-shrink-0">
        {imageUrl
          ? <img src={imageUrl} alt={item.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
          : <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary-50 to-primary-100"><Newspaper className="w-12 h-12 text-primary-200" /></div>
        }
        <div className="absolute top-3 left-3">
          <span className="px-2.5 py-1 bg-primary-500 text-white text-xs font-semibold rounded-full shadow">
            {item.category || 'Berita'}
          </span>
        </div>
      </div>
      <div className="p-4 flex flex-col flex-1">
        <div className="flex items-center gap-1.5 text-xs text-gray-400 mb-2">
          <Clock className="w-3 h-3" />{timeStr(item.created_at)}
        </div>
        <h3 className="font-semibold text-dark-800 text-sm leading-snug mb-2 line-clamp-2 group-hover:text-primary-500 transition-colors flex-1">
          {item.title}
        </h3>
        {item.excerpt && <p className="text-gray-500 text-xs line-clamp-2 mb-3">{item.excerpt}</p>}
        <span className="text-primary-500 font-medium text-xs flex items-center gap-1 group-hover:gap-2 transition-all">
          Baca selengkapnya <ArrowRight className="w-3 h-3" />
        </span>
      </div>
    </div>
  )
}

// ── Swipe carousel (mobile) ────────────────────────────────────────────────
function MobileCarousel({ items }) {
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
              <NewsCard item={item} />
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

// ── Desktop carousel (3 kolom per halaman) ────────────────────────────────
function DesktopCarousel({ items }) {
  const perPage = 3
  const pages   = Math.max(1, Math.ceil(items.length / perPage))
  const [page, setPage] = useState(0)
  const visible = items.slice(page * perPage, page * perPage + perPage)

  return (
    <div>
      <div className={`grid gap-5 ${
        visible.length === 1 ? 'grid-cols-1 max-w-sm mx-auto' :
        visible.length === 2 ? 'grid-cols-2 max-w-2xl mx-auto' :
        'grid-cols-3'
      }`}>
        {visible.map(item => <NewsCard key={item.id} item={item} />)}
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

// ── Featured card (berita utama, hanya di atas carousel) ──────────────────
function FeaturedBig({ item }) {
  const imageUrl = item.image_id ? `${API_URL}/uploads/${item.image_id}` : null
  return (
    <div className="bg-white rounded-2xl overflow-hidden border border-gray-100 hover:shadow-lg transition-all duration-300 group cursor-pointer flex flex-col sm:flex-row mb-8">
      <div className="relative sm:w-2/5 h-52 sm:h-auto bg-gray-100 overflow-hidden flex-shrink-0">
        {imageUrl
          ? <img src={imageUrl} alt={item.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
          : <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary-50 to-primary-100"><Newspaper className="w-16 h-16 text-primary-200" /></div>
        }
        <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
        <div className="absolute top-4 left-4">
          <span className="px-3 py-1 bg-primary-500 text-white text-xs font-semibold rounded-full">
            {item.category || 'Berita'}
          </span>
        </div>
      </div>
      <div className="p-5 sm:p-6 flex flex-col justify-between flex-1">
        <div>
          <div className="flex items-center gap-1.5 text-xs text-gray-400 mb-3">
            <Calendar className="w-3.5 h-3.5" />{timeStr(item.created_at)}
          </div>
          <h3 className="font-bold text-dark-800 text-lg leading-snug mb-2 group-hover:text-primary-500 transition-colors line-clamp-3">
            {item.title}
          </h3>
          {item.excerpt && <p className="text-gray-500 text-sm line-clamp-2">{item.excerpt}</p>}
        </div>
        <span className="mt-4 text-primary-500 font-semibold text-sm flex items-center gap-1 group-hover:gap-2 transition-all">
          Baca selengkapnya <ArrowRight className="w-4 h-4" />
        </span>
      </div>
    </div>
  )
}

// ── Main export ────────────────────────────────────────────────────────────
export default function NewsSection({ news, settings }) {
  if (!news?.length) return null

  const bgImageId = settings?.news_bg_image_id
  const sectionStyle = bgImageId
    ? {
        backgroundImage: `linear-gradient(135deg, rgba(255,255,255,0.97) 0%, rgba(255,255,255,0.93) 100%), url(${API_URL}/uploads/${bgImageId})`,
        backgroundSize: 'cover', backgroundPosition: 'center',
      }
    : {}

  const featured = news[0]
  const rest     = news.slice(1)

  return (
    <section id="berita" className="py-20 bg-white" style={sectionStyle}>
      <div className="w-full px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-4">
          <div>
            <span className="inline-flex items-center px-3 py-1 bg-primary-100 text-primary-700 text-xs font-semibold rounded-full mb-3">Terkini</span>
            <h2 className="text-3xl md:text-4xl font-bold text-dark-800">Berita &amp; Informasi</h2>
            <p className="text-gray-500 mt-2">Tetap update dengan berita terbaru dari Al-Izhar Pondok Labu</p>
          </div>
          <Link to="/berita" className="flex-shrink-0 flex items-center gap-2 text-primary-500 font-semibold text-sm hover:text-primary-600 transition-colors">
            Lihat Semua <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Berita utama (featured) */}
        {news.length >= 1 && <FeaturedBig item={featured} />}

        {/* Carousel berita lainnya */}
        {rest.length > 0 && (
          <>
            {/* Mobile */}
            <div className="sm:hidden">
              <MobileCarousel items={rest} />
            </div>
            {/* Desktop */}
            <div className="hidden sm:block">
              <DesktopCarousel items={rest} />
            </div>
          </>
        )}

        <div className="text-center mt-10">
          <Link to="/berita"
            className="inline-flex items-center gap-2 border-2 border-primary-500 text-primary-500 hover:bg-primary-500 hover:text-white font-semibold px-8 py-3 rounded-xl transition-all duration-200 active:scale-95">
            Lihat Semua Berita <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </section>
  )
}
