import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../contexts/AuthContext'
import Navbar from '../components/landing/Navbar'
import Footer from '../components/landing/Footer'
import { getPageHeaderBg } from '../lib/pageHeaderBg'
import {
  MessageCircle, Heart, Share2, Lock,
  Search, X, Send, Pin
} from 'lucide-react'
import { Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import { notifyForumComment } from '../lib/notifications'

const API_URL = import.meta.env.VITE_API_URL

const UNITS = ['KB', 'TK', 'SD', 'SMP', 'SMA']
const UNIT_COLORS = {
  KB:  { bg: 'bg-pink-500',   light: 'bg-pink-100 text-pink-700',   border: 'border-pink-300'   },
  TK:  { bg: 'bg-purple-500', light: 'bg-purple-100 text-purple-700', border: 'border-purple-300' },
  SD:  { bg: 'bg-blue-500',   light: 'bg-blue-100 text-blue-700',   border: 'border-blue-300'   },
  SMP: { bg: 'bg-green-500',  light: 'bg-green-100 text-green-700', border: 'border-green-300'  },
  SMA: { bg: 'bg-primary-500',light: 'bg-primary-100 text-primary-700', border: 'border-primary-300' },
}
const BG_AVATARS = ['bg-primary-500','bg-blue-500','bg-green-500','bg-purple-500','bg-pink-500']

function timeAgo(d) {
  const s = Math.floor((Date.now() - new Date(d)) / 1000)
  if (s < 60)    return 'Baru saja'
  if (s < 3600)  return `${Math.floor(s/60)} mnt lalu`
  if (s < 86400) return `${Math.floor(s/3600)} jam lalu`
  return `${Math.floor(s/86400)} hari lalu`
}

function Avatar({ p, size = 'sm' }) {
  const src = p?.avatar_url ? `${API_URL}/uploads/${p.avatar_url}` : null
  const init = p?.full_name?.charAt(0)?.toUpperCase() || 'A'
  const bg = BG_AVATARS[(p?.full_name?.charCodeAt(0) || 0) % BG_AVATARS.length]
  const sz = size === 'lg' ? 'w-12 h-12 text-lg' : size === 'md' ? 'w-9 h-9 text-sm' : 'w-8 h-8 text-xs'
  return (
    <div className={`${sz} rounded-full flex-shrink-0 overflow-hidden flex items-center justify-center ${bg}`}>
      {src ? <img src={src} alt="" className="w-full h-full object-cover" /> : <span className="text-white font-bold">{init}</span>}
    </div>
  )
}

// ── Post Card ─────────────────────────────────────────────────────────────────
function PostCard({ post, onOpen, liked, onLike, isLoggedIn }) {
  const p = post.profiles
  const imgSrc = post.image_id ? `${API_URL}/uploads/${post.image_id}` : null

  const handleShare = (e) => {
    e.stopPropagation()
    const url = `${window.location.origin}/forum?post=${post.id}`
    if (navigator.share) {
      navigator.share({ title: post.title, url })
    } else {
      navigator.clipboard.writeText(url)
      toast.success('Link disalin!')
    }
  }

  return (
    <div
      onClick={() => onOpen(post)}
      className="bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 cursor-pointer overflow-hidden"
    >
      {imgSrc && (
        <div className="h-44 overflow-hidden">
          <img src={imgSrc} alt="" className="w-full h-full object-cover" />
        </div>
      )}
      <div className="p-4">
        {post.is_pinned && (
          <div className="flex items-center gap-1 text-xs text-amber-600 font-semibold mb-2">
            <Pin className="w-3 h-3" /> Disematkan
          </div>
        )}
        <h3 className="font-bold text-dark-800 text-base leading-snug mb-1 line-clamp-2">{post.title}</h3>
        <p className="text-gray-500 text-sm leading-relaxed line-clamp-3 mb-3">{post.content}</p>

        {/* Units */}
        <div className="flex gap-1 flex-wrap mb-3">
          {post.units?.map(u => (
            <span key={u} className={`text-xs font-semibold px-2 py-0.5 rounded-full ${UNIT_COLORS[u]?.light || 'bg-gray-100 text-gray-600'}`}>{u}</span>
          ))}
        </div>

        <div className="flex items-center gap-2 border-t border-gray-50 pt-3">
          <Avatar p={p} />
          <div className="flex-1 min-w-0">
            <p className="text-xs font-semibold text-dark-800 truncate">{p?.full_name || 'Alumni'}</p>
            <p className="text-xs text-gray-400">{timeAgo(post.created_at)}</p>
          </div>
          <div className="flex items-center gap-3 text-xs text-gray-400" onClick={e => e.stopPropagation()}>
            <button
              onClick={() => isLoggedIn ? onLike(post.id) : toast.error('Login untuk memberi like')}
              className={`flex items-center gap-1 transition-colors ${liked ? 'text-red-500' : 'hover:text-red-400'}`}
            >
              <Heart className={`w-4 h-4 ${liked ? 'fill-current' : ''}`} />
              {post.likes_count || 0}
            </button>
            <span className="flex items-center gap-1"><MessageCircle className="w-4 h-4" />{post.comments_count || 0}</span>
            <button onClick={handleShare} className="hover:text-primary-500 transition-colors">
              <Share2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

// ── Post Detail Modal ─────────────────────────────────────────────────────────
function PostModal({ post, onClose, liked, onLike, isLoggedIn, currentUser }) {
  const [settings, setSettings]       = useState(null)
  const [comments, setComments] = useState([])
  const [newComment, setNewComment] = useState('')
  const [sending, setSending] = useState(false)
  const p = post.profiles
  const imgSrc = post.image_id ? `${API_URL}/uploads/${post.image_id}` : null

  useEffect(() => {
    fetchComments()
    const handler = (e) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [post.id])

  const fetchComments = async () => {
    const { data } = await supabase
      .from('forum_comments')
      .select('*, profiles(full_name, avatar_url)')
      .eq('post_id', post.id)
      .order('created_at', { ascending: true })
    setComments(data || [])
  }

  const handleComment = async () => {
    if (!newComment.trim()) return
    setSending(true)
    try {
      await supabase.from('forum_comments').insert({
        post_id: post.id, author_id: currentUser.id, content: newComment.trim()
      })
      await supabase.from('forum_posts').update({ comments_count: (post.comments_count || 0) + 1 }).eq('id', post.id)
      // Notifikasi ke pemilik post (jika bukan dirinya sendiri)
      if (post.author_id && post.author_id !== currentUser.id) {
        try {
          const { data: commenter } = await supabase
            .from('profiles').select('full_name').eq('id', currentUser.id).single()
          await notifyForumComment({
            postOwnerId: post.author_id,
            commenterName: commenter?.full_name || 'Alumni',
            postTitle: post.title,
            postId: post.id,
          })
        } catch (_) {}
      }
      setNewComment('')
      fetchComments()
    } catch (err) {
      toast.error('Gagal mengirim komentar')
    } finally {
      setSending(false)
    }
  }

  const handleShare = () => {
    const url = `${window.location.origin}/forum?post=${post.id}`
    if (navigator.share) {
      navigator.share({ title: post.title, url })
    } else {
      navigator.clipboard.writeText(url)
      toast.success('Link disalin!')
    }
  }

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center p-0 sm:p-6"
      onClick={onClose}>
      <div style={{ scrollbarWidth: 'none' }}
        className="bg-white rounded-t-3xl sm:rounded-2xl shadow-2xl w-full sm:max-w-2xl max-h-[92vh] overflow-y-auto flex flex-col"
        onClick={e => e.stopPropagation()}>

        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 sticky top-0 bg-white z-10 rounded-t-3xl sm:rounded-t-2xl">
          <div className="flex items-center gap-3">
            <Avatar p={p} size="md" />
            <div>
              <p className="font-semibold text-dark-800 text-sm">{p?.full_name || 'Alumni'}</p>
              <p className="text-xs text-gray-400">{timeAgo(post.created_at)}</p>
            </div>
          </div>
          <button onClick={onClose} className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center">
            <X className="w-4 h-4 text-gray-500" />
          </button>
        </div>

        {/* Content */}
        <div className="px-5 py-4 flex-1">
          {post.is_pinned && (
            <div className="flex items-center gap-1 text-xs text-amber-600 font-semibold mb-2">
              <Pin className="w-3 h-3" /> Disematkan
            </div>
          )}
          <h2 className="font-bold text-dark-800 text-xl mb-2">{post.title}</h2>
          <div className="flex gap-1 mb-3 flex-wrap">
            {post.units?.map(u => (
              <span key={u} className={`text-xs font-semibold px-2 py-0.5 rounded-full ${UNIT_COLORS[u]?.light || 'bg-gray-100 text-gray-600'}`}>{u}</span>
            ))}
          </div>
          {imgSrc && (
            <div className="rounded-2xl overflow-hidden mb-4">
              <img src={imgSrc} alt="" className="w-full object-cover" />
            </div>
          )}
          <p className="text-gray-700 text-sm leading-relaxed whitespace-pre-line">{post.content}</p>

          {/* Actions */}
          <div className="flex items-center gap-4 mt-4 pt-4 border-t border-gray-100">
            <button
              onClick={() => isLoggedIn ? onLike(post.id) : toast.error('Login untuk memberi like')}
              className={`flex items-center gap-1.5 text-sm transition-colors ${liked ? 'text-red-500 font-semibold' : 'text-gray-500 hover:text-red-400'}`}
            >
              <Heart className={`w-5 h-5 ${liked ? 'fill-current' : ''}`} />
              {post.likes_count || 0} Suka
            </button>
            <span className="flex items-center gap-1.5 text-sm text-gray-500">
              <MessageCircle className="w-5 h-5" /> {comments.length} Komentar
            </span>
            <button onClick={handleShare} className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-primary-500 transition-colors ml-auto">
              <Share2 className="w-5 h-5" /> Bagikan
            </button>
          </div>
        </div>

        {/* Comments */}
        <div className="px-5 pb-2 border-t border-gray-100">
          <p className="text-sm font-semibold text-dark-800 mt-4 mb-3">Komentar ({comments.length})</p>
          {comments.length === 0 ? (
            <p className="text-gray-400 text-sm text-center py-4">Belum ada komentar</p>
          ) : (
            <div className="space-y-3 mb-4">
              {comments.map(c => (
                <div key={c.id} className="flex gap-2.5">
                  <Avatar p={c.profiles} />
                  <div className="flex-1 bg-gray-50 rounded-2xl px-3 py-2.5">
                    <p className="text-xs font-semibold text-dark-800">{c.profiles?.full_name || 'Alumni'}</p>
                    <p className="text-sm text-gray-700 mt-0.5">{c.content}</p>
                    <p className="text-xs text-gray-400 mt-1">{timeAgo(c.created_at)}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Comment input */}
        <div className="px-5 py-4 border-t border-gray-100 sticky bottom-0 bg-white">
          {isLoggedIn ? (
            <div className="flex gap-2">
              <input
                value={newComment}
                onChange={e => setNewComment(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && !e.shiftKey && handleComment()}
                placeholder="Tulis komentar..."
                className="flex-1 bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-300"
              />
              <button onClick={handleComment} disabled={sending || !newComment.trim()}
                className="w-10 h-10 flex items-center justify-center bg-primary-500 hover:bg-primary-600 text-white rounded-xl disabled:opacity-50 transition-colors">
                <Send className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="flex items-center justify-center gap-2 bg-gray-50 rounded-xl p-3 text-sm text-gray-500">
              <Lock className="w-4 h-4" />
              <Link to="/login" className="text-primary-500 font-medium hover:underline">Login</Link> untuk berkomentar
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

// ── Main Forum Page ───────────────────────────────────────────────────────────
export default function ForumPage() {
  const { user, profile } = useAuth()
  const [settings, setSettings]   = useState(null)
  const [activeUnit, setActiveUnit] = useState('SMA')
  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState(null)
  const [likedIds, setLikedIds] = useState(new Set())

  useEffect(() => { fetchPosts() }, [activeUnit])
  useEffect(() => { if (user) fetchLikes() }, [user, posts])

  const fetchPosts = async () => {
    setLoading(true)
    const [settingsRes, postsRes] = await Promise.all([
      supabase.from('landing_settings').select('*').single(),
      supabase
        .from('forum_posts')
        .select('*, profiles(full_name, avatar_url, units, graduation_year)')
        .eq('status', 'approved')
        .contains('units', [activeUnit])
        .order('is_pinned', { ascending: false })
        .order('created_at', { ascending: false })
    ])
    if (settingsRes.data) setSettings(settingsRes.data)
    setPosts(postsRes.data || [])
    setLoading(false)
  }

  const fetchLikes = async () => {
    if (!user) return
    const { data } = await supabase.from('forum_likes').select('post_id').eq('user_id', user.id)
    setLikedIds(new Set((data || []).map(l => l.post_id)))
  }

  const handleLike = async (postId) => {
    if (!user) return
    const isLiked = likedIds.has(postId)
    const newSet = new Set(likedIds)
    if (isLiked) {
      newSet.delete(postId)
      await supabase.from('forum_likes').delete().eq('post_id', postId).eq('user_id', user.id)
      await supabase.from('forum_posts').update({ likes_count: Math.max(0, (posts.find(p=>p.id===postId)?.likes_count||1)-1) }).eq('id', postId)
    } else {
      newSet.add(postId)
      await supabase.from('forum_likes').insert({ post_id: postId, user_id: user.id })
      await supabase.from('forum_posts').update({ likes_count: (posts.find(p=>p.id===postId)?.likes_count||0)+1 }).eq('id', postId)
    }
    setLikedIds(newSet)
    fetchPosts()
  }

  const filtered = posts.filter(p =>
    !search || p.title?.toLowerCase().includes(search.toLowerCase()) || p.content?.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar settings={settings} />

      {/* Hero */}
      <div className="pt-24 pb-10 px-4" style={getPageHeaderBg(settings, 'forum').style}>
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm text-white px-4 py-1.5 rounded-full text-sm font-semibold mb-4">
            <MessageCircle className="w-4 h-4" /> Forum Alumni
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold text-white mb-3">Forum Diskusi Alumni</h1>
          <p className="text-white/70 text-sm sm:text-base max-w-lg mx-auto">
            Ruang diskusi, berbagi cerita, dan terhubung dengan sesama alumni per unit
          </p>
          {user && profile && (
            <Link to="/alumni/forum"
              className="inline-flex items-center gap-2 mt-5 bg-white text-primary-600 font-semibold px-5 py-2.5 rounded-xl hover:bg-primary-50 transition-colors shadow-lg text-sm">
              <MessageCircle className="w-4 h-4" /> Buat Postingan
            </Link>
          )}
        </div>
      </div>

      {/* Unit Tabs */}
      <div className="sticky top-0 z-30 bg-white shadow-sm border-b border-gray-100">
        <div className="max-w-5xl mx-auto px-4">
          <div style={{ scrollbarWidth: "none"}} className="flex gap-1 overflow-x-auto py-3 no-scrollbar">
            {UNITS.map(u => {
              const c = UNIT_COLORS[u]
              return (
                <button key={u} onClick={() => setActiveUnit(u)}
                  className={`flex-shrink-0 px-4 py-2 rounded-xl text-sm font-semibold border-2 transition-all ${
                    activeUnit === u
                      ? `${c.bg} text-white border-transparent shadow-md`
                      : `bg-white text-gray-600 ${c.border} hover:border-opacity-70`
                  }`}>
                  Unit {u}
                </button>
              )
            })}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-5xl mx-auto px-4 py-8">
        {/* Search */}
        <div className="relative mb-6">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input value={search} onChange={e => setSearch(e.target.value)}
            placeholder={`Cari di forum Unit ${activeUnit}...`}
            className="w-full bg-white border border-gray-200 rounded-xl px-4 py-3 pl-10 text-sm focus:outline-none focus:ring-2 focus:ring-primary-300 shadow-sm" />
        </div>

        {loading ? (
          <div className="flex justify-center py-16">
            <div className="animate-spin rounded-full h-10 w-10 border-4 border-primary-500 border-t-transparent" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16">
            <MessageCircle className="w-14 h-14 text-gray-200 mx-auto mb-3" />
            <p className="text-gray-400 font-medium">Belum ada postingan di Unit {activeUnit}</p>
            {user && profile && (
              <Link to="/alumni/forum" className="text-primary-500 text-sm font-medium mt-2 inline-block hover:underline">
                Jadilah yang pertama memposting →
              </Link>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filtered.map(post => (
              <PostCard key={post.id} post={post}
                onOpen={setSelected}
                liked={likedIds.has(post.id)}
                onLike={handleLike}
                isLoggedIn={!!user} />
            ))}
          </div>
        )}

        {/* Guest CTA */}
        {!user && (
          <div className="mt-10 text-center">
            <div className="inline-flex flex-col sm:flex-row items-center gap-3 bg-white border border-gray-200 rounded-2xl px-6 py-4 shadow-sm">
              <Lock className="w-5 h-5 text-gray-400" />
              <p className="text-gray-500 text-sm">Login untuk like dan komentar</p>
              <div className="flex gap-2">
                <Link to="/login" className="text-sm font-semibold px-4 py-2 rounded-xl bg-primary-500 text-white hover:bg-primary-600 transition-colors">
                  Login
                </Link>
                <Link to="/register" className="text-sm font-semibold px-4 py-2 rounded-xl border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors">
                  Daftar
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Modal */}
      {selected && (
        <PostModal
          post={selected}
          onClose={() => setSelected(null)}
          liked={likedIds.has(selected.id)}
          onLike={handleLike}
          isLoggedIn={!!user}
          currentUser={user}
        />
      )}

      <Footer settings={settings} />
    </div>
  )
}
