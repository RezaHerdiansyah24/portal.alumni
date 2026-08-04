import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { Link } from 'react-router-dom'
import Navbar from '../components/landing/Navbar'
import Footer from '../components/landing/Footer'
import VideoModal from '../components/shared/VideoModal'
import { getThumbnailUrl } from '../lib/videoUtils'
import { getPageHeaderBg } from '../lib/pageHeaderBg'
import { Mic, Play, Clock, Search, ChevronRight, User, ArrowRight, TrendingUp, X } from 'lucide-react'

const API_URL = import.meta.env.VITE_API_URL

function timeAgo(dateStr) {
  const diff = Math.floor((Date.now() - new Date(dateStr)) / 86400000)
  if (diff === 0) return 'Hari ini'
  if (diff === 1) return '1 hari lalu'
  if (diff < 30) return `${diff} hari lalu`
  return new Date(dateStr).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })
}

function getThumb(podcast) {
  if (podcast.video_url) {
    const yt = getThumbnailUrl(podcast.video_url)
    if (yt) return yt
  }
  if (podcast.cover_image_id) return `${API_URL}/uploads/${podcast.cover_image_id}`
  return null
}

// ── Featured Card ──
function FeaturedCard({ podcast, onClick }) {
  const thumb = getThumb(podcast)
  return (
    <div onClick={() => onClick(podcast)}
      className="group cursor-pointer bg-white rounded-2xl border border-gray-100 hover:shadow-lg hover:border-purple-200 transition-all duration-300 flex flex-col sm:flex-row overflow-hidden">
      <div className="relative sm:w-64 h-52 sm:h-auto bg-gradient-to-br from-purple-400 to-purple-700 flex-shrink-0 overflow-hidden">
        {thumb
          ? <img src={thumb} alt={podcast.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
          : <div className="w-full h-full flex items-center justify-center"><Mic className="w-16 h-16 text-white/40" /></div>
        }
        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/30">
          <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center shadow-xl">
            <Play className="w-7 h-7 text-purple-600 ml-1" />
          </div>
        </div>
      </div>
      <div className="flex-1 p-6 flex flex-col justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-purple-100 text-purple-700 text-xs font-semibold rounded-full mb-3">
            <Mic className="w-3 h-3" /> Podcast
          </span>
          <h3 className="font-bold text-dark-800 text-xl leading-tight mb-2 group-hover:text-purple-600 transition-colors line-clamp-2">{podcast.title}</h3>
          {podcast.description && <p className="text-gray-500 text-sm line-clamp-3 leading-relaxed">{podcast.description}</p>}
        </div>
        <div className="mt-4">
          <div className="flex flex-wrap items-center gap-4 text-xs text-gray-400 mb-3">
            {podcast.host && <span className="flex items-center gap-1.5"><User className="w-3.5 h-3.5" />{podcast.host}</span>}
            {podcast.duration && <span className="flex items-center gap-1.5"><Clock className="w-3.5 h-3.5" />{podcast.duration}</span>}
            <span className="flex items-center gap-1.5"><TrendingUp className="w-3.5 h-3.5" />{timeAgo(podcast.created_at)}</span>
          </div>
          {podcast.profiles?.units?.length > 0 && (
            <div className="flex gap-1 mb-3">
              {podcast.profiles.units.slice(0, 3).map(u => (
                <span key={u} className="px-2 py-0.5 bg-primary-50 text-primary-600 rounded text-xs font-semibold">Al-Izhar {u}</span>
              ))}
            </div>
          )}
          <span className="text-purple-500 text-sm font-semibold flex items-center gap-1 group-hover:gap-2 transition-all">
            Tonton <ArrowRight className="w-4 h-4" />
          </span>
        </div>
      </div>
    </div>
  )
}

// ── Regular Card ──
function PodcastCard({ podcast, onClick }) {
  const thumb = getThumb(podcast)
  return (
    <div onClick={() => onClick(podcast)}
      className="group cursor-pointer bg-white rounded-2xl border border-gray-100 hover:shadow-md hover:border-purple-200 transition-all duration-300 flex gap-4 p-4">
      <div className="relative w-20 h-20 rounded-xl overflow-hidden bg-gradient-to-br from-purple-400 to-purple-600 flex-shrink-0">
        {thumb
          ? <img src={thumb} alt="" className="w-full h-full object-cover" />
          : <div className="w-full h-full flex items-center justify-center"><Mic className="w-8 h-8 text-white/70" /></div>
        }
        <div className="absolute inset-0 bg-black/30 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
          <div className="w-8 h-8 bg-white rounded-full flex items-center justify-center">
            <Play className="w-3.5 h-3.5 text-purple-600 ml-0.5" />
          </div>
        </div>
      </div>
      <div className="flex-1 min-w-0">
        <h3 className="font-semibold text-dark-800 text-sm leading-snug mb-1 line-clamp-2 group-hover:text-purple-600 transition-colors">{podcast.title}</h3>
        <div className="flex flex-wrap gap-3 text-xs text-gray-400 mb-2">
          {podcast.host && <span className="flex items-center gap-1"><User className="w-3 h-3" />{podcast.host}</span>}
          {podcast.duration && <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{podcast.duration}</span>}
        </div>
        {podcast.profiles?.units?.length > 0 && (
          <div className="flex gap-1">
            {podcast.profiles.units.slice(0, 2).map(u => (
              <span key={u} className="px-1.5 py-0.5 bg-purple-50 text-purple-600 rounded text-xs font-semibold">{u}</span>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

// ── Sidebar item ──
function SidebarCard({ podcast, onClick }) {
  const thumb = getThumb(podcast)
  return (
    <div onClick={() => onClick(podcast)} className="flex gap-3 p-3 rounded-xl hover:bg-gray-50 cursor-pointer group transition-colors">
      <div className="relative w-12 h-12 rounded-xl overflow-hidden bg-gradient-to-br from-purple-400 to-purple-600 flex-shrink-0 flex items-center justify-center">
        {thumb
          ? <img src={thumb} alt="" className="w-full h-full object-cover" />
          : <Mic className="w-5 h-5 text-white/70" />
        }
        <div className="absolute inset-0 bg-black/30 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
          <Play className="w-3 h-3 text-white" />
        </div>
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-dark-800 line-clamp-2 group-hover:text-purple-600 transition-colors leading-snug">{podcast.title}</p>
        <p className="text-xs text-gray-400 mt-0.5">
          {podcast.host && <span>{podcast.host}</span>}
          {podcast.duration && <span> · {podcast.duration}</span>}
        </p>
      </div>
    </div>
  )
}

// ── Main Page ──
export default function PodcastPage() {
  const [settings, setSettings]       = useState(null)
  const [allPodcasts, setAllPodcasts] = useState([])
  const [filtered, setFiltered]       = useState([])
  const [search, setSearch]           = useState('')
  const [loading, setLoading]         = useState(true)
  const [selected, setSelected]       = useState(null)

  useEffect(() => {
    const fetchData = async () => {
      const [cfg, data] = await Promise.all([
        supabase.from('landing_settings').select('*').single(),
        supabase.from('podcasts')
          .select('*, profiles(full_name, units)')
          .eq('status', 'active')
          .order('created_at', { ascending: false })
      ])
      if (cfg.data) setSettings(cfg.data)
      if (data.data) { setAllPodcasts(data.data); setFiltered(data.data) }
      setLoading(false)
    }
    fetchData()
  }, [])

  useEffect(() => {
    if (!search.trim()) { setFiltered(allPodcasts); return }
    setFiltered(allPodcasts.filter(p =>
      p.title?.toLowerCase().includes(search.toLowerCase()) ||
      p.host?.toLowerCase().includes(search.toLowerCase()) ||
      p.description?.toLowerCase().includes(search.toLowerCase())
    ))
  }, [search, allPodcasts])

  const featured = filtered[0]
  const rest     = filtered.slice(1)

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar settings={settings} />

      {/* Header */}
      <div className="pt-28 pb-14" style={getPageHeaderBg(settings, 'podcast').style}>
        <div className="w-full px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 text-white/50 text-sm mb-3">
            <Link to="/" className="hover:text-white transition-colors">Beranda</Link>
            <ChevronRight className="w-4 h-4" />
            <span className="text-white">Podcast Alumni</span>
          </div>
          <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">Podcast Alumni</h1>
          <p className="text-white/60 mb-8">Cerita inspiratif dan insight dari alumni Al-Izhar Pondok Labu</p>
          <div className="flex flex-wrap gap-6">
            {[
              { icon: Mic,        label: 'Total Episode',    value: allPodcasts.length },
              { icon: User,       label: 'Host Alumni',      value: [...new Set(allPodcasts.map(p => p.host).filter(Boolean))].length },
              { icon: TrendingUp, label: 'Dibagikan Alumni', value: allPodcasts.filter(p => p.profiles).length },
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
            <div className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm mb-6">
              <div className="relative">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input type="text" value={search} onChange={e => setSearch(e.target.value)}
                  placeholder="Cari judul podcast atau host..." className="input-field pl-10" />
                {search && (
                  <button onClick={() => setSearch('')} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>

            {loading ? (
              <div className="flex items-center justify-center h-64">
                <div className="animate-spin rounded-full h-10 w-10 border-4 border-purple-500 border-t-transparent" />
              </div>
            ) : filtered.length === 0 ? (
              <div className="text-center py-20">
                <Mic className="w-14 h-14 text-gray-200 mx-auto mb-4" />
                <p className="text-gray-400 font-medium">Tidak ada podcast ditemukan</p>
                <button onClick={() => setSearch('')} className="text-purple-500 text-sm mt-2 hover:text-purple-600">Reset pencarian</button>
              </div>
            ) : (
              <>
                <p className="text-sm text-gray-400 mb-4">{filtered.length} episode ditemukan</p>
                {featured && (
                  <div className="mb-5">
                    <FeaturedCard podcast={featured} onClick={setSelected} />
                  </div>
                )}
                {rest.length > 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {rest.map(p => <PodcastCard key={p.id} podcast={p} onClick={setSelected} />)}
                  </div>
                )}
              </>
            )}
          </div>

          {/* RIGHT Sidebar */}
          <aside className="w-full lg:w-80 xl:w-96 flex-shrink-0 space-y-6">
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
              <div className="flex items-center gap-2 px-5 py-4 border-b border-gray-100">
                <TrendingUp className="w-4 h-4 text-purple-500" />
                <h3 className="font-semibold text-dark-800">Episode Terbaru</h3>
              </div>
              <div className="p-3 divide-y divide-gray-50">
                {allPodcasts.slice(0, 5).length === 0
                  ? <p className="text-gray-400 text-sm text-center py-6">Belum ada episode</p>
                  : allPodcasts.slice(0, 5).map(p => <SidebarCard key={p.id} podcast={p} onClick={setSelected} />)
                }
              </div>
            </div>

            <div className="bg-gradient-to-br from-purple-600 to-purple-700 rounded-2xl p-6 text-white">
              <Mic className="w-8 h-8 text-white/60 mb-3" />
              <h4 className="font-bold text-lg mb-1">Punya Cerita?</h4>
              <p className="text-white/80 text-sm mb-4">Bagikan pengalaman dan insight Anda kepada sesama alumni melalui podcast.</p>
              <Link to="/login" className="block text-center bg-white text-purple-600 font-semibold text-sm py-2.5 rounded-xl hover:bg-purple-50 transition-colors">
                Login & Buat Podcast
              </Link>
            </div>
          </aside>
        </div>
      </div>

      <Footer settings={settings} />
      {selected && <VideoModal podcast={selected} onClose={() => setSelected(null)} />}
    </div>
  )
}
