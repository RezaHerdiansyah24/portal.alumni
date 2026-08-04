import { useState } from 'react'
import { Settings, Shield, Database, Bell, Globe, Package, Mic, Briefcase } from 'lucide-react'
import AdminPackageSettings from '../../components/admin/AdminPackageSettings'

const TABS = [
  { id: 'system',  label: 'Sistem',        icon: Settings },
  { id: 'podcast', label: 'Paket Podcast',  icon: Mic },
  { id: 'job',     label: 'Paket Loker',    icon: Briefcase },
]

export default function AdminSettings() {
  const [activeTab, setActiveTab] = useState('system')

  return (
    <div className="space-y-6 w-full">
      <div>
        <h1 className="text-2xl font-bold text-dark-800 flex items-center gap-2">
          <Settings className="w-6 h-6 text-primary-500" />
          Pengaturan Sistem
        </h1>
        <p className="text-gray-500 text-sm mt-1">Konfigurasi sistem portal alumni</p>
      </div>

      {/* Tab navigation */}
      <div className="flex gap-1 bg-gray-100 p-1 rounded-xl w-fit">
        {TABS.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              activeTab === tab.id
                ? 'bg-white text-dark-800 shadow-sm'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            <tab.icon className="w-4 h-4" />
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab: Sistem */}
      {activeTab === 'system' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="card p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center">
                <Shield className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <h3 className="font-semibold text-dark-800">Keamanan</h3>
                <p className="text-xs text-gray-400">Pengaturan akses & autentikasi</p>
              </div>
            </div>
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                <span className="text-sm text-gray-600">Registrasi Alumni</span>
                <span className="badge bg-green-100 text-green-700">Aktif</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                <span className="text-sm text-gray-600">Verifikasi Email</span>
                <span className="badge bg-yellow-100 text-yellow-700">Opsional</span>
              </div>
            </div>
          </div>

          <div className="card p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-purple-100 rounded-xl flex items-center justify-center">
                <Bell className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <h3 className="font-semibold text-dark-800">Notifikasi</h3>
                <p className="text-xs text-gray-400">Pengaturan notifikasi sistem</p>
              </div>
            </div>
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                <span className="text-sm text-gray-600">Notifikasi Testimonial Baru</span>
                <span className="badge bg-green-100 text-green-700">Aktif</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                <span className="text-sm text-gray-600">Notifikasi Alumni Baru</span>
                <span className="badge bg-green-100 text-green-700">Aktif</span>
              </div>
            </div>
          </div>

          <div className="card p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-green-100 rounded-xl flex items-center justify-center">
                <Database className="w-5 h-5 text-green-600" />
              </div>
              <div>
                <h3 className="font-semibold text-dark-800">Database</h3>
                <p className="text-xs text-gray-400">Status koneksi Supabase</p>
              </div>
            </div>
            <div className="flex items-center gap-2 p-3 bg-green-50 rounded-xl">
              <div className="w-2.5 h-2.5 bg-green-500 rounded-full animate-pulse" />
              <span className="text-sm text-green-700 font-medium">Terhubung ke Supabase</span>
            </div>
          </div>

          <div className="card p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-primary-100 rounded-xl flex items-center justify-center">
                <Globe className="w-5 h-5 text-primary-600" />
              </div>
              <div>
                <h3 className="font-semibold text-dark-800">Unit Sekolah</h3>
                <p className="text-xs text-gray-400">Master data unit Al-Izhar</p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              {[
                { key: 'KB',  full: 'Kelompok Bermain',   color: 'bg-pink-100 text-pink-700' },
                { key: 'TK',  full: 'Taman Kanak-Kanak',  color: 'bg-purple-100 text-purple-700' },
                { key: 'SD',  full: 'Sekolah Dasar',       color: 'bg-blue-100 text-blue-700' },
                { key: 'SMP', full: 'SMP',                 color: 'bg-green-100 text-green-700' },
                { key: 'SMA', full: 'SMA',                 color: 'bg-primary-100 text-primary-700' },
              ].map(u => (
                <div key={u.key} className={`px-3 py-1.5 rounded-xl text-xs font-semibold ${u.color}`}>
                  {u.key} — {u.full}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Tab: Paket Podcast & Loker */}
      {(activeTab === 'podcast' || activeTab === 'job') && (
        <AdminPackageSettings initialTab={activeTab} />
      )}
    </div>
  )
}
