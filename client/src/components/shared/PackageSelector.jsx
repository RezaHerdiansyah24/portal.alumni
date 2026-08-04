import { Check, Star, Zap } from 'lucide-react'

/**
 * PackageSelector — Card grid untuk memilih paket podcast atau loker.
 *
 * Props:
 *   packages   : array paket dari Supabase (podcast_packages / job_packages)
 *   selectedId : UUID paket yang sedang dipilih
 *   onSelect   : (package) => void
 *   loading    : boolean
 *   type       : 'podcast' | 'job' — untuk label & warna aksen
 */
export default function PackageSelector({ packages = [], selectedId, onSelect, loading = false, type = 'podcast' }) {
  const accent = type === 'job'
    ? { ring: 'ring-green-500', bg: 'bg-green-500', light: 'bg-green-50', text: 'text-green-700', border: 'border-green-500' }
    : { ring: 'ring-purple-500', bg: 'bg-purple-500', light: 'bg-purple-50', text: 'text-purple-700', border: 'border-purple-500' }

  if (loading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[1, 2, 3].map(i => (
          <div key={i} className="h-52 bg-gray-100 rounded-2xl animate-pulse" />
        ))}
      </div>
    )
  }

  if (!packages.length) {
    return (
      <div className="text-center py-10 text-gray-400 text-sm">
        Belum ada paket tersedia. Hubungi admin.
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {packages.map((pkg, idx) => {
        const isSelected = selectedId === pkg.id
        const isFree     = pkg.price === 0
        const isPopular  = !isFree && idx === 1  // paket tengah = popular

        return (
          <button
            key={pkg.id}
            type="button"
            onClick={() => onSelect(pkg)}
            className={`relative text-left rounded-2xl border-2 p-5 transition-all duration-200 focus:outline-none
              ${isSelected
                ? `${accent.border} ring-2 ${accent.ring} shadow-lg`
                : 'border-gray-200 hover:border-gray-300 hover:shadow-md'
              }
            `}
          >
            {/* Badge Popular */}
            {isPopular && !isSelected && (
              <span className={`absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-0.5 ${accent.bg} text-white text-xs font-bold rounded-full flex items-center gap-1 whitespace-nowrap`}>
                <Zap className="w-3 h-3" /> Populer
              </span>
            )}

            {/* Checkmark jika terpilih */}
            {isSelected && (
              <div className={`absolute top-3 right-3 w-6 h-6 ${accent.bg} rounded-full flex items-center justify-center`}>
                <Check className="w-3.5 h-3.5 text-white" />
              </div>
            )}

            {/* Badge Gratis / harga */}
            <div className="mb-3">
              {isFree ? (
                <span className="inline-flex items-center px-2.5 py-0.5 bg-emerald-100 text-emerald-700 text-xs font-bold rounded-full">
                  GRATIS
                </span>
              ) : (
                <span className={`inline-flex items-center px-2.5 py-0.5 ${accent.light} ${accent.text} text-xs font-bold rounded-full`}>
                  <Star className="w-3 h-3 mr-1" /> Berbayar
                </span>
              )}
            </div>

            {/* Nama paket */}
            <h3 className="font-bold text-dark-800 text-base mb-1">{pkg.name}</h3>

            {/* Harga */}
            <p className={`text-2xl font-extrabold mb-1 ${isSelected ? accent.text : 'text-dark-800'}`}>
              {isFree ? 'Rp 0' : `Rp ${pkg.price.toLocaleString('id-ID')}`}
            </p>

            {/* Durasi (khusus job) */}
            {pkg.duration_days !== undefined && (
              <p className="text-xs text-gray-400 mb-3">
                Tayang {pkg.duration_days} hari
              </p>
            )}

            {/* Deskripsi */}
            {pkg.description && (
              <p className="text-gray-500 text-xs mb-3 leading-relaxed">{pkg.description}</p>
            )}

            {/* Fitur */}
            {pkg.features?.length > 0 && (
              <ul className="space-y-1.5">
                {pkg.features.map((f, i) => (
                  <li key={i} className="flex items-start gap-2 text-xs text-gray-600">
                    <Check className={`w-3.5 h-3.5 mt-0.5 flex-shrink-0 ${isSelected ? accent.text : 'text-gray-400'}`} />
                    {f}
                  </li>
                ))}
              </ul>
            )}
          </button>
        )
      })}
    </div>
  )
}
