import { useState, useRef, useEffect } from 'react'
import {
  Building2, MapPin, Globe, MessageCircle, Tag, Users, Star,
  ChevronLeft, ChevronRight, X,
  Mail, Calendar, Package, Trophy, ExternalLink
} from 'lucide-react'
import { Link } from 'react-router-dom'

const API_URL = import.meta.env.VITE_API_URL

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

// ─── Business Card ───────────────────────────────────────────────────────────
function BusinessCard({ biz, onClick }) {
  const catColor = CATEGORY_COLORS[biz.category] || 'bg-gray-100 text-gray-600'
  const coverSrc = biz.cover_image_id ? `${API_URL}/uploads/${biz.cover_image_id}` : null
  const logoSrc  = biz.logo_id        ? `${API_URL}/uploads/${biz.logo_id}`        : null

  const waLink = biz.whatsapp
    ? `https://wa.me/${biz.whatsapp.replace(/\D/g, '')}`
    : biz.phone
      ? `https://wa.me/${biz.phone.replace(/\D/g, '')}`
      : null

  return (
    <div
      onClick={onClick}
      className="bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300 overflow-hidden flex flex-col cursor-pointer select-none h-full"
    >
      {/* Cover */}
      <div className="h-44 bg-gradient-to-br from-primary-100 to-primary-200 relative flex-shrink-0">
        {coverSrc ? (
          <img src={coverSrc} alt={biz.name} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <Building2 className="w-12 h-12 text-primary-300" />
          </div>
        )}
        {/* Gradient overlay bottom */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent" />

        {logoSrc && (
          <div className="absolute bottom-3 left-3 w-11 h-11 rounded-xl border-2 border-white shadow-md overflow-hidden bg-white z-10">
            <img src={logoSrc} alt="" className="w-full h-full object-cover" />
          </div>
        )}
        {biz.is_featured && (
          <div className="absolute top-3 right-3 flex items-center gap-1 bg-yellow-400 text-yellow-900 text-xs font-bold px-2 py-1 rounded-full shadow z-10">
            <Star className="w-3 h-3" /> Featured
          </div>
        )}
      </div>

      {/* Body */}
      <div className="p-4 flex flex-col flex-1">
        <div className="flex items-start gap-2 mb-1.5">
          <div className="flex-1 min-w-0">
            <h3 className="font-bold text-dark-800 text-sm leading-tight truncate">{biz.name}</h3>
            {biz.tagline && <p className="text-gray-400 text-xs mt-0.5 truncate">{biz.tagline}</p>}
          </div>
          <span className={`text-xs font-semibold px-2 py-0.5 rounded-full flex-shrink-0 ${catColor}`}>
            {biz.category}
          </span>
        </div>

        <div className="flex items-center gap-2 text-xs text-gray-400 mb-2 flex-wrap">
          {(biz.city || biz.province) && (
            <span className="flex items-center gap-0.5">
              <MapPin className="w-3 h-3 flex-shrink-0" />
              {[biz.city, biz.province].filter(Boolean).join(', ')}
            </span>
          )}
          {biz.founded_year && (
            <span className="flex items-center gap-0.5">
              <Tag className="w-3 h-3 flex-shrink-0" /> Est. {biz.founded_year}
            </span>
          )}
        </div>

        {biz.description && (
          <p className="text-gray-500 text-xs leading-relaxed line-clamp-2 flex-1 mb-3">
            {biz.description}
          </p>
        )}

        {/* Buttons — stop propagation so card click doesn't interfere */}
        <div className="flex items-center gap-2 mt-auto" onClick={e => e.stopPropagation()}>
          {waLink ? (
            <a href={waLink} target="_blank" rel="noopener noreferrer"
              className="flex-1 flex items-center justify-center gap-1.5 bg-green-500 hover:bg-green-600 text-white text-xs font-semibold py-2 px-3 rounded-xl transition-colors">
              <MessageCircle className="w-3.5 h-3.5" /> Kontak Alumni
            </a>
          ) : (
            <button disabled
              className="flex-1 flex items-center justify-center gap-1.5 bg-gray-100 text-gray-400 text-xs font-semibold py-2 px-3 rounded-xl cursor-not-allowed">
              <MessageCircle className="w-3.5 h-3.5" /> Kontak Alumni
            </button>
          )}
          {biz.website_url && (
            <a href={biz.website_url.startsWith('http') ? biz.website_url : `https://${biz.website_url}`}
              target="_blank" rel="noopener noreferrer" title="Kunjungi website"
              className="w-8 h-8 flex items-center justify-center bg-gray-100 hover:bg-primary-100 hover:text-primary-600 text-gray-500 rounded-xl transition-colors flex-shrink-0">
              <Globe className="w-3.5 h-3.5" />
            </a>
          )}
        </div>
      </div>
    </div>
  )
}

// ─── Detail Modal ─────────────────────────────────────────────────────────────
function DetailModal({ biz, onClose }) {
  const coverSrc = biz.cover_image_id ? `${API_URL}/uploads/${biz.cover_image_id}` : null
  const logoSrc  = biz.logo_id        ? `${API_URL}/uploads/${biz.logo_id}`        : null
  const catColor = CATEGORY_COLORS[biz.category] || 'bg-gray-100 text-gray-600'

  const waLink = biz.whatsapp
    ? `https://wa.me/${biz.whatsapp.replace(/\D/g, '')}`
    : biz.phone ? `https://wa.me/${biz.phone.replace(/\D/g, '')}` : null

  useEffect(() => {
    const handler = (e) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [onClose])

  return (
    <div
      className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center p-0 sm:p-6"
      onClick={onClose}
    >
      <div
        style={{ scrollbarWidth: 'none' }}
        className="bg-white rounded-t-3xl sm:rounded-2xl shadow-2xl w-full sm:max-w-2xl max-h-[92vh] overflow-y-auto flex flex-col"
        onClick={e => e.stopPropagation()}
      >
        {/* Cover */}
        <div className="h-52 relative flex-shrink-0 bg-gradient-to-br from-primary-100 to-primary-200">
          {coverSrc
            ? <img src={coverSrc} alt="" className="w-full h-full object-cover" />
            : <div className="w-full h-full flex items-center justify-center"><Building2 className="w-16 h-16 text-primary-300" /></div>
          }
          {/* Gradient overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />

          {/* Close */}
          <button onClick={onClose}
            className="absolute top-4 right-4 w-8 h-8 rounded-full bg-black/40 hover:bg-black/60 backdrop-blur-sm flex items-center justify-center text-white transition-colors z-10">
            <X className="w-4 h-4" />
          </button>

          {/* Logo + Name on cover */}
          <div className="absolute bottom-4 left-4 right-4 flex items-end gap-3 z-10">
            {logoSrc && (
              <div className="w-14 h-14 rounded-2xl border-2 border-white bg-white overflow-hidden shadow-lg flex-shrink-0">
                <img src={logoSrc} alt="" className="w-full h-full object-contain p-1" />
              </div>
            )}
            <div className="min-w-0">
              <h2 className="text-white font-bold text-xl leading-tight drop-shadow truncate">{biz.name}</h2>
              {biz.tagline && <p className="text-white/80 text-sm truncate drop-shadow">{biz.tagline}</p>}
            </div>
          </div>
        </div>

        {/* Body */}
        <div className="p-5 sm:p-6 space-y-5 flex-1">
          {/* Badges */}
          <div className="flex flex-wrap gap-2">
            <span className={`text-xs font-semibold px-3 py-1 rounded-full ${catColor}`}>{biz.category}</span>
            {biz.stage && <span className="text-xs font-semibold px-3 py-1 rounded-full bg-gray-100 text-gray-600">{biz.stage}</span>}
            {biz.price_range && <span className="text-xs font-semibold px-3 py-1 rounded-full bg-blue-50 text-blue-600">{biz.price_range}</span>}
            {biz.is_featured && (
              <span className="flex items-center gap-1 text-xs font-bold px-3 py-1 rounded-full bg-yellow-100 text-yellow-700">
                <Star className="w-3 h-3" /> Featured
              </span>
            )}
          </div>

          {/* Description */}
          {biz.description && (
            <div>
              <p className="text-gray-500 text-sm font-semibold uppercase tracking-wide mb-1.5">Tentang Bisnis</p>
              <p className="text-gray-700 text-sm leading-relaxed">{biz.description}</p>
            </div>
          )}

          {/* Info grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {biz.founder_name && (
              <div className="flex items-start gap-3 bg-gray-50 rounded-xl p-3">
                <Users className="w-4 h-4 text-primary-500 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-xs text-gray-400 font-medium">Founder</p>
                  <p className="text-sm font-semibold text-dark-800">{biz.founder_name}</p>
                </div>
              </div>
            )}
            {biz.founded_year && (
              <div className="flex items-start gap-3 bg-gray-50 rounded-xl p-3">
                <Calendar className="w-4 h-4 text-primary-500 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-xs text-gray-400 font-medium">Tahun Berdiri</p>
                  <p className="text-sm font-semibold text-dark-800">{biz.founded_year}</p>
                </div>
              </div>
            )}
            {biz.team_size && (
              <div className="flex items-start gap-3 bg-gray-50 rounded-xl p-3">
                <Users className="w-4 h-4 text-primary-500 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-xs text-gray-400 font-medium">Ukuran Tim</p>
                  <p className="text-sm font-semibold text-dark-800">{biz.team_size} orang</p>
                </div>
              </div>
            )}
            {(biz.city || biz.province) && (
              <div className="flex items-start gap-3 bg-gray-50 rounded-xl p-3">
                <MapPin className="w-4 h-4 text-primary-500 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-xs text-gray-400 font-medium">Lokasi</p>
                  <p className="text-sm font-semibold text-dark-800">{[biz.city, biz.province].filter(Boolean).join(', ')}</p>
                </div>
              </div>
            )}
          </div>

          {/* Alamat */}
          {biz.full_address && (
            <div className="flex items-start gap-2 text-sm text-gray-500 bg-gray-50 rounded-xl p-3">
              <MapPin className="w-4 h-4 text-gray-400 mt-0.5 flex-shrink-0" />
              <span>{biz.full_address}</span>
            </div>
          )}

          {/* Produk */}
          {biz.products_summary && (
            <div>
              <div className="flex items-center gap-2 text-sm font-semibold text-gray-500 uppercase tracking-wide mb-1.5">
                <Package className="w-4 h-4 text-primary-500" /> Produk & Layanan
              </div>
              <p className="text-gray-700 text-sm leading-relaxed">{biz.products_summary}</p>
            </div>
          )}

          {/* Pencapaian */}
          {biz.achievements && (
            <div>
              <div className="flex items-center gap-2 text-sm font-semibold text-gray-500 uppercase tracking-wide mb-1.5">
                <Trophy className="w-4 h-4 text-yellow-500" /> Pencapaian & Penghargaan
              </div>
              <p className="text-gray-700 text-sm leading-relaxed">{biz.achievements}</p>
            </div>
          )}

          {/* Klien */}
          {biz.clients_info && (
            <div>
              <div className="flex items-center gap-2 text-sm font-semibold text-gray-500 uppercase tracking-wide mb-1.5">
                <Users className="w-4 h-4 text-blue-500" /> Klien & Partner
              </div>
              <p className="text-gray-700 text-sm leading-relaxed">{biz.clients_info}</p>
            </div>
          )}

          {/* Social links */}
          {(biz.instagram_url || biz.linkedin_url || biz.tiktok_url) && (
            <div>
              <p className="text-xs text-gray-400 font-semibold uppercase tracking-wide mb-2">Media Sosial</p>
              <div className="flex gap-2 flex-wrap">
                {biz.instagram_url && (
                  <a href={biz.instagram_url.startsWith('http') ? biz.instagram_url : `https://instagram.com/${biz.instagram_url.replace('@', '')}`}
                    target="_blank" rel="noopener noreferrer"
                    className="flex items-center gap-1.5 text-xs bg-pink-50 text-pink-600 hover:bg-pink-100 px-3 py-1.5 rounded-full font-medium transition-colors">
                    <ExternalLink className="w-3.5 h-3.5" /> Instagram
                  </a>
                )}
                {biz.linkedin_url && (
                  <a href={biz.linkedin_url.startsWith('http') ? biz.linkedin_url : `https://${biz.linkedin_url}`}
                    target="_blank" rel="noopener noreferrer"
                    className="flex items-center gap-1.5 text-xs bg-blue-50 text-blue-600 hover:bg-blue-100 px-3 py-1.5 rounded-full font-medium transition-colors">
                    <ExternalLink className="w-3.5 h-3.5" /> LinkedIn
                  </a>
                )}
                {biz.tiktok_url && (
                  <a href={biz.tiktok_url.startsWith('http') ? biz.tiktok_url : `https://tiktok.com/${biz.tiktok_url.replace('@', '')}`}
                    target="_blank" rel="noopener noreferrer"
                    className="flex items-center gap-1.5 text-xs bg-gray-100 text-gray-700 hover:bg-gray-200 px-3 py-1.5 rounded-full font-medium transition-colors">
                    <ExternalLink className="w-3.5 h-3.5" /> TikTok
                  </a>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Footer actions */}
        <div className="flex gap-3 px-5 py-4 sm:px-6 border-t border-gray-100 bg-gray-50/50 rounded-b-3xl sm:rounded-b-2xl sticky bottom-0">
          {biz.website_url && (
            <a href={biz.website_url.startsWith('http') ? biz.website_url : `https://${biz.website_url}`}
              target="_blank" rel="noopener noreferrer"
              className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-gray-200 text-gray-600 hover:bg-gray-100 text-sm font-medium transition-colors">
              <Globe className="w-4 h-4" /> Website
            </a>
          )}
          {biz.email && (
            <a href={`mailto:${biz.email}`}
              className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-gray-200 text-gray-600 hover:bg-gray-100 text-sm font-medium transition-colors">
              <Mail className="w-4 h-4" /> Email
            </a>
          )}
          {waLink ? (
            <a href={waLink} target="_blank" rel="noopener noreferrer"
              className="flex-1 flex items-center justify-center gap-2 bg-green-500 hover:bg-green-600 text-white text-sm font-semibold py-2.5 px-4 rounded-xl transition-colors">
              <MessageCircle className="w-4 h-4" /> Kontak Alumni via WhatsApp
            </a>
          ) : (
            <button onClick={onClose}
              className="flex-1 flex items-center justify-center gap-2 bg-gray-100 text-gray-600 hover:bg-gray-200 text-sm font-semibold py-2.5 px-4 rounded-xl transition-colors">
              Tutup
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

// ─── Carousel hook ────────────────────────────────────────────────────────────
function useCarousel(total, perSlide) {
  const [idx, setIdx] = useState(0)
  const pages = Math.max(1, Math.ceil(total / perSlide))
  const prev = () => setIdx(i => Math.max(0, i - 1))
  const next = () => setIdx(i => Math.min(pages - 1, i + 1))
  const go   = (i) => setIdx(i)
  return { idx, pages, prev, next, go }
}

// ─── Mobile swipe carousel ─────────────────────────────────────────────────────
function MobileCarousel({ items, onCardClick }) {
  const [current, setCurrent] = useState(0)
  const startX = useRef(null)

  const onTouchStart = e => { startX.current = e.touches[0].clientX }
  const onTouchEnd   = e => {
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
      <div className="overflow-hidden" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
        <div className="flex transition-transform duration-300 ease-in-out"
          style={{ transform: `translateX(-${current * 100}%)` }}>
          {items.map(biz => (
            <div key={biz.id} className="w-full flex-shrink-0 px-1">
              <BusinessCard biz={biz} onClick={() => onCardClick(biz)} />
            </div>
          ))}
        </div>
      </div>
      {items.length > 1 && (
        <div className="flex items-center justify-center gap-2 mt-6">
          {items.map((_, i) => (
            <button key={i} onClick={() => setCurrent(i)}
              className={`h-2 rounded-full transition-all duration-300 ${i === current ? 'bg-primary-500 w-6' : 'bg-gray-300 w-2'}`} />
          ))}
        </div>
      )}
    </div>
  )
}

// ─── Desktop carousel ─────────────────────────────────────────────────────────
function DesktopCarousel({ items, onCardClick }) {
  const perPage = 4
  const { idx, pages, prev, next, go } = useCarousel(items.length, perPage)
  const visible = items.slice(idx * perPage, idx * perPage + perPage)

  // Centering logic when items < perPage
  const count = visible.length
  const gridClass =
    count === 1 ? 'flex justify-center' :
    count === 2 ? 'flex justify-center gap-6' :
    count === 3 ? 'flex justify-center gap-6' :
    'grid grid-cols-4 gap-6'

  const cardClass =
    count <= 3 ? 'w-full max-w-xs' : ''

  return (
    <div>
      <div className={gridClass}>
        {visible.map(biz => (
          <div key={biz.id} className={cardClass}>
            <BusinessCard biz={biz} onClick={() => onCardClick(biz)} />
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

// ─── Main export ──────────────────────────────────────────────────────────────
export default function BusinessSection({ businesses = [], settings }) {
  const [selected, setSelected] = useState(null)
  if (businesses.length === 0) return null

  // Background image with linear gradient overlay
  const bgImageId = settings?.business_bg_image_id
  const sectionStyle = bgImageId
    ? {
        backgroundImage: `linear-gradient(135deg, rgba(249,250,251,0.97) 0%, rgba(243,244,246,0.92) 100%), url(${API_URL}/uploads/${bgImageId})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }
    : {}

  return (
    <section id="bisnis" className="py-16 bg-gray-50" style={sectionStyle}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Heading */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 bg-primary-50 text-primary-600 px-4 py-1.5 rounded-full text-sm font-semibold mb-4">
            <Building2 className="w-4 h-4" /> Direktori Bisnis Alumni
          </div>
          <h2 className="text-3xl sm:text-4xl font-bold text-dark-800 mb-3">
            Bisnis & Usaha <span className="text-primary-500">Alumni</span>
          </h2>
          <p className="text-gray-500 max-w-xl mx-auto text-sm sm:text-base">
            Dukung dan kolaborasi dengan sesama alumni. Temukan produk, layanan, dan peluang dari jaringan bisnis alumni.
          </p>
        </div>

        {/* Mobile carousel */}
        <div className="md:hidden">
          <MobileCarousel items={businesses} onCardClick={setSelected} />
        </div>

        {/* Desktop carousel */}
        <div className="hidden md:block">
          <DesktopCarousel items={businesses} onCardClick={setSelected} />
        </div>

        {/* CTA */}
        <div className="mt-10 text-center">
          <div className="inline-flex flex-col sm:flex-row items-center gap-3 bg-white/90 backdrop-blur-sm border border-gray-200 rounded-2xl px-6 py-4 shadow-sm">
            <p className="text-gray-500 text-sm">Alumni? Daftarkan bisnis kamu di sini!</p>
            <div className="flex gap-2">
              <Link to="/bisnis"
                className="text-sm font-semibold px-4 py-2 rounded-xl border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors">
                Lihat Semua Bisnis
              </Link>
              <Link to="/register"
                className="text-sm font-semibold px-4 py-2 rounded-xl bg-primary-500 text-white hover:bg-primary-600 transition-colors">
                Daftar Sekarang
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Detail Modal */}
      {selected && <DetailModal biz={selected} onClose={() => setSelected(null)} />}
    </section>
  )
}
