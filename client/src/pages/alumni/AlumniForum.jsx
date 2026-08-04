import { useState, useEffect } from 'react'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../contexts/AuthContext'
import {
  Plus, MessageCircle, Heart, Pencil, Trash2, X,
  CheckCircle, Clock, XCircle, ExternalLink, Camera,
  Share2, ChevronDown, ChevronUp, Send, Lock
} from 'lucide-react'
import { Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import axios from 'axios'
import { notifyNewForumPost, notifyForumComment } from '../../lib/notifications'

const API_URL = import.meta.env.VITE_API_URL

const UNITS_ALL = ['KB', 'TK', 'SD', 'SMP', 'SMA']
const UNIT_COLORS = {
  KB:  'bg-pink-100 text-pink-700',
  TK:  'bg-purple-100 text-purple-700',
  SD:  'bg-blue-100 text-blue-700',
  SMP: 'bg-green-100 text-green-700',
  SMA: 'bg-primary-100 text-primary-700',
}

const STATUS_BADGE = {
  pending:  { label: 'Menunggu', icon: Clock,        cls: 'bg-yellow-100 text-yellow-700' },
  approved: { label: 'Ditampilkan', icon: CheckCircle,  cls: 'bg-green-100 text-green-700'  },
  rejected: { label: 'Ditolak',  icon: XCircle,      cls: 'bg-red-100 text-red-700'      },
}

const EMPTY = { title: '', content: '', units: [], image_id: '' }

function timeAgo(d) {
  const s = Math.floor((Date.now() - new Date(d)) / 1000)
  if (s < 60)    return 'Baru saja'
  if (s < 3600)  return `${Math.floor(s/60)} mnt lalu`
  if (s < 86400) return `${Math.floor(s/3600)} jam lalu`
  return `${Math.floor(s/86400)} hari lalu`
}

// Realtime feed untuk postingan approved di unit alumni
function LiveFeed({ profile }) {
  const [posts, setPosts] = useState([])
  const [likedIds, setLikedIds] = useState(new Set())
  const [openComments, setOpenComments] = useState(null)
  const [commentText, setCommentText] = useState('')
  const [comments, setComments] = useState([])
  const [sending, setSending] = useState(false)
  const myUnits = profile?.units || []

  useEffect(() => {
    if (!myUnits.length) return
    fetchFeed()

    // Realtime subscription
    const ch = supabase.channel('forum_feed')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'forum_posts' }, fetchFeed)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'forum_likes' }, fetchLikes)
      .subscribe()
    return () => supabase.removeChannel(ch)
  }, [myUnits.join(',')])

  const fetchFeed = async () => {
    const { data } = await supabase
      .from('forum_posts')
      .select('*, profiles(full_name, avatar_url, units)')
      .eq('status', 'approved')
      .order('is_pinned', { ascending: false })
      .order('created_at', { ascending: false })
      .limit(20)
    // Filter: post yang unitnya overlap dengan myUnits
    const filtered = (data || []).filter(p => p.units?.some(u => myUnits.includes(u)))
    setPosts(filtered)
    fetchLikes()
  }

  const fetchLikes = async () => {
    const { data } = await supabase.from('forum_likes').select('post_id').eq('user_id', profile.id)
    setLikedIds(new Set((data || []).map(l => l.post_id)))
  }

  const handleLike = async (postId) => {
    const isLiked = likedIds.has(postId)
    const cur = posts.find(p => p.id === postId)
    const newSet = new Set(likedIds)
    if (isLiked) {
      newSet.delete(postId)
      await supabase.from('forum_likes').delete().eq('post_id', postId).eq('user_id', profile.id)
      await supabase.from('forum_posts').update({ likes_count: Math.max(0, (cur?.likes_count||1)-1) }).eq('id', postId)
    } else {
      newSet.add(postId)
      await supabase.from('forum_likes').insert({ post_id: postId, user_id: profile.id })
      await supabase.from('forum_posts').update({ likes_count: (cur?.likes_count||0)+1 }).eq('id', postId)
    }
    setLikedIds(newSet)
    fetchFeed()
  }

  const openComment = async (postId) => {
    setOpenComments(openComments === postId ? null : postId)
    setCommentText('')
    if (openComments !== postId) {
      const { data } = await supabase
        .from('forum_comments')
        .select('*, profiles(full_name, avatar_url)')
        .eq('post_id', postId)
        .order('created_at', { ascending: true })
      setComments(data || [])
    }
  }

  const sendComment = async (postId) => {
    if (!commentText.trim()) return
    setSending(true)
    const cur = posts.find(p => p.id === postId)
    await supabase.from('forum_comments').insert({ post_id: postId, author_id: profile.id, content: commentText.trim() })
    await supabase.from('forum_posts').update({ comments_count: (cur?.comments_count||0)+1 }).eq('id', postId)
    // Notifikasi ke pemilik post (jika bukan dirinya sendiri)
    if (cur?.author_id && cur.author_id !== profile.id) {
      try {
        await notifyForumComment({
          postOwnerId: cur.author_id,
          commenterName: profile.full_name || 'Alumni',
          postTitle: cur.title,
          postId,
        })
      } catch (_) {}
    }
    setCommentText('')
    const { data } = await supabase.from('forum_comments').select('*, profiles(full_name,avatar_url)').eq('post_id', postId).order('created_at', { ascending: true })
    setComments(data || [])
    setSending(false)
    fetchFeed()
  }

  const handleShare = (post) => {
    const url = `${window.location.origin}/forum?post=${post.id}`
    if (navigator.share) navigator.share({ title: post.title, url })
    else { navigator.clipboard.writeText(url); toast.success('Link disalin!') }
  }

  if (!myUnits.length) return (
    <div className="card p-8 text-center">
      <p className="text-gray-400 text-sm">Lengkapi profil Anda dengan memilih unit untuk melihat forum.</p>
    </div>
  )

  if (posts.length === 0) return null

  return (
    <div className="space-y-4">
      <h2 className="font-semibold text-dark-800 flex items-center gap-2">
        <MessageCircle className="w-5 h-5 text-primary-500" /> Forum Terkini
        <span className="ml-auto">
          <Link to="/forum" target="_blank" className="text-xs text-primary-500 hover:underline flex items-center gap-1">
            Buka Forum <ExternalLink className="w-3 h-3" />
          </Link>
        </span>
      </h2>
      {posts.map(post => {
        const imgSrc = post.image_id ? `${API_URL}/uploads/${post.image_id}` : null
        const liked = likedIds.has(post.id)
        return (
          <div key={post.id} className="card overflow-hidden">
            {imgSrc && <img src={imgSrc} alt="" className="w-full h-40 object-cover" />}
            <div className="p-4">
              <div className="flex gap-1 mb-2 flex-wrap">
                {post.units?.map(u => (
                  <span key={u} className={`text-xs font-semibold px-2 py-0.5 rounded-full ${UNIT_COLORS[u] || 'bg-gray-100 text-gray-600'}`}>{u}</span>
                ))}
              </div>
              <h4 className="font-semibold text-dark-800 text-sm mb-1">{post.title}</h4>
              <p className="text-gray-500 text-sm line-clamp-2 mb-3">{post.content}</p>
              <div className="flex items-center gap-1 text-xs text-gray-400 mb-3">
                <span className="font-medium text-gray-600">{post.profiles?.full_name}</span>
                <span>·</span><span>{timeAgo(post.created_at)}</span>
              </div>
              <div className="flex items-center gap-4 border-t border-gray-50 pt-3">
                <button onClick={() => handleLike(post.id)}
                  className={`flex items-center gap-1.5 text-sm transition-colors ${liked ? 'text-red-500 font-semibold' : 'text-gray-500 hover:text-red-400'}`}>
                  <Heart className={`w-4 h-4 ${liked ? 'fill-current' : ''}`} />
                  {post.likes_count || 0}
                </button>
                <button onClick={() => openComment(post.id)}
                  className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-primary-500 transition-colors">
                  <MessageCircle className="w-4 h-4" />
                  {post.comments_count || 0}
                  {openComments === post.id ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                </button>
                <button onClick={() => handleShare(post)}
                  className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-primary-500 ml-auto transition-colors">
                  <Share2 className="w-4 h-4" />
                </button>
              </div>

              {/* Comments inline */}
              {openComments === post.id && (
                <div className="mt-3 border-t border-gray-50 pt-3 space-y-2">
                  {comments.map(c => (
                    <div key={c.id} className="flex gap-2">
                      <div className="w-7 h-7 rounded-full bg-primary-100 flex-shrink-0 flex items-center justify-center text-xs font-bold text-primary-600 overflow-hidden">
                        {c.profiles?.avatar_url
                          ? <img src={`${API_URL}/uploads/${c.profiles.avatar_url}`} className="w-full h-full object-cover" />
                          : c.profiles?.full_name?.charAt(0)?.toUpperCase()
                        }
                      </div>
                      <div className="flex-1 bg-gray-50 rounded-xl px-3 py-2">
                        <p className="text-xs font-semibold text-dark-800">{c.profiles?.full_name}</p>
                        <p className="text-xs text-gray-600 mt-0.5">{c.content}</p>
                      </div>
                    </div>
                  ))}
                  <div className="flex gap-2 mt-2">
                    <input value={commentText} onChange={e => setCommentText(e.target.value)}
                      onKeyDown={e => e.key === 'Enter' && sendComment(post.id)}
                      placeholder="Tulis komentar..." className="flex-1 input-field text-sm py-2" />
                    <button onClick={() => sendComment(post.id)} disabled={sending || !commentText.trim()}
                      className="w-9 h-9 flex items-center justify-center bg-primary-500 text-white rounded-xl disabled:opacity-50 flex-shrink-0">
                      <Send className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )
      })}
    </div>
  )
}

// ── Main Page ─────────────────────────────────────────────────────────────────
export default function AlumniForum() {
  const { user, profile } = useAuth()
  const [myPosts, setMyPosts] = useState([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(EMPTY)
  const [imageFile, setImageFile] = useState(null)
  const [imagePreview, setImagePreview] = useState(null)
  const [saving, setSaving] = useState(false)
  const myUnits = profile?.units || []

  useEffect(() => { fetchMyPosts() }, [])

  const fetchMyPosts = async () => {
    setLoading(true)
    const { data } = await supabase
      .from('forum_posts')
      .select('*')
      .eq('author_id', user.id)
      .order('created_at', { ascending: false })
    setMyPosts(data || [])
    setLoading(false)
  }

  const openModal = (item = null) => {
    setEditing(item)
    setForm(item ? { ...item } : { ...EMPTY, units: myUnits.length === 1 ? [...myUnits] : [] })
    setImageFile(null); setImagePreview(null)
    setModal(true)
  }

  const toggleUnit = (u) => {
    setForm(prev => ({
      ...prev,
      units: prev.units.includes(u) ? prev.units.filter(x => x !== u) : [...prev.units, u]
    }))
  }

  const spreadAll = () => {
    setForm(prev => ({ ...prev, units: [...myUnits] }))
  }

  const handleImageChange = (e) => {
    const file = e.target.files[0]
    if (!file) return
    if (file.size > 5 * 1024 * 1024) { toast.error('Maks 5MB'); return }
    setImageFile(file)
    setImagePreview(URL.createObjectURL(file))
  }

  const handleSave = async () => {
    if (!form.title.trim()) { toast.error('Judul wajib diisi'); return }
    if (!form.content.trim()) { toast.error('Konten wajib diisi'); return }
    if (!form.units.length) { toast.error('Pilih minimal 1 unit'); return }
    setSaving(true)
    try {
      let image_id = form.image_id
      if (imageFile) {
        const fd = new FormData(); fd.append('image', imageFile)
        const { data } = await axios.post(`${API_URL}/upload`, fd)
        image_id = data.imageId
      }
      const payload = { ...form, image_id, author_id: user.id, status: 'pending' }
      if (editing) {
        await supabase.from('forum_posts').update(payload).eq('id', editing.id)
        toast.success('Postingan diperbarui, menunggu review ulang')
      } else {
        delete payload.id
        const { data: newPost, error: insertErr } = await supabase.from('forum_posts').insert(payload).select().single()
        if (insertErr) throw insertErr
        toast.success('Postingan dikirim, menunggu persetujuan admin')
        // Notifikasi ke admin
        try {
          await notifyNewForumPost({ alumniName: profile?.full_name || 'Alumni', postTitle: form.title })
        } catch (_) {}
      }
      setModal(false); fetchMyPosts()
    } catch (err) { toast.error('Gagal: ' + err.message) }
    finally { setSaving(false) }
  }

  const handleDelete = async (id) => {
    if (!confirm('Hapus postingan ini?')) return
    await supabase.from('forum_posts').delete().eq('id', id)
    toast.success('Postingan dihapus')
    fetchMyPosts()
  }

  return (
    <div className="space-y-6">
      {/* Header — stack on mobile, row on sm+ */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-dark-800">Forum</h1>
          <p className="text-gray-500 text-sm mt-0.5">Buat postingan dan ikuti diskusi forum alumni</p>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          <Link to="/forum" target="_blank"
            className="btn-secondary flex items-center gap-1.5 text-sm py-2 px-3">
            <ExternalLink className="w-4 h-4" />
            <span className="hidden xs:inline">Buka Forum</span>
          </Link>
          <button onClick={() => openModal()} className="btn-primary flex items-center gap-1.5 text-sm py-2 px-3">
            <Plus className="w-4 h-4" />
            <span>Buat Postingan</span>
          </button>
        </div>
      </div>

      {/* Info */}
      <div className="card p-4 bg-primary-50 border border-primary-100 text-sm text-primary-700 flex items-start gap-3">
        <Clock className="w-5 h-5 flex-shrink-0 mt-0.5" />
        <p>Postingan akan disetujui admin sebelum tampil di forum publik. Postingan ditampilkan sesuai unit yang dipilih.</p>
      </div>

      <div className={`grid gap-6 ${myPosts.length > 0 ? 'grid-cols-1 lg:grid-cols-2' : 'grid-cols-1'}`}>
        {/* My Posts */}
        <div className="space-y-4">
          <h2 className="font-semibold text-dark-800 flex items-center gap-2">
            <MessageCircle className="w-5 h-5 text-primary-500" /> Postingan Saya
            <span className="ml-1 text-xs bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full">{myPosts.length}</span>
          </h2>

          {loading ? (
            <div className="flex justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-4 border-primary-500 border-t-transparent" />
            </div>
          ) : myPosts.length === 0 ? (
            <div className="card text-center py-12">
              <MessageCircle className="w-12 h-12 text-gray-200 mx-auto mb-3" />
              <p className="text-gray-400 font-medium">Belum ada postingan</p>
              <button onClick={() => openModal()}
                className="text-primary-500 text-sm font-medium mt-2 hover:underline">
                Buat postingan pertama →
              </button>
            </div>
          ) : (
            myPosts.map(post => {
              const st = STATUS_BADGE[post.status] || STATUS_BADGE.pending
              const imgSrc = post.image_id ? `${API_URL}/uploads/${post.image_id}` : null
              return (
                <div key={post.id} className="card overflow-hidden">
                  {imgSrc && <img src={imgSrc} alt="" className="w-full h-32 object-cover" />}
                  <div className="p-4">
                    {/* Title + status */}
                    <div className="flex items-start justify-between gap-2 mb-1">
                      <h3 className="font-semibold text-dark-800 text-sm flex-1 leading-snug">{post.title}</h3>
                      <span className={`flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full flex-shrink-0 whitespace-nowrap ${st.cls}`}>
                        <st.icon className="w-3 h-3" />{st.label}
                      </span>
                    </div>
                    <p className="text-gray-500 text-xs line-clamp-2 mb-2">{post.content}</p>
                    {/* Unit tags */}
                    <div className="flex gap-1 mb-3 flex-wrap">
                      {post.units?.map(u => (
                        <span key={u} className={`text-xs font-semibold px-1.5 py-0.5 rounded-full ${UNIT_COLORS[u]||'bg-gray-100 text-gray-600'}`}>{u}</span>
                      ))}
                    </div>
                    {/* Actions row */}
                    <div className="flex items-center gap-3 text-xs text-gray-400 border-t border-gray-50 pt-3">
                      <span className="flex items-center gap-1"><Heart className="w-3.5 h-3.5" />{post.likes_count||0}</span>
                      <span className="flex items-center gap-1"><MessageCircle className="w-3.5 h-3.5" />{post.comments_count||0}</span>
                      <div className="ml-auto flex gap-1">
                        <button onClick={() => openModal(post)} className="p-1.5 rounded-lg text-blue-500 hover:bg-blue-50">
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button onClick={() => handleDelete(post.id)} className="p-1.5 rounded-lg text-red-500 hover:bg-red-50">
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )
            })
          )}
        </div>

        {/* Live Feed */}
        <LiveFeed profile={profile} />
      </div>

      {/* Modal */}
      {modal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div style={{ scrollbarWidth: 'none' }}
            className="bg-white rounded-t-3xl sm:rounded-2xl shadow-2xl w-full sm:max-w-lg max-h-[92vh] overflow-y-auto flex flex-col">
            <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 sticky top-0 bg-white z-10 rounded-t-3xl sm:rounded-t-2xl">
              <h2 className="font-bold text-gray-900">{editing ? 'Edit Postingan' : 'Buat Postingan'}</h2>
              <button onClick={() => setModal(false)} className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center">
                <X className="w-4 h-4 text-gray-500" />
              </button>
            </div>

            <div className="px-5 py-5 space-y-4 flex-1">
              {/* Gambar */}
              <div>
                <label className="label">Gambar (opsional)</label>
                <div className="relative mt-1 h-32 bg-gray-100 rounded-xl overflow-hidden border-2 border-dashed border-gray-200 hover:border-primary-300 transition-colors">
                  {(imagePreview || form.image_id) ? (
                    <img src={imagePreview || `${API_URL}/uploads/${form.image_id}`} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <div className="flex flex-col items-center justify-center h-full gap-1">
                      <Camera className="w-7 h-7 text-gray-300" />
                      <p className="text-xs text-gray-400">Tambah gambar</p>
                    </div>
                  )}
                  <label className="absolute inset-0 cursor-pointer">
                    <input type="file" accept="image/*" onChange={handleImageChange} className="hidden" />
                  </label>
                  {(imagePreview || form.image_id) && (
                    <button type="button" onClick={() => { setImageFile(null); setImagePreview(null); setForm(p => ({...p, image_id: ''})) }}
                      className="absolute top-2 right-2 w-6 h-6 bg-red-500 rounded-full flex items-center justify-center text-white">
                      <X className="w-3 h-3" />
                    </button>
                  )}
                </div>
              </div>

              <div>
                <label className="label">Judul <span className="text-red-500">*</span></label>
                <input value={form.title} onChange={e => setForm(p=>({...p, title:e.target.value}))}
                  className="input-field" placeholder="Judul postingan..." />
              </div>

              <div>
                <label className="label">Konten <span className="text-red-500">*</span></label>
                <textarea value={form.content} onChange={e => setForm(p=>({...p, content:e.target.value}))}
                  rows={5} className="input-field resize-none" placeholder="Tulis cerita, pertanyaan, atau informasi Anda..." />
              </div>

              {/* Unit selector */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="label mb-0">Tampilkan ke unit <span className="text-red-500">*</span></label>
                  {myUnits.length > 1 && (
                    <button type="button" onClick={spreadAll}
                      className="text-xs text-primary-500 hover:text-primary-600 font-medium">
                      Sebarkan ke semua unit saya
                    </button>
                  )}
                </div>
                <div className="flex gap-2 flex-wrap">
                  {myUnits.map(u => (
                    <button key={u} type="button" onClick={() => toggleUnit(u)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold border-2 transition-all ${
                        form.units.includes(u)
                          ? 'bg-primary-500 border-primary-500 text-white'
                          : 'bg-white border-gray-200 text-gray-600 hover:border-primary-300'
                      }`}>
                      Unit {u}
                    </button>
                  ))}
                </div>
                {myUnits.length === 0 && (
                  <p className="text-xs text-red-500 mt-1">Lengkapi unit di profil Anda terlebih dahulu</p>
                )}
              </div>
            </div>

            <div className="flex gap-3 px-5 py-4 border-t border-gray-100 bg-gray-50/50 sticky bottom-0 rounded-b-3xl sm:rounded-b-2xl">
              <button onClick={() => setModal(false)} className="btn-secondary flex-1">Batal</button>
              <button onClick={handleSave} disabled={saving}
                className="btn-primary flex-1 flex items-center justify-center gap-2 disabled:opacity-60">
                {saving && <div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />}
                {saving ? 'Menyimpan...' : editing ? 'Simpan' : 'Kirim'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
