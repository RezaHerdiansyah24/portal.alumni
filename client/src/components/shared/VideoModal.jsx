import { useEffect, useRef } from 'react'
import { X, Mic, User, Clock, Play } from 'lucide-react'
import { getEmbedUrl, isYouTubeUrl } from '../../lib/videoUtils'

const API_URL = import.meta.env.VITE_API_URL

/**
 * VideoModal — Modal untuk memutar video podcast.
 *
 * Props:
 *   podcast  : object podcast (title, host, duration, video_url, description, ...)
 *   onClose  : fungsi untuk menutup modal
 */
export default function VideoModal({ podcast, onClose }) {
  const iframeRef = useRef(null)

  // Stop video saat modal ditutup dengan menghapus src iframe
  useEffect(() => {
    return () => {
      if (iframeRef.current) {
        iframeRef.current.src = ''
      }
    }
  }, [])

  if (!podcast) return null

  const videoUrl  = podcast.video_url
  const embedUrl  = getEmbedUrl(videoUrl)
  const isYT      = isYouTubeUrl(videoUrl)
  const imageUrl  = podcast.cover_image_id ? `${API_URL}/uploads/${podcast.cover_image_id}` : null

  const handleBackdropClick = (e) => {
    if (e.target === e.currentTarget) {
      // Stop iframe sebelum tutup
      if (iframeRef.current) iframeRef.current.src = ''
      onClose()
    }
  }

  const handleClose = () => {
    if (iframeRef.current) iframeRef.current.src = ''
    onClose()
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
      onClick={handleBackdropClick}
    >
      <div
        className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl overflow-hidden animate-fade-in"
        onClick={e => e.stopPropagation()}
      >
        {/* Video Player */}
        <div className="relative bg-black w-full" style={{ aspectRatio: '16/9' }}>
          {videoUrl ? (
            isYT ? (
              <iframe
                ref={iframeRef}
                src={embedUrl}
                title={podcast.title}
                className="w-full h-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            ) : (
              <video
                ref={iframeRef}
                src={embedUrl}
                controls
                autoPlay
                className="w-full h-full"
              />
            )
          ) : (
            /* Fallback: tidak ada video, tampilkan cover */
            <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-purple-800 to-purple-600">
              {imageUrl
                ? <img src={imageUrl} alt="" className="w-full h-full object-cover opacity-40" />
                : <Mic className="w-16 h-16 text-white/40" />
              }
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-center text-white">
                  <Play className="w-12 h-12 mx-auto mb-2 text-white/60" />
                  <p className="text-white/60 text-sm">Tidak ada video tersedia</p>
                </div>
              </div>
            </div>
          )}

          {/* Tombol tutup di atas video */}
          <button
            onClick={handleClose}
            className="absolute top-3 right-3 z-10 w-8 h-8 bg-black/60 hover:bg-black/80 text-white rounded-full flex items-center justify-center transition-colors"
            aria-label="Tutup modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Info Podcast */}
        <div className="p-5">
          <h2 className="font-bold text-dark-800 text-lg leading-tight mb-2">
            {podcast.title}
          </h2>

          <div className="flex flex-wrap items-center gap-4 text-xs text-gray-500 mb-3">
            {podcast.host && (
              <span className="flex items-center gap-1.5">
                <User className="w-3.5 h-3.5" /> {podcast.host}
              </span>
            )}
            {podcast.duration && (
              <span className="flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5" /> {podcast.duration}
              </span>
            )}
            {podcast.profiles?.units?.length > 0 && (
              <div className="flex gap-1">
                {podcast.profiles.units.slice(0, 3).map(u => (
                  <span key={u} className="px-1.5 py-0.5 bg-purple-100 text-purple-700 rounded text-xs font-semibold">
                    Al-Izhar {u}
                  </span>
                ))}
              </div>
            )}
          </div>

          {podcast.description && (
            <p className="text-gray-500 text-sm leading-relaxed line-clamp-3">
              {podcast.description}
            </p>
          )}
        </div>
      </div>
    </div>
  )
}
