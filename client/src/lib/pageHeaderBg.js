/**
 * Utility untuk menghasilkan style background header halaman publik
 * berdasarkan settings dari landing_settings.
 */

const API_URL = import.meta.env.VITE_API_URL

// Gradient presets — harus sinkron dengan GRADIENT_PRESETS di AdminLandingPage
const GRADIENT_MAP = {
  'gradient-dark':    'linear-gradient(135deg, #0f172a, #1e293b, #312e81)',
  'gradient-primary': 'linear-gradient(135deg, #16a34a, #15803d, #166534)',
  'gradient-purple':  'linear-gradient(135deg, #581c87, #6b21a8, #312e81)',
  'gradient-blue':    'linear-gradient(135deg, #1e3a8a, #1d4ed8, #0e7490)',
  'gradient-emerald': 'linear-gradient(135deg, #064e3b, #065f46, #047857)',
  'gradient-rose':    'linear-gradient(135deg, #881337, #9f1239, #7f1d1d)',
}

/**
 * @param {object} settings - landing_settings row dari Supabase
 * @param {'jobs'|'news'|'podcast'|'mentoring'|'forum'|'business'} page
 * @returns {{ className: string, style: object }}
 */
export function getPageHeaderBg(settings, page) {
  const type  = settings?.[`${page}_page_bg_type`]
  const value = settings?.[`${page}_page_bg_value`]

  // Fallback per halaman
  const FALLBACK = {
    jobs:      'gradient-dark',
    news:      'gradient-dark',
    podcast:   'gradient-purple',
    mentoring: 'gradient-primary',
    forum:     'gradient-primary',
    business:  'gradient-dark',
    gallery:   'gradient-primary',
  }

  // Kalau belum ada setting (null/undefined), pakai fallback class
  if (!type || !value) {
    return { className: '', style: { background: GRADIENT_MAP[FALLBACK[page]] || GRADIENT_MAP['gradient-dark'] } }
  }

  if (type === 'image' && value) {
    return {
      className: '',
      style: {
        backgroundImage: `linear-gradient(135deg, rgba(0,0,0,0.6) 0%, rgba(0,0,0,0.35) 100%), url(${API_URL}/uploads/${value})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundAttachment: 'local',
      },
    }
  }

  // color / gradient
  const gradientStyle = GRADIENT_MAP[value]
  if (gradientStyle) {
    return { className: '', style: { background: gradientStyle } }
  }

  // Warna solid custom (#hex)
  if (value?.startsWith('#')) {
    return { className: '', style: { background: `linear-gradient(135deg, ${value}, ${value}cc)` } }
  }

  // Fallback
  return { className: '', style: { background: GRADIENT_MAP['gradient-dark'] } }
}
