import { CheckCircle } from 'lucide-react'

const API_URL = import.meta.env.VITE_API_URL

const UNITS = [
  { key: 'KB',  color: 'bg-pink-100 text-pink-700 border-pink-200' },
  { key: 'TK',  color: 'bg-purple-100 text-purple-700 border-purple-200' },
  { key: 'SD',  color: 'bg-blue-100 text-blue-700 border-blue-200' },
  { key: 'SMP', color: 'bg-green-100 text-green-700 border-green-200' },
  { key: 'SMA', color: 'bg-primary-100 text-primary-700 border-primary-200' },
]

const defaultPoints = [
  'Pengisian & pembaruan data tracer study',
  'Informasi lowongan kerja & karir alumni',
  'Podcast & cerita sukses alumni',
  'Berbagi berita dan kegiatan alumni',
]

export default function AboutSection({ settings }) {
  const imageUrl = settings?.about_image_id
    ? `${API_URL}/uploads/${settings.about_image_id}`
    : null

  return (
    <section id="tentang" className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          {/* Image */}
          <div className="relative">
            <div className="aspect-[4/3] rounded-3xl overflow-hidden bg-gradient-to-br from-primary-50 to-primary-100">
              {imageUrl ? (
                <img src={imageUrl} alt="Tentang Al-Izhar" className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center gap-4 p-8">
                  <div className="text-center">
                    <p className="text-primary-600 font-bold text-2xl mb-2">Al-Izhar</p>
                    <p className="text-primary-500 text-lg">Pondok Labu</p>
                    <p className="text-gray-400 text-sm mt-2">Jakarta Selatan</p>
                  </div>
                  {/* Unit badges */}
                  <div className="flex flex-wrap gap-2 justify-center">
                    {UNITS.map(u => (
                      <span key={u.key} className={`px-3 py-1 rounded-full text-sm font-semibold border ${u.color}`}>
                        {u.key}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
            {/* Decorative badge */}
            <div className="absolute -bottom-4 -right-4 bg-primary-500 text-white rounded-2xl px-5 py-3 shadow-lg">
              <p className="text-2xl font-bold">5</p>
              <p className="text-xs text-white/80">Unit Sekolah</p>
            </div>
          </div>

          {/* Content */}
          <div>
            <span className="badge bg-primary-100 text-primary-700 mb-4">Tentang Website</span>
            <h2 className="text-3xl md:text-4xl font-bold text-dark-800 mb-4 leading-tight">
              {settings?.about_title || 'Website Alumni Al-Izhar Pondok Labu'}
            </h2>
            <p className="text-gray-500 text-base leading-relaxed mb-6">
              {settings?.about_description || 'Website Alumni adalah portal bagi seluruh alumni Al-Izhar Pondok Labu yang telah dinyatakan lulus. Di sini tersedia berbagai informasi dan sistem informasi yang berguna untuk pendataan alumni serta berbagi cerita sukses.'}
            </p>

            {/* Points */}
            <ul className="space-y-3 mb-8">
              {defaultPoints.map((pt) => (
                <li key={pt} className="flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 text-primary-500 flex-shrink-0 mt-0.5" />
                  <span className="text-gray-600 text-sm">{pt}</span>
                </li>
              ))}
            </ul>

            {/* Units */}
            <div>
              <p className="text-sm font-semibold text-gray-500 mb-3 uppercase tracking-wider">5 Unit Al-Izhar</p>
              <div className="flex flex-wrap gap-2">
                {UNITS.map(u => (
                  <span key={u.key} className={`px-4 py-1.5 rounded-full text-sm font-semibold border ${u.color}`}>
                    {u.key}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
