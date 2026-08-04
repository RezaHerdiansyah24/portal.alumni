import { Mail, Phone, MapPin, Send } from 'lucide-react'

const API_URL = import.meta.env.VITE_API_URL

export default function ContactSection({ settings }) {
  const bgImageId = settings?.contact_bg_image_id
  const sectionStyle = bgImageId
    ? {
        backgroundImage: `linear-gradient(135deg, rgba(249,250,251,0.96) 0%, rgba(243,244,246,0.92) 100%), url(${API_URL}/uploads/${bgImageId})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }
    : {}

  return (
    <section id="kontak" className="py-20 bg-gray-50" style={sectionStyle}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <span className="badge bg-blue-100 text-blue-700 mb-4">Hubungi</span>
          <h2 className="section-title">Kontak Kami</h2>
          <p className="section-subtitle">Ada pertanyaan? Jangan ragu untuk menghubungi kami</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Contact Info */}
          <div className="space-y-6">
            <div className="card p-6 flex gap-4">
              <div className="w-12 h-12 bg-primary-100 rounded-xl flex items-center justify-center flex-shrink-0">
                <Mail className="w-6 h-6 text-primary-500" />
              </div>
              <div>
                <h3 className="font-semibold text-dark-800 mb-1">Email</h3>
                <p className="text-gray-500 text-sm">{settings?.contact_email || 'alumni@universitas.ac.id'}</p>
              </div>
            </div>
            <div className="card p-6 flex gap-4">
              <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center flex-shrink-0">
                <Phone className="w-6 h-6 text-green-500" />
              </div>
              <div>
                <h3 className="font-semibold text-dark-800 mb-1">Telepon</h3>
                <p className="text-gray-500 text-sm">{settings?.contact_phone || '+62 21 1234 5678'}</p>
              </div>
            </div>
            <div className="card p-6 flex gap-4">
              <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center flex-shrink-0">
                <MapPin className="w-6 h-6 text-blue-500" />
              </div>
              <div>
                <h3 className="font-semibold text-dark-800 mb-1">Alamat</h3>
                <p className="text-gray-500 text-sm">{settings?.contact_address || 'Jl. Universitas No. 1, Jakarta'}</p>
              </div>
            </div>
          </div>

          {/* Contact Form */}
          <div className="card p-8">
            <h3 className="font-semibold text-dark-800 text-lg mb-6">Kirim Pesan</h3>
            <form className="space-y-4" onSubmit={(e) => e.preventDefault()}>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label">Nama</label>
                  <input type="text" placeholder="Nama lengkap" className="input-field" />
                </div>
                <div>
                  <label className="label">Email</label>
                  <input type="email" placeholder="email@example.com" className="input-field" />
                </div>
              </div>
              <div>
                <label className="label">Subjek</label>
                <input type="text" placeholder="Subjek pesan" className="input-field" />
              </div>
              <div>
                <label className="label">Pesan</label>
                <textarea rows={4} placeholder="Tulis pesan Anda..." className="input-field resize-none" />
              </div>
              <button type="submit" className="btn-primary w-full flex items-center justify-center gap-2">
                <Send className="w-4 h-4" />
                Kirim Pesan
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  )
}
