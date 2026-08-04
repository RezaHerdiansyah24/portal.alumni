import { useState, useRef, useEffect, useCallback } from 'react'
import { ChevronLeft, ChevronRight, Quote, X, Briefcase, GraduationCap } from 'lucide-react'

const API_URL = import.meta.env.VITE_API_URL

const UNIT_COLORS = {
  KB:  'bg-pink-100 text-pink-700',
  TK:  'bg-purple-100 text-purple-700',
  SD:  'bg-blue-100 text-blue-700',
  SMP: 'bg-green-100 text-green-700',
  SMA: 'bg-primary-100 text-primary-700',
}

const BG_COLORS = ['bg-primary-500', 'bg-blue-500', 'bg-green-500', 'bg-purple-500', 'bg-pink-500']

function Avatar({ p, size = 'md' }) {
  const avatarUrl = p?.avatar_url ? `${API_URL}/uploads/${p.avatar_url}` : null
  const initials = p?.full_name?.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase() || '?'
  const bg = BG_COLORS[(initials.charCodeAt(0) || 0) % BG_COLORS.length]
  const sz = size === 'lg' ? 'w-14 h-14' : 'w-10 h-10'
  const txt = size === 'lg' ? 'text-base' : 'text-sm'
  return (
    <div className={`${sz} rounded-full overflow-hidden flex-shrink-0 flex items-center justify-center ${bg}`}>
      {avatarUrl
        ? <img src={avatarUrl} alt="" className="w-full h-full object-cover" />
        : <span className={`text-white font-bold ${txt}`}>{initials}</span>
      }
    </div>
  )
}

/* ── Card yang bisa diklik ── */
function TestiCard({ item, onClick }) {
  const p = item.profiles
  return (
    <div
      onClick={onClick}
      className="card p-6 h-full flex flex-col cursor-pointer hover:shadow-lg hover:-translate-y-1 transition-all duration-200 select-none"
    >
      <Quote className="w-7 h-7 text-primary-200 mb-3 flex-shrink-0" />
      <p className="text-gray-600 text-sm leading-relaxed flex-1 line-clamp-4 mb-4">
        {item.content}
      </p>
      <div className="flex items-center gap-3 pt-4 border-t border-gray-50">
        <Avatar p={p} />
        <div className="flex-1 min-w-0">
          <p className="font-semibold text-dark-800 text-sm truncate">{p?.full_name || 'Alumni'}</p>
          <p className="text-gray-400 text-xs truncate">
            {p?.current_job && p?.current_company
              ? `${p.current_job} · ${p.current_company}`
              : p?.current_company || (p?.graduation_year ? `Angkatan ${p.graduation_year}` : 'Alumni')}
          </p>
        </div>
        {p?.units?.length > 0 && (
          <div className="flex gap-1 flex-shrink-0">
            {p.units.slice(0, 2).map(u => (
              <span key={u} className={`px-1.5 py-0.5 rounded text-xs font-semibold ${UNIT_COLORS[u] || 'bg-gray-100 text-gray-600'}`}>{u}</span>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

/* ── Modal detail ── */
function DetailModal({ item, onClose }) {
  const p = item.profiles
  // close on backdrop click & Escape key
  useEffect(() => {
    const handler = (e) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [onClose])

  return (
    <div
      style={{ padding: "0 10px"}}
      className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center p-0 sm:p-6"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-t-3xl sm:rounded-2xl shadow-2xl w-full sm:max-w-lg"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <Avatar p={p} size="lg" />
            <div>
              <p className="font-bold text-dark-800">{p?.full_name || 'Alumni'}</p>
              <p className="text-gray-400 text-xs mt-0.5">
                {p?.current_job && p?.current_company
                  ? `${p.current_job} di ${p.current_company}`
                  : p?.current_company || (p?.graduation_year ? `Angkatan ${p.graduation_year}` : 'Alumni')}
              </p>
              {p?.units?.length > 0 && (
                <div className="flex gap-1 mt-1.5 flex-wrap">
                  {p.units.map(u => (
                    <span key={u} className={`px-1.5 py-0.5 rounded text-xs font-semibold ${UNIT_COLORS[u] || 'bg-gray-100 text-gray-600'}`}>{u}</span>
                  ))}
                </div>
              )}
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-colors flex-shrink-0"
          >
            <X className="w-4 h-4 text-gray-500" />
          </button>
        </div>

        {/* Body */}
        <div className="px-6 py-6">
          <Quote className="w-8 h-8 text-primary-200 mb-3" />
          <p className="text-gray-700 text-sm leading-relaxed">{item.content}</p>
        </div>

        {/* Footer meta */}
        {(p?.current_job || p?.graduation_year) && (
          <div className="px-6 pb-6 flex flex-wrap gap-3">
            {p?.current_job && (
              <span className="flex items-center gap-1.5 text-xs text-gray-500 bg-gray-50 px-3 py-1.5 rounded-full">
                <Briefcase className="w-3.5 h-3.5" /> {p.current_job}
              </span>
            )}
            {p?.graduation_year && (
              <span className="flex items-center gap-1.5 text-xs text-gray-500 bg-gray-50 px-3 py-1.5 rounded-full">
                <GraduationCap className="w-3.5 h-3.5" /> Angkatan {p.graduation_year}
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

/* ── Carousel hook ── */
function useCarousel(total, perSlide) {
  const [idx, setIdx] = useState(0)
  const pages = Math.ceil(total / perSlide)
  const prev = () => setIdx(i => Math.max(0, i - 1))
  const next = () => setIdx(i => Math.min(pages - 1, i + 1))
  const go   = (i) => setIdx(i)
  return { idx, pages, prev, next, go }
}

/* ── Mobile swipe carousel ── */
function MobileCarousel({ items, onCardClick }) {
  const [current, setCurrent] = useState(0)
  const startX = useRef(null)

  const onTouchStart = (e) => { startX.current = e.touches[0].clientX }
  const onTouchEnd   = (e) => {
    if (startX.current === null) return
    const diff = startX.current - e.changedTouches[0].clientX
    if (Math.abs(diff) > 40) {
      if (diff > 0) setCurrent(c => Math.min(items.length - 1, c + 1))
      else          setCurrent(c => Math.max(0, c - 1))
    }
    startX.current = null
  }

  return (
    <div>
      <div
        className="overflow-hidden"
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
      >
        <div
          className="flex transition-transform duration-300 ease-in-out"
          style={{ transform: `translateX(-${current * 100}%)` }}
        >
          {items.map(item => (
            <div key={item.id} className="w-full flex-shrink-0 px-1">
              <TestiCard item={item} onClick={() => onCardClick(item)} />
            </div>
          ))}
        </div>
      </div>

      {/* Dots — only show when >1 */}
      {items.length > 1 && (
        <div className="flex items-center justify-center gap-2 mt-6">
          {items.map((_, i) => (
            <button
              key={i}
              onClick={() => setCurrent(i)}
              className={`h-2 rounded-full transition-all duration-300 ${
                i === current ? 'bg-primary-500 w-6' : 'bg-gray-300 w-2'
              }`}
            />
          ))}
        </div>
      )}
    </div>
  )
}

/* ── Desktop grid / carousel ── */
function DesktopCarousel({ items, onCardClick }) {
  const perPage = 3
  const { idx, pages, prev, next, go } = useCarousel(items.length, perPage)
  const visible = items.slice(idx * perPage, idx * perPage + perPage)
  const count = visible.length

  // Center ketika item tidak memenuhi grid penuh
  const gridClass =
    count === 1 ? 'flex justify-center' :
    count === 2 ? 'flex justify-center gap-6' :
    'grid grid-cols-3 gap-6'

  const cardClass =
    count <= 2 ? 'w-full max-w-sm' : ''

  return (
    <div>
      <div className={gridClass}>
        {visible.map(item => (
          <div key={item.id} className={cardClass}>
            <TestiCard item={item} onClick={() => onCardClick(item)} />
          </div>
        ))}
      </div>

      {pages > 1 && (
        <div className="flex items-center justify-center gap-4 mt-10">
          <button onClick={prev} disabled={idx === 0}
            className="w-10 h-10 rounded-full border-2 border-gray-200 flex items-center justify-center text-gray-500 hover:border-primary-500 hover:text-primary-500 disabled:opacity-30 transition-all">
            <ChevronLeft className="w-5 h-5" />
          </button>
          <div className="flex gap-2">
            {Array.from({ length: pages }).map((_, i) => (
              <button key={i} onClick={() => go(i)}
                className={`h-2.5 rounded-full transition-all duration-300 ${i === idx ? 'bg-primary-500 w-6' : 'bg-gray-300 w-2.5'}`} />
            ))}
          </div>
          <button onClick={next} disabled={idx === pages - 1}
            className="w-10 h-10 rounded-full border-2 border-gray-200 flex items-center justify-center text-gray-500 hover:border-primary-500 hover:text-primary-500 disabled:opacity-30 transition-all">
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      )}
    </div>
  )
}

/* ── Main export ── */
export default function TestimonialSection({ testimonials, settings }) {
  const [selected, setSelected] = useState(null)
  if (!testimonials?.length) return null

  const bgImageId = settings?.testimonial_bg_image_id
  const sectionStyle = bgImageId
    ? {
        backgroundImage: `linear-gradient(135deg, rgba(249,250,251,0.96) 0%, rgba(243,244,246,0.92) 100%), url(${API_URL}/uploads/${bgImageId})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }
    : {}

  return (
    <section id="testimonial" className="py-20 bg-gray-50" style={sectionStyle}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Heading */}
        <div className="text-center mb-12">
          <span className="badge bg-primary-100 text-primary-700 mb-4">Testimonial</span>
          <h2 className="section-title">Apa Kata Para Alumni?</h2>
          <p className="section-subtitle">Cerita nyata dari alumni Al-Izhar Pondok Labu</p>
        </div>

        {/* Mobile (< md): swipe carousel */}
        <div className="md:hidden">
          <MobileCarousel items={testimonials} onCardClick={setSelected} />
        </div>

        {/* Desktop (≥ md): grid or paginated carousel */}
        <div className="hidden md:block">
          <DesktopCarousel items={testimonials} onCardClick={setSelected} />
        </div>
      </div>

      {/* Detail Modal */}
      {selected && (
        <DetailModal item={selected} onClose={() => setSelected(null)} />
      )}
    </section>
  )
}
