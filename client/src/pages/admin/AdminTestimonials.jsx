import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabase'
import { Quote, CheckCircle, X, Clock } from 'lucide-react'
import toast from 'react-hot-toast'
import { notifyApproval } from '../../lib/notifications'

const API_URL = import.meta.env.VITE_API_URL

const UNIT_COLORS = {
  KB:  'bg-pink-100 text-pink-700',
  TK:  'bg-purple-100 text-purple-700',
  SD:  'bg-blue-100 text-blue-700',
  SMP: 'bg-green-100 text-green-700',
  SMA: 'bg-primary-100 text-primary-700',
}

export default function AdminTestimonials() {
  const [testimonials, setTestimonials] = useState([])
  const [filter, setFilter] = useState('pending')
  const [loading, setLoading] = useState(true)

  useEffect(() => { fetchTestimonials() }, [filter])

  const fetchTestimonials = async () => {
    setLoading(true)
    let q = supabase
      .from('testimonials')
      .select('*, profiles(full_name, avatar_url, current_job, current_company, units, graduation_year)')
      .order('created_at', { ascending: false })
    if (filter !== 'all') q = q.eq('status', filter)
    const { data } = await q
    setTestimonials(data || [])
    setLoading(false)
  }

  const updateStatus = async (id, status) => {
    const { error } = await supabase.from('testimonials').update({ status }).eq('id', id)
    if (error) toast.error('Gagal memperbarui')
    else {
      toast.success(status === 'approved' ? 'Testimonial disetujui' : 'Testimonial ditolak')
      // Notifikasi ke penulis testimonial
      const t = testimonials.find(x => x.id === id)
      const ownerId = t?.author_id || t?.profiles?.id
      if (ownerId) {
        await notifyApproval({
          userId: ownerId,
          contentType: 'testimonial',
          approved: status === 'approved',
        })
      }
      fetchTestimonials()
    }
  }

  const statusBadge = {
    pending:  'bg-yellow-100 text-yellow-700',
    approved: 'bg-green-100 text-green-700',
    rejected: 'bg-red-100 text-red-700',
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-dark-800">Kelola Testimonial</h1>
        <p className="text-gray-500 text-sm mt-1">Review dan setujui testimonial alumni untuk ditampilkan di landing page</p>
      </div>

      {/* Filter tabs */}
      <div className="flex gap-2 p-1 bg-gray-100 rounded-xl w-fit">
        {[
          { key: 'pending', label: 'Menunggu Review' },
          { key: 'approved', label: 'Disetujui' },
          { key: 'rejected', label: 'Ditolak' },
          { key: 'all', label: 'Semua' },
        ].map(f => (
          <button key={f.key} onClick={() => setFilter(f.key)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${filter === f.key ? 'bg-white shadow text-dark-800' : 'text-gray-500 hover:text-dark-800'}`}>
            {f.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-48">
          <div className="animate-spin rounded-full h-8 w-8 border-4 border-primary-500 border-t-transparent" />
        </div>
      ) : testimonials.length === 0 ? (
        <div className="card p-12 text-center">
          <Quote className="w-12 h-12 text-gray-200 mx-auto mb-3" />
          <p className="text-gray-400">Tidak ada testimonial</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5">
          {testimonials.map((t) => {
            const p = t.profiles
            const avatarUrl = p?.avatar_url ? `${API_URL}/uploads/${p.avatar_url}` : null
            const initials = p?.full_name?.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase() || '?'

            return (
              <div key={t.id} className="card p-5">
                <div className="flex items-start justify-between gap-3 mb-3">
                  <Quote className="w-6 h-6 text-primary-200 flex-shrink-0" />
                  <span className={`badge ${statusBadge[t.status]} text-xs`}>
                    {t.status === 'pending' ? 'Menunggu' : t.status === 'approved' ? 'Disetujui' : 'Ditolak'}
                  </span>
                </div>

                <p className="text-gray-600 text-sm leading-relaxed mb-4 line-clamp-4">{t.content}</p>

                {/* Author */}
                <div className="flex items-center gap-3 pb-4 border-b border-gray-50">
                  <div className="w-10 h-10 rounded-full bg-primary-100 overflow-hidden flex items-center justify-center flex-shrink-0">
                    {avatarUrl
                      ? <img src={avatarUrl} alt="" className="w-full h-full object-cover" />
                      : <span className="text-primary-600 font-bold text-sm">{initials}</span>
                    }
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-dark-800">{p?.full_name}</p>
                    <p className="text-xs text-gray-400">
                      {p?.current_job && p?.current_company
                        ? `${p.current_job} · ${p.current_company}`
                        : p?.graduation_year ? `Angkatan ${p.graduation_year}` : ''
                      }
                    </p>
                  </div>
                  {p?.units && p.units.length > 0 && (
                    <div className="flex gap-1">
                      {p.units.map(u => (
                        <span key={u} className={`px-1.5 py-0.5 rounded text-xs font-semibold ${UNIT_COLORS[u] || 'bg-gray-100 text-gray-600'}`}>
                          {u}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* Actions */}
                {t.status === 'pending' && (
                  <div className="flex gap-2 mt-4">
                    <button onClick={() => updateStatus(t.id, 'rejected')}
                      className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-sm text-red-500 hover:bg-red-50 border border-red-100 transition-colors">
                      <X className="w-4 h-4" /> Tolak
                    </button>
                    <button onClick={() => updateStatus(t.id, 'approved')}
                      className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-sm text-green-600 hover:bg-green-50 border border-green-100 transition-colors font-medium">
                      <CheckCircle className="w-4 h-4" /> Setujui
                    </button>
                  </div>
                )}
                {t.status === 'approved' && (
                  <button onClick={() => updateStatus(t.id, 'rejected')}
                    className="w-full mt-4 flex items-center justify-center gap-1.5 py-2 rounded-lg text-sm text-red-500 hover:bg-red-50 border border-red-100 transition-colors">
                    <X className="w-4 h-4" /> Tarik dari Landing Page
                  </button>
                )}
                {t.status === 'rejected' && (
                  <button onClick={() => updateStatus(t.id, 'approved')}
                    className="w-full mt-4 flex items-center justify-center gap-1.5 py-2 rounded-lg text-sm text-green-600 hover:bg-green-50 border border-green-100 transition-colors">
                    <CheckCircle className="w-4 h-4" /> Setujui & Tampilkan
                  </button>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
