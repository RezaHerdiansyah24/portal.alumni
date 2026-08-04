import { GraduationCap, Share2, Globe, Link as LinkIcon, AtSign } from 'lucide-react'
import { usePortalSettings } from '../../contexts/PortalSettingsContext'

const API_URL = import.meta.env.VITE_API_URL

export default function Footer({ settings }) {
  const year = new Date().getFullYear()
  const { institutionName, institutionTagline, institutionLogoId, units } = usePortalSettings()

  // Prioritas: portal_settings → landing_settings → hardcode
  const siteName    = institutionName    || settings?.site_name    || 'Portal Alumni'
  const siteTagline = institutionTagline || settings?.site_tagline || 'Al-Izhar Pondok Labu'
  const logoUrl     = institutionLogoId ? `${API_URL}/uploads/${institutionLogoId}` : null

  return (
    <footer className="bg-dark-900 text-white">
      <div className="px-4 sm:px-8 lg:px-16 py-14">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 md:gap-10">
          {/* Brand */}
          <div className="md:col-span-2">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-primary-500 rounded-xl flex items-center justify-center overflow-hidden flex-shrink-0">
                {logoUrl
                  ? <img src={logoUrl} alt="logo" className="w-full h-full object-cover" />
                  : <GraduationCap className="w-6 h-6 text-white" />
                }
              </div>
              <div>
                <p className="font-bold text-lg">{siteName}</p>
                <p className="text-gray-400 text-xs">{siteTagline}</p>
              </div>
            </div>
            <p className="text-gray-400 text-sm leading-relaxed max-w-xs mb-4">
              {settings?.footer_description || `Portal resmi alumni ${siteName}. Tetap terhubung, berkembang, dan berbagi inspirasi.`}
            </p>
            {/* Unit badges */}
            <div className="flex gap-2 flex-wrap mb-5">
              {units.map(u => (
                <span key={u.short_name} className="px-2.5 py-1 bg-white/10 text-white/70 rounded-lg text-xs font-semibold">
                  {u.short_name}
                </span>
              ))}
            </div>
            <div className="flex gap-3">
              {[Share2, Globe, AtSign, LinkIcon].map((Icon, i) => (
                <a key={i} href="#" className="w-9 h-9 bg-white/10 hover:bg-primary-500 rounded-lg flex items-center justify-center transition-colors">
                  <Icon className="w-4 h-4" />
                </a>
              ))}
            </div>
          </div>

          {/* Navigasi + Kontak — 2 kolom di mobile, masing-masing 1 kolom di md+ */}
          <div className="grid grid-cols-2 md:contents gap-8">
            {/* Navigasi */}
            <div>
              <h4 className="font-semibold mb-3 text-white">Navigasi</h4>
              <ul className="space-y-2 text-gray-400 text-sm">
                {[
                  { label: 'Beranda',     href: '#beranda' },
                  { label: 'Tentang',     href: '#tentang' },
                  { label: 'Berita',      href: '/berita' },
                  { label: 'Job Vacancy', href: '/jobs' },
                  { label: 'Podcast',     href: '/podcast' },
                  { label: 'Forum',       href: '/forum' },
                  { label: 'Bisnis',      href: '/bisnis' },
                  { label: 'Kontak',      href: '#kontak' },
                ].map((item) => (
                  <li key={item.label}>
                    <a href={item.href} className="hover:text-primary-400 transition-colors">{item.label}</a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Kontak */}
            <div>
              <h4 className="font-semibold mb-3 text-white">Kontak</h4>
              <ul className="space-y-2 text-gray-400 text-sm">
                <li className="break-all">{settings?.contact_email || 'alumni@al-izhar.sch.id'}</li>
                <li>{settings?.contact_phone || '+62 21 7884 7884'}</li>
                <li className="leading-relaxed">{settings?.contact_address || 'Jl. RS Fatmawati No.37, Pondok Labu, Jakarta Selatan'}</li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="px-4 sm:px-8 lg:px-16 py-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <p className="text-gray-500 text-sm">
            &copy; {year} {siteName}. All rights reserved.
          </p>
          <p className="text-gray-600 text-xs">
            Dibuat dengan ❤️ untuk seluruh Alumni
          </p>
        </div>
      </div>
    </footer>
  )
}
