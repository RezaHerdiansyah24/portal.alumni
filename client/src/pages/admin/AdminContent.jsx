import { FileText } from 'lucide-react'

export default function AdminContent() {
  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold text-dark-800">Konten Lainnya</h1>
      </div>
      <div className="card p-8 text-center text-gray-400">
        <FileText className="w-12 h-12 mx-auto mb-3 text-gray-200" />
        <p>Kelola konten lain seperti galeri, testimoni, dan lainnya.</p>
      </div>
    </div>
  )
}
