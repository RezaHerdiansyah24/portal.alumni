import { createContext, useContext, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

const PortalSettingsContext = createContext(null)

const DEFAULTS = {
  institution_name:     'Al-Izhar Pondok Labu',
  institution_tagline:  'Portal Alumni Resmi',
  institution_logo_id:  null,
  admin_primary_color:  '#f97316',
  alumni_primary_color: '#f97316',
}

const DEFAULT_UNITS = [
  { short_name: 'KB',  full_name: 'Kelompok Bermain',        color_class: 'bg-pink-100 text-pink-700',       sort_order: 1 },
  { short_name: 'TK',  full_name: 'Taman Kanak-Kanak',       color_class: 'bg-purple-100 text-purple-700',   sort_order: 2 },
  { short_name: 'SD',  full_name: 'Sekolah Dasar',           color_class: 'bg-blue-100 text-blue-700',       sort_order: 3 },
  { short_name: 'SMP', full_name: 'Sekolah Menengah Pertama',color_class: 'bg-green-100 text-green-700',     sort_order: 4 },
  { short_name: 'SMA', full_name: 'Sekolah Menengah Atas',   color_class: 'bg-orange-100 text-orange-700',   sort_order: 5 },
]

/** Parse hex color (#rrggbb atau #rgb) ke [r, g, b] */
function hexToRgb(hex) {
  const clean = hex.replace('#', '')
  const full  = clean.length === 3
    ? clean.split('').map(c => c + c).join('')
    : clean
  const num = parseInt(full, 16)
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255]
}

/** Mix dua warna: t=0 → color, t=1 → white/black */
function mixWith(rgb, target, t) {
  return rgb.map(c => Math.round(c + (target - c) * t))
}

/**
 * Generate semua shade (50–900) dari satu hex warna.
 * Shade 50–400: campuran ke putih. 500: base. 600–900: campuran ke hitam.
 */
function generateShades(hex) {
  const rgb = hexToRgb(hex)
  return {
    50:  mixWith(rgb, 255, 0.93),
    100: mixWith(rgb, 255, 0.84),
    200: mixWith(rgb, 255, 0.70),
    300: mixWith(rgb, 255, 0.52),
    400: mixWith(rgb, 255, 0.28),
    500: rgb,
    600: mixWith(rgb, 0, 0.18),
    700: mixWith(rgb, 0, 0.38),
    800: mixWith(rgb, 0, 0.55),
    900: mixWith(rgb, 0, 0.68),
  }
}

/**
 * Inject CSS variables ke :root berdasarkan hex color.
 * Export agar bisa dipakai di komponen lain (misal SuperAdminTheme preview live).
 */
export function injectTheme(color) {
  const shades = generateShades(color)
  const root   = document.documentElement
  Object.entries(shades).forEach(([shade, [r, g, b]]) => {
    root.style.setProperty(`--portal-primary-${shade}`, `${r} ${g} ${b}`)
  })
}

export function PortalSettingsProvider({ children, activeRole }) {
  const [settings, setSettings] = useState(DEFAULTS)
  const [units, setUnits]       = useState(DEFAULT_UNITS)
  const [loading, setLoading]   = useState(true)

  // Pilih warna berdasarkan role yang aktif
  const activeColor = (s) => {
    if (activeRole === 'admin') return s.admin_primary_color  || DEFAULTS.admin_primary_color
    if (activeRole === 'alumni') return s.alumni_primary_color || DEFAULTS.alumni_primary_color
    // super_admin & public: pakai admin color sebagai default
    return s.admin_primary_color || DEFAULTS.admin_primary_color
  }

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const [settingsRes, unitsRes] = await Promise.all([
          supabase.from('portal_settings').select('*').single(),
          supabase.from('units_config').select('*').eq('is_active', true).order('sort_order'),
        ])

        const s = settingsRes.data || DEFAULTS
        setSettings(s)
        if (unitsRes.data?.length > 0) setUnits(unitsRes.data)
        injectTheme(activeColor(s))
      } catch {
        injectTheme(activeColor(DEFAULTS))
      } finally {
        setLoading(false)
      }
    }
    fetchSettings()
  }, [activeRole])

  // Re-inject saat role berubah (misal setelah login)
  useEffect(() => {
    injectTheme(activeColor(settings))
  }, [activeRole, settings])

  const value = {
    institutionName:    settings.institution_name    || DEFAULTS.institution_name,
    institutionTagline: settings.institution_tagline || DEFAULTS.institution_tagline,
    institutionLogoId:  settings.institution_logo_id,
    authBgImageId:      settings.auth_bg_image_id || null,
    adminColor:         settings.admin_primary_color  || DEFAULTS.admin_primary_color,
    alumniColor:        settings.alumni_primary_color || DEFAULTS.alumni_primary_color,
    units,
    loading,
    unitKeys: units.map(u => u.short_name),
    refetch: async () => {
      const [s, u] = await Promise.all([
        supabase.from('portal_settings').select('*').single(),
        supabase.from('units_config').select('*').eq('is_active', true).order('sort_order'),
      ])
      if (s.data) {
        setSettings(s.data)
        injectTheme(activeColor(s.data))
      }
      if (u.data?.length > 0) setUnits(u.data)
    }
  }

  return (
    <PortalSettingsContext.Provider value={value}>
      {children}
    </PortalSettingsContext.Provider>
  )
}

export const usePortalSettings = () => {
  const ctx = useContext(PortalSettingsContext)
  if (!ctx) throw new Error('usePortalSettings must be used within PortalSettingsProvider')
  return ctx
}

