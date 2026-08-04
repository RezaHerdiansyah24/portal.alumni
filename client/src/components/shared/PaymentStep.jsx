import { useState, useRef } from 'react'
import { Upload, CheckCircle, AlertCircle, Copy, CreditCard, X } from 'lucide-react'
import toast from 'react-hot-toast'
import axios from 'axios'

const API_URL = import.meta.env.VITE_API_URL

// Info rekening transfer — bisa dipindah ke settings Supabase nanti
const BANK_ACCOUNTS = [
  { bank: 'BCA', account: '1234567890', name: 'Yayasan Al-Izhar Pondok Labu' },
  { bank: 'Mandiri', account: '0987654321', name: 'Yayasan Al-Izhar Pondok Labu' },
]

/**
 * PaymentStep — Step konfirmasi pembayaran transfer manual.
 *
 * Props:
 *   pkg        : object paket yang dipilih (name, price)
 *   onProofUploaded : (proofUrl: string) => void — dipanggil setelah upload berhasil
 *   onBack     : () => void — kembali ke step sebelumnya
 *   disabled   : boolean
 */
export default function PaymentStep({ pkg, onProofUploaded, onBack, disabled = false }) {
  const [proofFile, setProofFile] = useState(null)
  const [previewUrl, setPreviewUrl] = useState(null)
  const [uploading, setUploading] = useState(false)
  const [uploaded, setUploaded] = useState(false)
  const [uploadedUrl, setUploadedUrl] = useState(null)
  const fileRef = useRef()

  const handleFileChange = (e) => {
    const file = e.target.files[0]
    if (!file) return
    // Validasi tipe dan ukuran (maks 5 MB)
    const allowed = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf']
    if (!allowed.includes(file.type)) {
      toast.error('Format file tidak didukung. Gunakan JPG, PNG, atau PDF.')
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Ukuran file maksimal 5 MB.')
      return
    }
    setProofFile(file)
    setUploaded(false)
    setUploadedUrl(null)
    if (file.type.startsWith('image/')) {
      setPreviewUrl(URL.createObjectURL(file))
    } else {
      setPreviewUrl(null)
    }
  }

  const handleUpload = async () => {
    if (!proofFile) { toast.error('Pilih file bukti bayar terlebih dahulu.'); return }
    setUploading(true)
    try {
      const fd = new FormData()
      fd.append('image', proofFile)
      const { data: res } = await axios.post(`${API_URL}/upload`, fd)
      const url = `${API_URL}/uploads/${res.imageId}`
      setUploadedUrl(url)
      setUploaded(true)
      onProofUploaded(url)
      toast.success('Bukti bayar berhasil diunggah!')
    } catch (err) {
      toast.error('Gagal upload bukti bayar.')
    } finally {
      setUploading(false)
    }
  }

  const copyAccount = (account) => {
    navigator.clipboard.writeText(account)
    toast.success('Nomor rekening disalin!')
  }

  const removeFile = () => {
    setProofFile(null)
    setPreviewUrl(null)
    setUploaded(false)
    setUploadedUrl(null)
    if (fileRef.current) fileRef.current.value = ''
    onProofUploaded(null)
  }

  return (
    <div className="space-y-5">
      {/* Ringkasan paket */}
      <div className="bg-purple-50 border border-purple-100 rounded-xl p-4">
        <p className="text-xs text-purple-600 font-medium mb-1">Paket yang dipilih</p>
        <div className="flex items-center justify-between">
          <span className="font-bold text-dark-800">{pkg?.name}</span>
          <span className="text-lg font-extrabold text-purple-600">
            Rp {pkg?.price?.toLocaleString('id-ID')}
          </span>
        </div>
        {pkg?.duration_days && (
          <p className="text-xs text-purple-500 mt-1">Masa tayang: {pkg.duration_days} hari</p>
        )}
      </div>

      {/* Info rekening */}
      <div>
        <p className="text-sm font-semibold text-dark-800 mb-3 flex items-center gap-2">
          <CreditCard className="w-4 h-4 text-gray-400" />
          Transfer ke salah satu rekening berikut:
        </p>
        <div className="space-y-3">
          {BANK_ACCOUNTS.map((acc) => (
            <div key={acc.bank} className="flex items-center justify-between p-3.5 bg-gray-50 border border-gray-200 rounded-xl">
              <div>
                <p className="text-xs text-gray-400 font-medium">{acc.bank}</p>
                <p className="font-bold text-dark-800 text-base tracking-wider">{acc.account}</p>
                <p className="text-xs text-gray-500">{acc.name}</p>
              </div>
              <button
                type="button"
                onClick={() => copyAccount(acc.account)}
                className="p-2 rounded-lg hover:bg-gray-200 text-gray-400 hover:text-gray-600 transition-colors"
                title="Salin nomor rekening"
              >
                <Copy className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Upload bukti */}
      <div>
        <p className="label">Upload Bukti Transfer <span className="text-red-500">*</span></p>

        {!proofFile ? (
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            disabled={disabled}
            className="w-full border-2 border-dashed border-gray-300 hover:border-purple-400 rounded-xl py-8 flex flex-col items-center gap-2 text-gray-400 hover:text-purple-500 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Upload className="w-8 h-8" />
            <span className="text-sm font-medium">Klik untuk upload bukti transfer</span>
            <span className="text-xs">JPG, PNG, atau PDF · Maks. 5 MB</span>
          </button>
        ) : (
          <div className="border-2 border-gray-200 rounded-xl p-4">
            <div className="flex items-center gap-3">
              {/* Preview gambar atau ikon PDF */}
              {previewUrl ? (
                <img src={previewUrl} alt="preview" className="w-16 h-16 object-cover rounded-lg flex-shrink-0" />
              ) : (
                <div className="w-16 h-16 bg-red-50 rounded-lg flex items-center justify-center flex-shrink-0">
                  <span className="text-red-500 text-xs font-bold">PDF</span>
                </div>
              )}
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-dark-800 truncate">{proofFile.name}</p>
                <p className="text-xs text-gray-400">{(proofFile.size / 1024).toFixed(0)} KB</p>
                {uploaded && (
                  <p className="text-xs text-green-600 flex items-center gap-1 mt-0.5">
                    <CheckCircle className="w-3.5 h-3.5" /> Berhasil diunggah
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={removeFile}
                className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {!uploaded && (
              <button
                type="button"
                onClick={handleUpload}
                disabled={uploading || disabled}
                className="mt-3 w-full btn-primary flex items-center justify-center gap-2 py-2 text-sm disabled:opacity-60"
              >
                {uploading
                  ? <><div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> Mengunggah...</>
                  : <><Upload className="w-4 h-4" /> Upload Bukti</>
                }
              </button>
            )}
          </div>
        )}

        <input
          ref={fileRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,application/pdf"
          onChange={handleFileChange}
          className="hidden"
        />
      </div>

      {/* Info */}
      <div className="flex items-start gap-2 p-3 bg-amber-50 border border-amber-100 rounded-xl text-xs text-amber-700">
        <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
        <span>
          Pengajuan Anda akan ditinjau admin setelah bukti transfer diunggah. Proses verifikasi biasanya 1×24 jam kerja.
        </span>
      </div>
    </div>
  )
}
