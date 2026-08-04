import { useState, useRef } from 'react'
import { Briefcase, MapPin, Clock, DollarSign, Building2, ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react'
import { Link } from 'react-router-dom'

const API_URL = import.meta.env.VITE_API_URL

const TYPE_COLORS = {
  'Full-time':  'bg-blue-100 text-blue-700',
  'Part-time':  'bg-purple-100 text-purple-700',
  'Remote':     'bg-green-100 text-green-700',
  'Internship': 'bg-orange-100 text-orange-700',
}

function timeAgo(dateStr) {
  const diff = Math.floor((Date.now() - new Date(dateStr)) / 86400000)
  if (diff === 0) return 'Hari ini'
  if (diff === 1) return '1 hari lalu'
  if (diff < 30) return `${diff} hari lalu`
  return new Date(dateStr).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })
}

function JobCard({ job }) {
  return (
    <Link to="/jobs" className="group block bg-white rounded-2xl border border-gray-100 hover:shadow-md hover:border-primary-200 transition-all duration-300 p-5 h-full">
      <div className="flex gap-4">
        <div className="w-12 h-12 bg-gradient-to-br from-primary-50 to-primary-100 rounded-xl flex items-center justify-center flex-shrink-0">
          <Building2 className="w-6 h-6 text-primary-500" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2 mb-1">
            <h3 className="font-semibold text-dark-800 text-sm leading-snug group-hover:text-primary-500 transition-colors line-clamp-2">
              {job.title}
            </h3>
            <span className={`badge text-xs flex-shrink-0 ${TYPE_COLORS[job.type] || 'bg-gray-100 text-gray-600'}`}>
              {job.type}
            </span>
          </div>
          <p className="text-gray-500 text-xs mb-2 truncate">{job.company}</p>
          <div className="flex flex-wrap gap-3 text-xs text-gray-400">
            {job.location && (
              <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{job.location}</span>
            )}
            {job.salary && (
              <span className="flex items-center gap-1"><DollarSign className="w-3 h-3" />{job.salary}</span>
            )}
            <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{timeAgo(job.created_at)}</span>
          </div>
        </div>
      </div>
    </Link>
  )
}

// ── Mobile swipe carousel ──────────────────────────────────────────────────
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
          {items.map(job => (
            <div key={job.id} className="w-full flex-shrink-0 px-1">
              <JobCard job={job} />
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

// ── Desktop: 2-kolom per halaman (carousel jika > 4) ──────────────────────
function DesktopGrid({ items }) {
  const perPage = 4
  const pages   = Math.max(1, Math.ceil(items.length / perPage))
  const [page, setPage] = useState(0)
  const visible = items.slice(page * perPage, page * perPage + perPage)

  return (
    <div>
      <div className={`grid gap-4 ${
        visible.length === 1 ? 'grid-cols-1 max-w-xl mx-auto' : 'grid-cols-1 md:grid-cols-2'
      }`}>
        {visible.map(job => <JobCard key={job.id} job={job} />)}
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

export default function JobsSection({ jobs, settings }) {
  if (!jobs?.length) return null

  const bgImageId = settings?.jobs_bg_image_id
  const sectionStyle = bgImageId
    ? {
        backgroundImage: `linear-gradient(135deg, rgba(249,250,251,0.96) 0%, rgba(243,244,246,0.92) 100%), url(${API_URL}/uploads/${bgImageId})`,
        backgroundSize: 'cover', backgroundPosition: 'center',
      }
    : {}

  return (
    <section id="jobs" className="py-20 bg-gray-50" style={sectionStyle}>
      <div className="w-full px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-10 gap-4">
          <div>
            <span className="inline-flex items-center px-3 py-1 bg-green-100 text-green-700 text-xs font-semibold rounded-full mb-3">Karir</span>
            <h2 className="text-3xl md:text-4xl font-bold text-dark-800">Informasi Pekerjaan</h2>
            <p className="text-gray-500 mt-2">Lowongan dari alumni dan mitra Al-Izhar Pondok Labu</p>
          </div>
          <Link to="/jobs" className="flex-shrink-0 flex items-center gap-2 text-primary-500 font-semibold text-sm hover:text-primary-600 transition-colors">
            Lihat Semua <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Mobile carousel */}
        <div className="md:hidden">
          <MobileCarousel items={jobs} />
        </div>
        {/* Desktop grid + pagination */}
        <div className="hidden md:block">
          <DesktopGrid items={jobs} />
        </div>

        <div className="text-center mt-10">
          <Link to="/jobs"
            className="inline-flex items-center gap-2 bg-primary-500 hover:bg-primary-600 text-white font-semibold px-8 py-3 rounded-xl transition-all duration-200 active:scale-95 shadow-md hover:shadow-lg">
            <Briefcase className="w-4 h-4" /> Lihat Semua Lowongan
          </Link>
        </div>
      </div>
    </section>
  )
}
