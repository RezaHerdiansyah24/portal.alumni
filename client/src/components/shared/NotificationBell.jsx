import { useState, useEffect, useRef } from 'react'
import { Bell, X, Check, CheckCheck, Info, AlertTriangle, CheckCircle, XCircle, Trash2 } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../contexts/AuthContext'
import { useNavigate } from 'react-router-dom'

const TYPE_ICON = {
  info:    { Icon: Info,          color: 'text-blue-400',   bg: 'bg-blue-500/10'   },
  success: { Icon: CheckCircle,   color: 'text-green-400',  bg: 'bg-green-500/10'  },
  warning: { Icon: AlertTriangle, color: 'text-yellow-400', bg: 'bg-yellow-500/10' },
  error:   { Icon: XCircle,       color: 'text-red-400',    bg: 'bg-red-500/10'    },
}

function timeAgo(dateStr) {
  const diff = Math.floor((Date.now() - new Date(dateStr)) / 1000)
  if (diff < 60)   return 'Baru saja'
  if (diff < 3600) return `${Math.floor(diff / 60)} mnt lalu`
  if (diff < 86400)return `${Math.floor(diff / 3600)} jam lalu`
  return `${Math.floor(diff / 86400)} hari lalu`
}

/**
 * @param {Object} props
 * @param {'light'|'dark'} props.theme   - 'light' untuk Admin/Alumni, 'dark' untuk Super Admin
 */
export default function NotificationBell({ theme = 'light' }) {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const [notifications, setNotifications] = useState([])
  const ref = useRef(null)

  const isDark = theme === 'dark'

  const unreadCount = notifications.filter(n => !n.is_read).length

  // Fetch notifikasi
  const fetchNotifications = async () => {
    if (!user) return
    const { data } = await supabase
      .from('notifications')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(30)
    setNotifications(data || [])
  }

  useEffect(() => {
    fetchNotifications()

    // Realtime subscription
    const channel = supabase
      .channel('notifications:' + user?.id)
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'notifications',
        filter: `user_id=eq.${user?.id}`,
      }, () => {
        fetchNotifications()
      })
      .subscribe()

    return () => supabase.removeChannel(channel)
  }, [user?.id])

  // Tutup dropdown saat klik di luar
  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const markRead = async (id) => {
    await supabase.from('notifications').update({ is_read: true }).eq('id', id)
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, is_read: true } : n))
  }

  const markAllRead = async () => {
    const unread = notifications.filter(n => !n.is_read).map(n => n.id)
    if (!unread.length) return
    await supabase.from('notifications').update({ is_read: true }).in('id', unread)
    setNotifications(prev => prev.map(n => ({ ...n, is_read: true })))
  }

  const deleteNotif = async (id, e) => {
    e.stopPropagation()
    await supabase.from('notifications').delete().eq('id', id)
    setNotifications(prev => prev.filter(n => n.id !== id))
  }

  const handleClick = (notif) => {
    if (!notif.is_read) markRead(notif.id)
    if (notif.link) {
      navigate(notif.link)
      setOpen(false)
    }
  }

  // Style helper
  const btnClass = isDark
    ? 'relative p-2 rounded-xl text-slate-400 hover:bg-slate-800 transition-colors'
    : 'relative p-2 rounded-xl text-gray-500 hover:bg-gray-100 transition-colors'

  const dropdownClass = isDark
    ? 'absolute right-0 top-12 w-80 bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl z-50 overflow-hidden'
    : 'absolute right-0 top-12 w-80 bg-white border border-gray-100 rounded-2xl shadow-2xl z-50 overflow-hidden'

  const headerClass = isDark
    ? 'flex items-center justify-between px-4 py-3 border-b border-slate-800'
    : 'flex items-center justify-between px-4 py-3 border-b border-gray-100'

  const titleClass = isDark ? 'font-semibold text-white text-sm' : 'font-semibold text-dark-800 text-sm'
  const subClass   = isDark ? 'text-xs text-slate-500' : 'text-xs text-gray-400'
  const markAllClass = isDark
    ? 'text-xs text-violet-400 hover:text-violet-300 flex items-center gap-1 transition-colors'
    : 'text-xs text-primary-500 hover:text-primary-600 flex items-center gap-1 transition-colors'

  const emptyClass = isDark ? 'text-slate-500 text-sm' : 'text-gray-400 text-sm'
  const bellClass  = isDark ? 'text-slate-500' : 'text-gray-300'

  return (
    <div className="relative" ref={ref}>
      <button className={btnClass} onClick={() => setOpen(o => !o)}>
        <Bell className="w-5 h-5" />
        {unreadCount > 0 && (
          <span className="absolute top-1 right-1 min-w-[16px] h-4 bg-red-500 rounded-full text-white text-[10px] font-bold flex items-center justify-center px-1 leading-none">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className={dropdownClass}>
          {/* Header */}
          <div className={headerClass}>
            <div>
              <p className={titleClass}>Notifikasi</p>
              {unreadCount > 0 && (
                <p className={subClass}>{unreadCount} belum dibaca</p>
              )}
            </div>
            <div className="flex items-center gap-2">
              {unreadCount > 0 && (
                <button onClick={markAllRead} className={markAllClass}>
                  <CheckCheck className="w-3.5 h-3.5" /> Baca semua
                </button>
              )}
              <button onClick={() => setOpen(false)}
                className={isDark ? 'text-slate-500 hover:text-slate-300' : 'text-gray-400 hover:text-gray-600'}>
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* List */}
          <div className="max-h-96 overflow-y-auto">
            {notifications.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 gap-3">
                <Bell className={`w-10 h-10 ${bellClass}`} />
                <p className={emptyClass}>Belum ada notifikasi</p>
              </div>
            ) : (
              notifications.map(notif => {
                const t = TYPE_ICON[notif.type] || TYPE_ICON.info
                return (
                  <div
                    key={notif.id}
                    onClick={() => handleClick(notif)}
                    className={`
                      group flex items-start gap-3 px-4 py-3 cursor-pointer transition-colors relative
                      ${isDark
                        ? notif.is_read ? 'hover:bg-slate-800' : 'bg-slate-800/60 hover:bg-slate-800'
                        : notif.is_read ? 'hover:bg-gray-50' : 'bg-primary-50/60 hover:bg-primary-50'
                      }
                      ${notif.link ? 'cursor-pointer' : 'cursor-default'}
                    `}
                  >
                    {/* Unread dot */}
                    {!notif.is_read && (
                      <span className="absolute left-2 top-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full bg-primary-500 flex-shrink-0" />
                    )}

                    {/* Icon */}
                    <div className={`w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 ${t.bg}`}>
                      <t.Icon className={`w-4 h-4 ${t.color}`} />
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <p className={`text-sm font-medium leading-tight ${isDark ? 'text-white' : 'text-dark-800'}`}>
                        {notif.title}
                      </p>
                      {notif.body && (
                        <p className={`text-xs mt-0.5 line-clamp-2 ${isDark ? 'text-slate-400' : 'text-gray-500'}`}>
                          {notif.body}
                        </p>
                      )}
                      <p className={`text-xs mt-1 ${isDark ? 'text-slate-600' : 'text-gray-400'}`}>
                        {timeAgo(notif.created_at)}
                      </p>
                    </div>

                    {/* Delete button */}
                    <button
                      onClick={(e) => deleteNotif(notif.id, e)}
                      className={`
                        opacity-0 group-hover:opacity-100 transition-opacity p-1 rounded-lg flex-shrink-0
                        ${isDark ? 'text-slate-600 hover:text-red-400 hover:bg-red-500/10' : 'text-gray-300 hover:text-red-400 hover:bg-red-50'}
                      `}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )
              })
            )}
          </div>
        </div>
      )}
    </div>
  )
}
