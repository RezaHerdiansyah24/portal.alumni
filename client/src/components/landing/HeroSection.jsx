import { Link } from 'react-router-dom'
import { ArrowRight, GraduationCap, Users, Briefcase, Mic } from 'lucide-react'

const API_URL = import.meta.env.VITE_API_URL

export default function HeroSection({ settings }) {
  const heroImageUrl = settings?.hero_image_id
    ? `${API_URL}/uploads/${settings.hero_image_id}`
    : null

  return (
    <section id="beranda" className="relative min-h-screen flex items-center overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0">
        {heroImageUrl ? (
          <img src={heroImageUrl} alt="Hero" className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-dark-900 via-dark-800 to-primary-900">
            <div className="absolute top-0 right-0 w-1/2 h-full bg-gradient-to-l from-primary-900/40 to-transparent" />
            <div className="absolute top-20 right-40 w-96 h-96 bg-primary-500/10 rounded-full blur-3xl" />
            <div className="absolute bottom-20 left-40 w-80 h-80 bg-primary-700/15 rounded-full blur-3xl" />
            {/* Grid lines decoration */}
            <div className="absolute inset-0 opacity-5"
              style={{
                backgroundImage: 'linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)',
                backgroundSize: '60px 60px'
              }}
            />
          </div>
        )}
        <div className="absolute inset-0 hero-overlay" />
      </div>

      {/* Content — full width */}
      <div className="relative w-full px-4 sm:px-6 lg:px-8 py-32">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">

          {/* LEFT — Text */}
          <div>
            {/* Badge */}
            <div className="inline-flex items-center gap-2 glass text-white px-4 py-2 rounded-full text-sm font-medium mb-8">
              <GraduationCap className="w-4 h-4 text-primary-400" />
              {settings?.hero_badge || 'Portal Resmi Alumni'}
            </div>

            {/* Title */}
            <h1 className="text-4xl md:text-5xl xl:text-6xl font-bold text-white leading-tight mb-6">
              {settings?.hero_title || 'Selamat Datang di Rumah'}
              <br />
              <span className="text-primary-400">
                {settings?.hero_title_highlight || 'Para Alumni Al-Izhar'}
              </span>
            </h1>

            {/* Subtitle */}
            <p className="text-white/75 text-lg leading-relaxed mb-10 max-w-xl">
              {settings?.hero_subtitle || 'Satu pintu bagi lulusan Al-Izhar Pondok Labu untuk berbagi informasi, lowongan kerja, podcast inspiratif, dan tetap terhubung dengan keluarga besar Al-Izhar.'}
            </p>

            {/* CTA */}
            <div className="flex flex-col sm:flex-row gap-4">
              <Link
                to="/login"
                className="flex items-center justify-center gap-2 bg-primary-500 hover:bg-primary-600 text-white font-semibold px-8 py-4 rounded-xl transition-all duration-200 shadow-lg hover:shadow-xl active:scale-95"
              >
                <ArrowRight className="w-5 h-5" />
                {settings?.hero_cta || 'Masuk Portal'}
              </Link>
              <a
                href="#tentang"
                className="flex items-center justify-center gap-2 glass text-white font-semibold px-8 py-4 rounded-xl transition-all duration-200 hover:bg-white/20 active:scale-95"
              >
                Tentang Al-Izhar
              </a>
            </div>
          </div>

          {/* RIGHT — Stats cards */}
          <div className="hidden lg:flex flex-col gap-4">
            {/* Stats row */}
            <div className="grid grid-cols-3 gap-4">
              {[
                { icon: Users,    label: 'Alumni Terdaftar', value: settings?.stat_alumni   || '5,000+', color: 'from-blue-500/20 to-blue-600/20' },
                { icon: Briefcase, label: 'Lowongan Aktif',  value: settings?.stat_jobs     || '200+',   color: 'from-green-500/20 to-green-600/20' },
                { icon: Mic,      label: 'Podcast Episode',  value: settings?.stat_podcast  || '50+',    color: 'from-purple-500/20 to-purple-600/20' },
              ].map((stat) => (
                <div key={stat.label} className={`glass rounded-2xl p-5 text-center bg-gradient-to-br ${stat.color}`}>
                  <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center mx-auto mb-3">
                    <stat.icon className="w-5 h-5 text-white" />
                  </div>
                  <p className="text-white font-bold text-2xl">{stat.value}</p>
                  <p className="text-white/60 text-xs mt-1 leading-tight">{stat.label}</p>
                </div>
              ))}
            </div>

            {/* Unit cards */}
            <div className="glass rounded-2xl p-5">
              <p className="text-white/60 text-xs font-semibold uppercase tracking-wider mb-4">5 Unit Al-Izhar Pondok Labu</p>
              <div className="grid grid-cols-5 gap-2">
                {[
                  { key: 'KB',  color: 'bg-pink-500/30 text-pink-200 border-pink-500/30' },
                  { key: 'TK',  color: 'bg-purple-500/30 text-purple-200 border-purple-500/30' },
                  { key: 'SD',  color: 'bg-blue-500/30 text-blue-200 border-blue-500/30' },
                  { key: 'SMP', color: 'bg-green-500/30 text-green-200 border-green-500/30' },
                  { key: 'SMA', color: 'bg-primary-500/30 text-primary-200 border-primary-500/30' },
                ].map(u => (
                  <div key={u.key} className={`border rounded-xl py-3 text-center text-sm font-bold ${u.color}`}>
                    {u.key}
                  </div>
                ))}
              </div>
            </div>

            {/* CTA join card */}
            <div className="glass rounded-2xl p-5 flex items-center gap-4">
              <div className="w-12 h-12 bg-primary-500/30 rounded-xl flex items-center justify-center flex-shrink-0">
                <GraduationCap className="w-6 h-6 text-primary-300" />
              </div>
              <div className="flex-1">
                <p className="text-white font-semibold text-sm">Belum punya akun?</p>
                <p className="text-white/60 text-xs mt-0.5">Daftarkan diri sebagai alumni Al-Izhar</p>
              </div>
              <Link to="/register" className="flex-shrink-0 bg-primary-500 hover:bg-primary-600 text-white text-xs font-semibold px-4 py-2 rounded-lg transition-colors">
                Daftar
              </Link>
            </div>
          </div>
        </div>

        {/* Mobile stats — only on mobile */}
        <div className="lg:hidden flex gap-6 mt-12">
          {[
            { label: 'Alumni Terdaftar', value: settings?.stat_alumni  || '5,000+' },
            { label: 'Lowongan Aktif',   value: settings?.stat_jobs    || '200+' },
            { label: 'Podcast Episode',  value: settings?.stat_podcast || '50+' },
          ].map((stat) => (
            <div key={stat.label}>
              <p className="text-white font-bold text-2xl">{stat.value}</p>
              <p className="text-white/60 text-xs mt-1">{stat.label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Scroll indicator */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1 text-white/40">
        <span className="text-xs">Scroll</span>
        <div className="w-0.5 h-8 bg-white/20 rounded-full animate-pulse" />
      </div>
    </section>
  )
}
