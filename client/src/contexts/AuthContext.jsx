import { createContext, useContext, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

const AuthContext = createContext(null)

// Helper: redirect URL berdasarkan role
export function getDashboardPath(role) {
  if (role === 'super_admin') return '/super-admin'
  if (role === 'admin') return '/admin'
  return '/alumni'
}

export function AuthProvider({ children }) {
  const [user, setUser]       = useState(null)
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [blocked, setBlocked] = useState(null) // { reason } jika diblokir

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null)
      if (session?.user) fetchProfile(session.user.id, session.user.email)
      else setLoading(false)
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        setUser(session?.user ?? null)
        if (session?.user) fetchProfile(session.user.id, session.user.email)
        else {
          setProfile(null)
          setBlocked(null)
          setLoading(false)
        }
      }
    )

    return () => subscription.unsubscribe()
  }, [])

  const fetchProfile = async (userId, email) => {
    try {
      // 1. Cek blocked_users berdasarkan user_id atau email
      const { data: blockData } = await supabase
        .from('blocked_users')
        .select('reason')
        .or(`user_id.eq.${userId},email.eq.${email}`)
        .maybeSingle()

      if (blockData) {
        // User diblokir — logout paksa
        await supabase.auth.signOut()
        setUser(null)
        setProfile(null)
        setBlocked({ reason: blockData.reason || 'Akun Anda telah dinonaktifkan oleh administrator.' })
        setLoading(false)
        return
      }

      // 2. Fetch profile
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single()

      if (error || !data) {
        await supabase.auth.signOut()
        setUser(null)
        setProfile(null)
      } else {
        setBlocked(null)
        setProfile(data)
      }
    } catch (err) {
      console.error('fetchProfile exception:', err)
      await supabase.auth.signOut()
      setUser(null)
      setProfile(null)
    } finally {
      setLoading(false)
    }
  }

  const signIn = async (email, password) => {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) throw error
    return data
  }

  const signOut = async () => {
    const { error } = await supabase.auth.signOut()
    if (error) throw error
    setProfile(null)
    setBlocked(null)
  }

  const updateProfile = async (updates) => {
    const { data, error } = await supabase
      .from('profiles')
      .update(updates)
      .eq('id', user.id)
      .select()
      .single()
    if (error) throw error
    setProfile(data)
    return data
  }

  const clearBlocked = () => setBlocked(null)

  return (
    <AuthContext.Provider value={{
      user, profile, loading, blocked,
      signIn, signOut, updateProfile, fetchProfile, clearBlocked
    }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
