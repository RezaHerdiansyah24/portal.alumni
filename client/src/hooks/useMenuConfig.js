import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

// Fallback hardcode jika tabel menu_config belum ada
const FALLBACK_MENUS = {
  admin: [
    { menu_key: 'dashboard',    label: 'Dashboard',      path: '/admin',              is_visible: true, always_visible: true,  sort_order: 1 },
    { menu_key: 'alumni',       label: 'Data Alumni',    path: '/admin/alumni',       is_visible: true, always_visible: false, sort_order: 2 },
    { menu_key: 'news',         label: 'Berita',         path: '/admin/news',         is_visible: true, always_visible: false, sort_order: 3 },
    { menu_key: 'jobs',         label: 'Lowongan Kerja', path: '/admin/jobs',         is_visible: true, always_visible: false, sort_order: 4 },
    { menu_key: 'podcast',      label: 'Podcast',        path: '/admin/podcast',      is_visible: true, always_visible: false, sort_order: 5 },
    { menu_key: 'testimonials', label: 'Testimonial',    path: '/admin/testimonials', is_visible: true, always_visible: false, sort_order: 6 },
    { menu_key: 'landing',      label: 'Landing Page',   path: '/admin/landing',      is_visible: true, always_visible: false, sort_order: 7 },
    { menu_key: 'settings',     label: 'Pengaturan',     path: '/admin/settings',     is_visible: true, always_visible: false, sort_order: 8 },
    { menu_key: 'business',     label: 'Bisnis Alumni',  path: '/admin/business',     is_visible: true, always_visible: false, sort_order: 3 },
    { menu_key: 'forum',        label: 'Forum',          path: '/admin/forum',        is_visible: true, always_visible: false, sort_order: 10 },
    { menu_key: 'mentoring',    label: 'Mentoring',      path: '/admin/mentoring',    is_visible: true, always_visible: false, sort_order: 11 },
    { menu_key: 'gallery',      label: 'Galeri',         path: '/admin/gallery',      is_visible: true, always_visible: false, sort_order: 9 },
    { menu_key: 'profile',      label: 'Profil Saya',    path: '/admin/profile',      is_visible: true, always_visible: false, sort_order: 12 },
  ],
  alumni: [
    { menu_key: 'dashboard', label: 'Dashboard',      path: '/alumni',          is_visible: true, always_visible: true,  sort_order: 1 },
    { menu_key: 'profile',   label: 'Profil Saya',    path: '/alumni/profile',  is_visible: true, always_visible: false, sort_order: 2 },
    { menu_key: 'podcast',   label: 'Podcast',        path: '/alumni/podcast',  is_visible: true, always_visible: false, sort_order: 3 },
    { menu_key: 'jobs',      label: 'Lowongan Kerja', path: '/alumni/jobs',     is_visible: true, always_visible: false, sort_order: 4 },
    { menu_key: 'news',      label: 'Berita',         path: '/alumni/news',     is_visible: true, always_visible: false, sort_order: 5 },
    { menu_key: 'business',  label: 'Bisnis Saya',    path: '/alumni/business', is_visible: true, always_visible: false, sort_order: 6 },
    { menu_key: 'forum',     label: 'Forum',           path: '/alumni/forum',    is_visible: true, always_visible: false, sort_order: 7 },
    { menu_key: 'mentoring', label: 'Mentoring',       path: '/alumni/mentoring', is_visible: true, always_visible: false, sort_order: 8 },
  ],
}

/**
 * Hook untuk fetch konfigurasi menu dari Supabase.
 * Return hanya menu yang is_visible = true, diurutkan by sort_order.
 *
 * @param {string} role - 'admin' | 'alumni'
 * @returns {{ menus: Array, loading: boolean }}
 */
export function useMenuConfig(role) {
  const [menus, setMenus]   = useState(FALLBACK_MENUS[role] || [])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!role) { setLoading(false); return }

    supabase
      .from('menu_config')
      .select('*')
      .eq('role', role)
      .eq('is_visible', true)
      .order('sort_order')
      .then(({ data, error }) => {
        if (!error && data?.length > 0) {
          setMenus(data)
        }
        // Jika error atau kosong, tetap pakai fallback
        setLoading(false)
      })
  }, [role])

  return { menus, loading }
}
