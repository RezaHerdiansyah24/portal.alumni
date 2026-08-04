import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabase'
import { Newspaper, Calendar } from 'lucide-react'

const API_URL = import.meta.env.VITE_API_URL

export default function AlumniNews() {
  const [news, setNews] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchNews = async () => {
      const { data } = await supabase
        .from('news')
        .select('*')
        .eq('status', 'published')
        .order('created_at', { ascending: false })
      setNews(data || [])
      setLoading(false)
    }
    fetchNews()
  }, [])

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="animate-spin rounded-full h-8 w-8 border-4 border-primary-500 border-t-transparent"></div>
    </div>
  )

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-dark-800">Berita & Informasi</h1>
        <p className="text-gray-500 text-sm mt-1">Berita terbaru dari kampus dan komunitas alumni</p>
      </div>

      {news.length === 0 ? (
        <div className="card p-12 text-center">
          <Newspaper className="w-14 h-14 text-gray-200 mx-auto mb-4" />
          <p className="text-gray-400">Belum ada berita</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {news.map((n) => (
            <div key={n.id} className="card overflow-hidden cursor-pointer group">
              <div className="h-40 bg-gray-100 overflow-hidden relative">
                {n.image_id ? (
                  <img src={`${API_URL}/uploads/${n.image_id}`} alt="" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <Newspaper className="w-10 h-10 text-gray-200" />
                  </div>
                )}
                <div className="absolute top-3 left-3">
                  <span className="badge bg-primary-500 text-white">{n.category}</span>
                </div>
              </div>
              <div className="p-5">
                <h3 className="font-semibold text-dark-800 mb-2 group-hover:text-primary-500 transition-colors line-clamp-2">{n.title}</h3>
                {n.excerpt && <p className="text-gray-500 text-sm line-clamp-2 mb-3">{n.excerpt}</p>}
                <div className="flex items-center gap-1.5 text-xs text-gray-400">
                  <Calendar className="w-3.5 h-3.5" />
                  {new Date(n.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
