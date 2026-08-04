import { useState, useEffect } from 'react'
import { supabase } from '../../lib/supabase'
import {
  MessageCircle, Search, CheckCircle, XCircle, Clock,
  Pin, PinOff, Eye, X, Heart, Trash2
} from 'lucide-react'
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

const STATUS_BADGE = {
  pending:  { label: 'Pending',    cls: 'bg-yellow-100 text-yellow-700', icon: Clock       },
  approved: { label: 'Disetujui', cls: 'bg-green-100 text-green-700',   icon: CheckCircle },
  rejected: { label: 'Ditolak',   cls: 'bg-red-100 text-red-700',       icon: XCircle     },
}

const TABS = [
  { id: 'all',      label: 'Semua'    },
  { id: 'pending',  label: 'Pending'  },
  { id: 'approved', label: 'Aktif'    },
  { id: 'rejected', label: 'Ditolak'  },
]

function timeAgo(d) {
  const s = Math.floor((Date.now() - new Date(d)) / 1000)
  if (s < 60)    return 'Baru saja'
  if (s < 3600)  return `${Math.floor(s/60)} mnt lalu`
  if (s < 86400) return `${Math.floor(s/3600)} jam lalu`
  return `${Math.floor(s/86400)} hari lalu`
}

export default function AdminForum() {
  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(true)
  const [tab, setTab] = useState('all')
  const [search, setSearch] = useState('')
  const [detail, setDetail] = useState(null)
  const [comments, setComments] = useState([])
  const [saving, setSaving] = useState(false)

  useEffect(() => { fetchPosts() }, [])

  const fetchPosts = async () => {
    setLoading(true)
    const { data } = await supabase
      .from('forum_posts')
      .select('*, profiles(full_name, email, avatar_url, units)')
      .order('created_at', { ascending: false })
    setPosts(data || [])
    setLoading(false)
  }

  const fetchComments = async (postId) => {
    const { data } = await supabase
      .from('forum_comments')
      .select('*, profiles(full_name, avatar_url)')
      .eq('post_id', postId)
      .order('created_at', { ascending: true })
    setComments(data || [])
  }

  const openDetail = (post) => {
    setDetail(post)
    fetchComments(post.id)
  }

  const updateStatus = async (id, status) => {
    setSaving(true)
    try {
      await supabase.from('forum_posts').update({ status }).eq('id', id)
      toast.success(status === 'approved' ? 'Postingan disetujui' : 'Postingan ditolak')
      // Notifikasi ke penulis post
      const post = posts.find(p => p.id === id)
      const ownerId = post?.author_id
      if (ownerId) {
        await notifyApproval({
          userId: ownerId,
          contentType: 'forum',
          contentTitle: post.title,
          approved: status === 'approved',
        })
      }
      fetchPosts()
      if (detail?.id === id) setDetail(prev => ({ ...prev, status }))
    } catch (err) { toast.error(err.message) }
    finally { setSaving(false) }
  }

  const togglePin = async (id, val) => {
    await supabase.from('forum_posts').update({ is_pinned: val }).eq('id', id)
    toast.success(val ? 'Postingan disematkan' : 'Pin dihapus')
    fetchPosts()
    if (detail?.id === id) setDetail(prev => ({ ...prev, is_pinned: val }))
  }

  const deletePost = async (id) => {
    if (!confirm('Hapus postingan ini permanen?')) return
    await supabase.from('forum_posts').delete().eq('id', id)
    toast.success('Postingan dihapus')
    fetchPosts()
    setDetail(null)
  }

  const deleteComment = async (commentId) => {
    await supabase.from('forum_comments').delete().eq('id', commentId)
    if (detail) fetchComments(detail.id)
    toast.success('Komentar dihapus')
  }

  const filtered = posts.filter(p => {
    const matchTab = tab === 'all' || p.status === tab
    const matchSearch = !search ||
      p.title?.toLowerCase().includes(search.toLowerCase()) ||
      p.profiles?.full_name?.toLowerCase().includes(search.toLowerCase())
    return matchTab && matchSearch
  })

  const counts = {
    all:      posts.length,
    pending:  posts.filter(p => p.status === 'pending').length,
    approved: posts.filter(p => p.status === 'approved').length,
    rejected: posts.filter(p => p.status === 'rejected').length,
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-dark-800">Forum Alumni</h1>
        <p className="text-gray-500 text-sm mt-1">Moderasi postingan forum dari alumni</p>
      </div>

      <div className="card p-4">
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Cari judul atau nama alumni..." className="input-field pl-10" />
        </div>
      </div>

      <div className="flex gap-2 flex-wrap">
        {TABS.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)}
            className={`px-4 py-1.5 rounded-xl text-sm font-medium border transition-all flex items-center gap-1.5 ${
              tab === t.id ? 'bg-primary-500 border-primary-500 text-white' : 'bg-white border-gray-200 text-gray-600 hover:border-primary-300'
            }`}>
            {t.label}
            <span className={`text-xs px-1.5 py-0.5 rounded-full font-bold ${tab === t.id ? 'bg-white/20' : 'bg-gray-100 text-gray-500'}`}>
              {counts[t.id]}
            </span>
          </button>
        ))}
      </div>

      <div className="card overflow-hidden">
        {loading ? (
          <div className="flex justify-center h-48 items-center">
            <div className="animate-spin rounded-full h-8 w-8 border-4 border-primary-500 border-t-transparent" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-14">
            <MessageCircle className="w-12 h-12 text-gray-200 mx-auto mb-3" />
            <p className="text-gray-400">Tidak ada postingan</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-50">
            {filtered.map(post => {
              const st = STATUS_BADGE[post.status] || STATUS_BADGE.pending
              const imgSrc = post.image_id ? `${API_URL}/uploads/${post.image_id}` : null
              return (
                <div key={post.id} className="p-4 hover:bg-gray-50">
                  {/* Baris atas: thumbnail + info */}
                  <div className="flex items-start gap-3">
                    <div className="w-12 h-12 bg-gray-100 rounded-xl overflow-hidden flex-shrink-0 flex items-center justify-center">
                      {imgSrc
                        ? <img src={imgSrc} alt="" className="w-full h-full object-cover" />
                        : <MessageCircle className="w-5 h-5 text-gray-300" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <p className="font-semibold text-dark-800 text-sm leading-snug line-clamp-1">{post.title}</p>
                        {post.is_pinned && <Pin className="w-3 h-3 text-amber-500 flex-shrink-0" />}
                      </div>
                      <p className="text-xs text-gray-400 mt-0.5 truncate">
                        {post.profiles?.full_name} · {timeAgo(post.created_at)}
                      </p>
                      <div className="flex gap-1 mt-1 flex-wrap">
                        {post.units?.map(u => (
                          <span key={u} className={`text-xs font-semibold px-1.5 py-0.5 rounded-full ${UNIT_COLORS[u]||'bg-gray-100 text-gray-600'}`}>{u}</span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Baris bawah: likes/komentar + status + actions */}
                  <div className="flex items-center gap-2 mt-2.5 pl-[60px]">
                    <span className="flex items-center gap-1 text-xs text-gray-400">
                      <Heart className="w-3.5 h-3.5" />{post.likes_count||0}
                      <MessageCircle className="w-3.5 h-3.5 ml-1" />{post.comments_count||0}
                    </span>
                    <span className={`flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full ${st.cls}`}>
                      <st.icon className="w-3 h-3" />{st.label}
                    </span>
                    <div className="flex items-center gap-0.5 ml-auto">
                      <button onClick={() => openDetail(post)}
                        className="p-1.5 rounded-lg text-gray-500 hover:bg-gray-100" title="Detail">
                        <Eye className="w-4 h-4" />
                      </button>
                      {post.status !== 'approved' && (
                        <button onClick={() => updateStatus(post.id, 'approved')} disabled={saving}
                          className="p-1.5 rounded-lg text-green-600 hover:bg-green-50" title="Setujui">
                          <CheckCircle className="w-4 h-4" />
                        </button>
                      )}
                      {post.status !== 'rejected' && (
                        <button onClick={() => updateStatus(post.id, 'rejected')} disabled={saving}
                          className="p-1.5 rounded-lg text-red-500 hover:bg-red-50" title="Tolak">
                          <XCircle className="w-4 h-4" />
                        </button>
                      )}
                      <button onClick={() => togglePin(post.id, !post.is_pinned)} disabled={saving}
                        className={`p-1.5 rounded-lg transition-colors ${post.is_pinned ? 'text-amber-500 hover:bg-amber-50' : 'text-gray-400 hover:bg-gray-100'}`}
                        title={post.is_pinned ? 'Unpin' : 'Pin'}>
                        {post.is_pinned ? <PinOff className="w-4 h-4" /> : <Pin className="w-4 h-4" />}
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
            className="bg-white rounded-t-3xl sm:rounded-2xl shadow-2xl w-full sm:max-w-2xl max-h-[92vh] overflow-y-auto flex flex-col">
            <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 sticky top-0 bg-white z-10 rounded-t-3xl sm:rounded-t-2xl">
              <h2 className="font-bold text-gray-900 text-base">Detail Postingan</h2>
              <button onClick={() => setDetail(null)} className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center">
                <X className="w-4 h-4 text-gray-500" />
              </button>
            </div>

            <div className="px-5 py-5 space-y-4 flex-1">
              {detail.image_id && (
                <div className="rounded-2xl overflow-hidden">
                  <img src={`${API_URL}/uploads/${detail.image_id}`} alt="" className="w-full object-cover" />
                </div>
              )}
              <div>
                <div className="flex items-center gap-2 mb-1 flex-wrap">
                  {detail.units?.map(u => (
                    <span key={u} className={`text-xs font-semibold px-2 py-0.5 rounded-full ${UNIT_COLORS[u]||'bg-gray-100 text-gray-600'}`}>{u}</span>
                  ))}
                  {(() => { const s = STATUS_BADGE[detail.status]; return <span className={`flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full ${s.cls}`}><s.icon className="w-3 h-3" />{s.label}</span> })()}
                </div>
                <h3 className="font-bold text-dark-800 text-lg">{detail.title}</h3>
                <p className="text-xs text-gray-400 mt-1">{detail.profiles?.full_name} · {detail.profiles?.email}</p>
              </div>
              <p className="text-gray-700 text-sm leading-relaxed whitespace-pre-line">{detail.content}</p>

              {/* Comments */}
              <div>
                <p className="text-sm font-semibold text-dark-800 mb-3">Komentar ({comments.length})</p>
                <div className="space-y-2">
                  {comments.map(c => (
                    <div key={c.id} className="flex gap-2 group">
                      <div className="w-8 h-8 rounded-full bg-primary-100 flex-shrink-0 flex items-center justify-center text-xs font-bold text-primary-600 overflow-hidden">
                        {c.profiles?.avatar_url
                          ? <img src={`${API_URL}/uploads/${c.profiles.avatar_url}`} className="w-full h-full object-cover" />
                          : c.profiles?.full_name?.charAt(0)?.toUpperCase()
                        }
                      </div>
                      <div className="flex-1 bg-gray-50 rounded-xl px-3 py-2">
                        <p className="text-xs font-semibold text-dark-800">{c.profiles?.full_name}</p>
                        <p className="text-sm text-gray-700 mt-0.5">{c.content}</p>
                        <p className="text-xs text-gray-400 mt-1">{timeAgo(c.created_at)}</p>
                      </div>
                      <button onClick={() => deleteComment(c.id)}
                        className="opacity-0 group-hover:opacity-100 p-1.5 text-red-400 hover:bg-red-50 rounded-lg transition-all flex-shrink-0 self-start">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                  {comments.length === 0 && <p className="text-sm text-gray-400 text-center py-3">Belum ada komentar</p>}
                </div>
              </div>
            </div>

            <div className="flex gap-2 px-5 py-4 border-t border-gray-100 bg-gray-50/50 sticky bottom-0 rounded-b-3xl sm:rounded-b-2xl flex-wrap">
              <button onClick={() => togglePin(detail.id, !detail.is_pinned)} disabled={saving}
                className={`flex items-center gap-1.5 px-3 py-2.5 rounded-xl text-sm font-medium flex-shrink-0 transition-colors ${
                  detail.is_pinned ? 'bg-amber-100 text-amber-700 hover:bg-amber-200' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}>
                {detail.is_pinned ? <PinOff className="w-4 h-4" /> : <Pin className="w-4 h-4" />}
                {detail.is_pinned ? 'Unpin' : 'Pin'}
              </button>
              <button onClick={() => deletePost(detail.id)}
                className="flex items-center gap-1.5 px-3 py-2.5 rounded-xl bg-red-50 text-red-600 hover:bg-red-100 text-sm font-medium flex-shrink-0 transition-colors">
                <Trash2 className="w-4 h-4" /> Hapus
              </button>
              <div className="flex gap-2 ml-auto">
                {detail.status !== 'rejected' && (
                  <button onClick={() => updateStatus(detail.id, 'rejected')} disabled={saving}
                    className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-red-50 text-red-600 hover:bg-red-100 text-sm font-medium transition-colors">
                    <XCircle className="w-4 h-4" /> Tolak
                  </button>
                )}
                {detail.status !== 'approved' && (
                  <button onClick={() => updateStatus(detail.id, 'approved')} disabled={saving}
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
