import { useState, useRef } from 'react'
import { Mic, Play, Clock, User, ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import VideoModal from '../shared/VideoModal'
import { getThumbnailUrl } from '../../lib/videoUtils'

const API_URL = import.meta.env.VITE_API_URL

function getThumb(podcast) {
  if (podcast.video_url) {
    const yt = getThumbnailUrl(podcast.video_url)
    if (yt) return yt
  }
  if (podcast.cover_image_id) return `${API_URL}/uploads/${podcast.cover_image_id}`
  return null
}

// ── Featured card besar ────────────────────────────────────────────────────
function FeaturedCard({ podcast, onClick }) {
  const thumb = getThumb(podcast)
  return (
    <div onClick={() => onClick(podcast)}
      className="group cursor-pointer bg-white rounded-2xl border border-gray-100 hover:shadow-lg hover:border-purple-200 transition-all duration-300 flex flex-col sm:flex-row overflow-hidden h-full">
      <div className="relative sm:w-48 h-44 sm:h-auto bg-gradient-to-br from-purple-400 to-purple-700 flex-shrink-0 overflow-hidden">
        {thumb
          ? <img src={thumb} alt={podcast.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
          : <div className="w-full h-full flex items-center justify-center"><Mic className="w-12 h-12 text-white/40" /></div>
        }
        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/30">
          <div className="w-14 h-14 bg-white rounded-full flex items-center justify-center shadow-lg">
            <Play className="w-6 h-6 text-purple-600 ml-0.5" />
          </div>
        </div>
      </div>
      <div className="flex-1 p-5 flex flex-col justify-between">
        <div>
          <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-purple-100 text-purple-700 text-xs font-semibold rounded-full mb-2">
            <Mic className="w-3 h-3" /> Featured
          </span>
          <h3 className="font-bold text-dark-800 text-base leading-snug mb-1 group-hover:text-purple-600 transition-colors line-clamp-2">
            {podcast.title}
          </h3>
          {podcast.description && <p className="text-gray-500 text-xs line-clamp-2">{podcast.description}</p>}
        </div>
        <div className="flex items-center gap-3 mt-3 text-xs text-gray-400">
          {podcast.host     && <span className="flex items-center gap-1"><User className="w-3 h-3" />{podcast.host}</span>}
          {podcast.duration && <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{podcast.duration}</span>}
        </div>
      </div>
    </div>
  )
}

// ── Kartu kecil ─────────────────────────────────────────────────────────────
function PodcastCard({ podcast, onClick }) {
  const thumb = getThumb(podcast)
  return (
    <div onClick={() => onClick(podcast)}
      className="group cursor-pointer bg-white rounded-2xl border border-gray-100 hover:shadow-md hover:border-purple-200 transition-all duration-300 p-4 flex gap-3 h-full">
      <div className="relative w-16 h-16 rounded-xl overflow-hidden bg-gradient-to-br from-purple-400 to-purple-600 flex-shrink-0 flex items-center justify-center">
        {thumb ? <img src={thumb} alt="" className="w-full h-full object-cover" /> : <Mic className="w-7 h-7 text-white/60" />}
        <div className="absolute inset-0 bg-black/30 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
          <div className="w-7 h-7 bg-white rounded-full flex items-center justify-center">
            <Play className="w-3.5 h-3.5 text-purple-600 ml-0.5" />
          </div>
        </div>
      </div>
      <div className="flex-1 min-w-0">
        <h3 className="font-semibold text-dark-800 text-sm line-clamp-2 group-hover:text-purple-600 transition-colors leading-snug mb-1">
          {podcast.title}
        </h3>
        <div className="flex items-center gap-2 text-xs text-gray-400">
          {podcast.host     && <span className="flex items-center gap-1 truncate"><User className="w-3 h-3 flex-shrink-0" />{podcast.host}</span>}
          {podcast.duration && <span className="flex items-center gap-1 flex-shrink-0"><Clock className="w-3 h-3" />{podcast.duration}</span>}
        </div>
      </div>
    </div>
  )
}

// ── Mobile swipe carousel (semua podcast) ────────────────────────────────
function MobileCarousel({ items, onClick }) {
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
          {items.map(p => (
            <div key={p.id} className="w-full flex-shrink-0 px-1">
              <FeaturedCard podcast={p} onClick={onClick} />
            </div>
          ))}
        </div>
      </div>
      {items.length > 1 && (
        <div className="flex items-center justify-center gap-3 mt-5">
          <button onClick={prev} disabled={cur === 0}
            className="w-8 h-8 rounded-full border border-gray-200 flex items-center justify-center text-gray-500 hover:border-purple-400 hover:text-purple-500 disabled:opacity-30 transition-all">
            <ChevronLeft className="w-4 h-4" />
          </button>
          <div className="flex gap-1.5">
            {items.map((_, i) => (
              <button key={i} onClick={() => setCur(i)}
                className={`h-2 rounded-full transition-all duration-300 ${i === cur ? 'bg-purple-500 w-5' : 'bg-gray-300 w-2'}`} />
            ))}
          </div>
          <button onClick={next} disabled={cur === items.length - 1}
            className="w-8 h-8 rounded-full border border-gray-200 flex items-center justify-center text-gray-500 hover:border-purple-400 hover:text-purple-500 disabled:opacity-30 transition-all">
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  )
}

// ── Desktop: featured kiri + list kanan, dengan carousel jika >4 ─────────
function DesktopLayout({ items, onClick }) {
  const featured = items[0]
  const rest     = items.slice(1)
  const perPage  = 3
  const pages    = Math.max(1, Math.ceil(rest.length / perPage))
  const [page, setPage] = useState(0)
  const visible  = rest.slice(page * perPage, page * perPage + perPage)

  return (
    <div>
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
        {/* Featured */}
        <div className="lg:col-span-3">
          <FeaturedCard podcast={featured} onClick={onClick} />
        </div>
        {/* List */}
        <div className="lg:col-span-2 flex flex-col gap-3">
          {visible.map(p => <PodcastCard key={p.id} podcast={p} onClick={onClick} />)}
        </div>
      </div>
      {pages > 1 && (
        <div className="flex items-center justify-center gap-4 mt-8">
          <button onClick={() => setPage(p => Math.max(0, p - 1))} disabled={page === 0}
            className="w-10 h-10 rounded-full border-2 border-gray-200 flex items-center justify-center text-gray-500 hover:border-purple-500 hover:text-purple-500 disabled:opacity-30 transition-all">
            <ChevronLeft className="w-5 h-5" />
          </button>
          <div className="flex gap-2">
            {Array.from({ length: pages }).map((_, i) => (
              <button key={i} onClick={() => setPage(i)}
                className={`h-2.5 rounded-full transition-all duration-300 ${i === page ? 'bg-purple-500 w-6' : 'bg-gray-300 w-2.5'}`} />
            ))}
          </div>
          <button onClick={() => setPage(p => Math.min(pages - 1, p + 1))} disabled={page === pages - 1}
            className="w-10 h-10 rounded-full border-2 border-gray-200 flex items-center justify-center text-gray-500 hover:border-purple-500 hover:text-purple-500 disabled:opacity-30 transition-all">
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      )}
    </div>
  )
}

// ── Main export ────────────────────────────────────────────────────────────
export default function PodcastSection({ podcasts, settings }) {
  const [selected, setSelected] = useState(null)
  if (!podcasts?.length) return null

  const bgImageId = settings?.podcast_bg_image_id
  const sectionStyle = bgImageId
    ? {
        backgroundImage: `linear-gradient(135deg, rgba(255,255,255,0.97) 0%, rgba(255,255,255,0.93) 100%), url(${API_URL}/uploads/${bgImageId})`,
        backgroundSize: 'cover', backgroundPosition: 'center',
      }
    : {}

  return (
    <section id="podcast" className="py-20 bg-white" style={sectionStyle}>
      <div className="w-full px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-10 gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-purple-100 text-purple-700 text-xs font-semibold rounded-full mb-3">
              <Mic className="w-3 h-3" /> Video &amp; Podcast
            </span>
            <h2 className="text-3xl md:text-4xl font-bold text-dark-800">Podcast Alumni</h2>
            <p className="text-gray-500 mt-2">Tonton cerita dan insight dari alumni Al-Izhar</p>
          </div>
          <Link to="/podcast" className="flex-shrink-0 flex items-center gap-2 text-purple-500 font-semibold text-sm hover:text-purple-600 transition-colors">
            Lihat Semua <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Mobile carousel */}
        <div className="sm:hidden">
          <MobileCarousel items={podcasts} onClick={setSelected} />
        </div>
        {/* Desktop layout */}
        <div className="hidden sm:block">
          {podcasts.length === 1
            ? <div className="max-w-2xl mx-auto"><FeaturedCard podcast={podcasts[0]} onClick={setSelected} /></div>
            : <DesktopLayout items={podcasts} onClick={setSelected} />
          }
        </div>

        <div className="text-center mt-10">
          <Link to="/podcast"
            className="inline-flex items-center gap-2 border-2 border-purple-500 text-purple-500 hover:bg-purple-500 hover:text-white font-semibold px-8 py-3 rounded-xl transition-all duration-200 active:scale-95">
            <Mic className="w-4 h-4" /> Lihat Semua Episode
          </Link>
        </div>
      </div>

      {selected && <VideoModal podcast={selected} onClose={() => setSelected(null)} />}
    </section>
  )
}
