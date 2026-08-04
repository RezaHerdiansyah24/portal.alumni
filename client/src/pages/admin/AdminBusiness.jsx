import { useState, useEffect } from 'react'
import { supabase } from '../../lib/supabase'
import {
  Building2, Search, CheckCircle, XCircle, Clock, Globe,
  MapPin, Tag, Star, StarOff, Eye, X, Users, MessageCircle
} from 'lucide-react'
import toast from 'react-hot-toast'
import { notifyApproval } from '../../lib/notifications'

const API_URL = import.meta.env.VITE_API_URL

const TABS = [
  { id: 'all',      label: 'Semua'    },
  { id: 'pending',  label: 'Pending'  },
  { id: 'approved', label: 'Disetujui' },
  { id: 'rejected', label: 'Ditolak'  },
]

const STATUS_BADGE = {
  pending:  { label: 'Pending',    cls: 'bg-yellow-100 text-yellow-700', icon: Clock        },
  approved: { label: 'Disetujui', cls: 'bg-green-100 text-green-700',   icon: CheckCircle  },
  rejected: { label: 'Ditolak',   cls: 'bg-red-100 text-red-700',       icon: XCircle      },
}

export default function AdminBusiness() {
  const [businesses, setBusinesses] = useState([])
  const [loading, setLoading]       = useState(true)
  const [activeTab, setActiveTab]   = useState('all')
  const [search, setSearch]         = useState('')
  const [detail, setDetail]         = useState(null)
  const [saving, setSaving]         = useState(false)

  useEffect(() => { fetchAll() }, [])

  const fetchAll = async () => {
    setLoading(true)
    const { data } = await supabase
      .from('businesses')
      .select('*, profiles(full_name, email, avatar_url, units)')
      .order('created_at', { ascending: false })
    setBusinesses(data || [])
    setLoading(false)
  }

  const handleStatus = async (id, status) => {
    setSaving(true)
    try {
      await supabase.from('businesses').update({ status }).eq('id', id)
      toast.success(`Bisnis ${status === 'approved' ? 'disetujui' : 'ditolak'}`)
      // Notifikasi ke pemilik bisnis
      const biz = businesses.find(b => b.id === id)
      if (biz?.created_by || biz?.profiles?.id) {
        const ownerId = biz.created_by || biz.profiles?.id
        await notifyApproval({
          userId: ownerId,
          contentType: 'business',
          contentTitle: biz.name,
          approved: status === 'approved',
        })
      }
      fetchAll()
      if (detail?.id === id) setDetail(prev => ({ ...prev, status }))
    } catch (err) {
      toast.error(err.message)
    } finally {
      setSaving(false)
    }
  }

  const handleFeatured = async (id, val) => {
    await supabase.from('businesses').update({ is_featured: val }).eq('id', id)
    toast.success(val ? 'Ditandai featured' : 'Featured dihapus')
    fetchAll()
    if (detail?.id === id) setDetail(prev => ({ ...prev, is_featured: val }))
  }

  const filtered = businesses.filter(b => {
    const matchTab = activeTab === 'all' || b.status === activeTab
    const matchSearch = b.name?.toLowerCase().includes(search.toLowerCase()) ||
                        b.profiles?.full_name?.toLowerCase().includes(search.toLowerCase())
    return matchTab && matchSearch
  })

  const counts = {
    all:      businesses.length,
    pending:  businesses.filter(b => b.status === 'pending').length,
    approved: businesses.filter(b => b.status === 'approved').length,
    rejected: businesses.filter(b => b.status === 'rejected').length,
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-dark-800">Bisnis Alumni</h1>
          <p className="text-gray-500 text-sm mt-1">Moderasi dan kelola daftar bisnis alumni</p>
        </div>
      </div>

      {/* Search */}
      <div className="card p-4">
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Cari nama bisnis atau nama alumni..."
            className="input-field pl-10" />
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 flex-wrap">
        {TABS.map(tab => (
          <button key={tab.id} onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-1.5 rounded-xl text-sm font-medium border transition-all flex items-center gap-1.5 ${
              activeTab === tab.id
                ? 'bg-primary-500 border-primary-500 text-white'
                : 'bg-white border-gray-200 text-gray-600 hover:border-primary-300'
            }`}>
            {tab.label}
            <span className={`px-1.5 py-0.5 rounded-full text-xs font-bold ${activeTab === tab.id ? 'bg-white/20 text-white' : 'bg-gray-100 text-gray-500'}`}>
              {counts[tab.id]}
            </span>
          </button>
        ))}
      </div>

      {/* List */}
      <div className="card overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center h-48">
            <div className="animate-spin rounded-full h-8 w-8 border-4 border-primary-500 border-t-transparent" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-14">
            <Building2 className="w-12 h-12 text-gray-200 mx-auto mb-3" />
            <p className="text-gray-400">Tidak ada bisnis di kategori ini</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-50">
            {filtered.map(biz => {
              const st = STATUS_BADGE[biz.status] || STATUS_BADGE.pending
              const coverSrc = biz.cover_image_id ? `${API_URL}/uploads/${biz.cover_image_id}` : null
              return (
                <div key={biz.id} className="p-4 hover:bg-gray-50">
                  {/* Row atas: thumbnail + info */}
                  <div className="flex items-start gap-3">
                    <div className="w-14 h-14 bg-gray-100 rounded-xl overflow-hidden flex-shrink-0 flex items-center justify-center">
                      {coverSrc
                        ? <img src={coverSrc} alt="" className="w-full h-full object-cover" />
                        : <Building2 className="w-6 h-6 text-gray-300" />
                      }
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <p className="font-semibold text-dark-800 text-sm leading-snug">{biz.name}</p>
                        {biz.is_featured && (
                          <span className="flex items-center gap-0.5 text-xs bg-yellow-100 text-yellow-700 font-semibold px-1.5 py-0.5 rounded-full flex-shrink-0">
                            <Star className="w-3 h-3" /> Featured
                          </span>
                        )}
                      </div>
                      <p className="text-gray-400 text-xs mt-0.5 truncate">
                        {biz.profiles?.full_name} · {biz.category}
                        {(biz.city || biz.province) && ` · ${[biz.city, biz.province].filter(Boolean).join(', ')}`}
                      </p>
                    </div>
                  </div>

                  {/* Row bawah: status + actions — sejajar dengan konten */}
                  <div className="flex items-center gap-2 mt-2.5 pl-[68px]">
                    <span className={`flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full ${st.cls}`}>
                      <st.icon className="w-3 h-3" />{st.label}
                    </span>
                    <div className="flex items-center gap-0.5 ml-auto">
                      <button onClick={() => setDetail(biz)}
                        className="p-1.5 rounded-lg text-gray-500 hover:bg-gray-100" title="Lihat detail">
                        <Eye className="w-4 h-4" />
                      </button>
                      {biz.status !== 'approved' && (
                        <button onClick={() => handleStatus(biz.id, 'approved')} disabled={saving}
                          className="p-1.5 rounded-lg text-green-600 hover:bg-green-50" title="Setujui">
                          <CheckCircle className="w-4 h-4" />
                        </button>
                      )}
                      {biz.status !== 'rejected' && (
                        <button onClick={() => handleStatus(biz.id, 'rejected')} disabled={saving}
                          className="p-1.5 rounded-lg text-red-500 hover:bg-red-50" title="Tolak">
                          <XCircle className="w-4 h-4" />
                        </button>
                      )}
                      <button onClick={() => handleFeatured(biz.id, !biz.is_featured)} disabled={saving}
                        className={`p-1.5 rounded-lg transition-colors ${biz.is_featured ? 'text-yellow-500 hover:bg-yellow-50' : 'text-gray-400 hover:bg-gray-100'}`}
                        title={biz.is_featured ? 'Hapus featured' : 'Jadikan featured'}>
                        {biz.is_featured ? <Star className="w-4 h-4" /> : <StarOff className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* Detail Modal */}
      {detail && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center p-0 sm:p-6">
          <div style={{ scrollbarWidth: 'none' }}
            className="bg-white rounded-t-3xl sm:rounded-2xl shadow-2xl w-full sm:max-w-2xl max-h-[94vh] overflow-y-auto flex flex-col">
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-4 sm:px-7 border-b border-gray-100 sticky top-0 bg-white z-10 rounded-t-3xl sm:rounded-t-2xl">
              <h2 className="font-bold text-gray-900">Detail Bisnis</h2>
              <button onClick={() => setDetail(null)} className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center">
                <X className="w-4 h-4 text-gray-500" />
              </button>
            </div>

            <div className="px-5 py-5 sm:px-7 space-y-6 flex-1">
              {/* Cover */}
              {detail.cover_image_id && (
                <div className="h-48 bg-gray-100 rounded-2xl overflow-hidden">
                  <img src={`${API_URL}/uploads/${detail.cover_image_id}`} alt="" className="w-full h-full object-cover" />
                </div>
              )}

              {/* Nama & Status */}
              <div className="flex items-start gap-3">
                {detail.logo_id && (
                  <div className="w-14 h-14 rounded-xl border border-gray-100 overflow-hidden flex-shrink-0">
                    <img src={`${API_URL}/uploads/${detail.logo_id}`} alt="" className="w-full h-full object-contain p-1" />
                  </div>
                )}
                <div className="flex-1">
                  <h3 className="font-bold text-dark-800 text-lg">{detail.name}</h3>
                  {detail.tagline && <p className="text-gray-400 text-sm">{detail.tagline}</p>}
                  <div className="flex items-center gap-2 mt-2 flex-wrap">
                    <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full font-medium">{detail.category}</span>
                    {detail.stage && <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full font-medium">{detail.stage}</span>}
                    {(() => { const st = STATUS_BADGE[detail.status]; return <span className={`flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full ${st.cls}`}><st.icon className="w-3 h-3" />{st.label}</span> })()}
                  </div>
                </div>
              </div>

              {/* Owner */}
              <div className="bg-gray-50 rounded-xl p-4">
                <p className="text-xs font-semibold text-gray-400 uppercase mb-1">Pemilik</p>
                <p className="font-medium text-dark-800 text-sm">{detail.profiles?.full_name}</p>
                <p className="text-gray-400 text-xs">{detail.profiles?.email}</p>
              </div>

              {/* Detail */}
              {[
                { label: 'Deskripsi',          val: detail.description        },
                { label: 'Pendiri',            val: detail.founder_name       },
                { label: 'Tahun Berdiri',      val: detail.founded_year       },
                { label: 'Ukuran Tim',         val: detail.team_size          },
                { label: 'Kisaran Harga',      val: detail.price_range        },
                { label: 'Lokasi',             val: [detail.city, detail.province, detail.country].filter(Boolean).join(', ') },
                { label: 'Alamat',             val: detail.full_address       },
                { label: 'Email',              val: detail.email              },
                { label: 'Telepon',            val: detail.phone              },
                { label: 'WhatsApp',           val: detail.whatsapp           },
                { label: 'Website',            val: detail.website_url        },
                { label: 'Instagram',          val: detail.instagram_url      },
                { label: 'LinkedIn',           val: detail.linkedin_url       },
                { label: 'TikTok',             val: detail.tiktok_url         },
                { label: 'Produk / Layanan',   val: detail.products_summary   },
                { label: 'Pencapaian',         val: detail.achievements       },
                { label: 'Klien / Partner',    val: detail.clients_info       },
              ].filter(r => r.val).map(row => (
                <div key={row.label}>
                  <p className="text-xs font-semibold text-gray-400 uppercase mb-1">{row.label}</p>
                  <p className="text-sm text-dark-800 whitespace-pre-line">{row.val}</p>
                </div>
              ))}
            </div>

            {/* Actions */}
            <div className="flex gap-3 px-5 py-4 sm:px-7 border-t border-gray-100 bg-gray-50/50 rounded-b-3xl sm:rounded-b-2xl sticky bottom-0">
              <button onClick={() => handleFeatured(detail.id, !detail.is_featured)} disabled={saving}
                className={`flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-medium flex-shrink-0 transition-colors ${
                  detail.is_featured
                    ? 'bg-yellow-100 text-yellow-700 hover:bg-yellow-200'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}>
                {detail.is_featured ? <Star className="w-4 h-4" /> : <StarOff className="w-4 h-4" />}
                {detail.is_featured ? 'Unfeature' : 'Featured'}
              </button>
              <div className="flex gap-2 ml-auto">
                {detail.status !== 'rejected' && (
                  <button onClick={() => handleStatus(detail.id, 'rejected')} disabled={saving}
                    className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-red-50 text-red-600 hover:bg-red-100 text-sm font-medium transition-colors">
                    <XCircle className="w-4 h-4" /> Tolak
                  </button>
                )}
                {detail.status !== 'approved' && (
                  <button onClick={() => handleStatus(detail.id, 'approved')} disabled={saving}
                    className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-green-500 text-white hover:bg-green-600 text-sm font-medium transition-colors">
                    <CheckCircle className="w-4 h-4" /> Setujui
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
